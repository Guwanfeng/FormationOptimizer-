// Endgame evaluation model: every character at Lv 999 with the Zenith ("towards the summit")
// panel and their own best Q7 gear template. Only the character's own panel, their own
// ability (amplified by their Q7 template) and the best elemental resonance available to
// them count: ally buffs, collection bonuses (relics, sacraments, stars, room, pinboard,
// satellite, asterism, achievements), elixirs, favorite time and lineup position are
// deliberately left out, so the result does not depend on player progress.
// Power is the game's own estimate (estimateEquipmentCombat) with self ability and a resonant
// row; no ally can buff or feed it. Pure calculations; no game state is modified.
import {EQUIPMENT_STATS,EQUIPMENT_BASES,EQUIPMENT_QUALITY_FACTORS,EQUIPMENT_Q6_BOOST,EQUIPMENT_SPECIALS,EQUIPMENT_VERSION,applicableEquipmentStats,applicableEquipmentSpecials,expandedEquipmentTargets,equipmentExtensionDirections,isEquipmentShareTrait,equipmentSpecialEffects} from "../systems/equipment-definitions.js";
import {createEquipmentState,getEquipmentModifiers} from "../systems/equipment.js";
import {planBestGearSteps} from "../systems/equipment-advisor.js";
import {estimateEquipmentCombat,getEquipmentAbilityProfile,estimateEquipmentUptime,abilityReachTokens,equipmentReachSpots} from "../systems/equipment-combat.js";
import {BOARD_COLUMNS,rowOutlook} from "../systems/formation-board.js";
import {search as searchFormation} from "./optimizer.mjs";
import {hasSignature,signatureRefuses} from "../systems/signature-abilities.js";
import {zenithStats} from "../systems/zenith.js";
import {normalizeRelicState} from "../systems/relics.js";
import {normalizeStarState} from "../systems/stars.js";
import {normalizeRoomState} from "../systems/room.js";
import {normalizePinboardState} from "../systems/pinboard.js";
import {normalizeSatelliteState} from "../systems/satellite.js";
import {normalizeAsterismState} from "../systems/asterism.js";

export const ENDGAME_TEMPLATE_VERSION=3;
export const ENDGAME_LEVEL=999;
// Same row resonance multipliers as the game's runtime (light is a wildcard, all-light never resonates).
export const ELEMENT_ROW_BONUS_MULTIPLIERS=Object.freeze({
 fire:{attack:1.5,speed:1,critRate:1,critMult:1},
 water:{attack:1,speed:1,critRate:2,critMult:1},
 wind:{attack:1,speed:1.2,critRate:1,critMult:1},
 dark:{attack:1,speed:1,critRate:1,critMult:2},
});
const RESONANCE_ELEMENTS=["fire","dark","wind","water"];
const MULTIPLICATIVE_TYPES=new Set(["attack_mult","speed_mult","crit_mult"]);
// Legacy support-free layout: every character sits in the centre column four rows apart.
// Kept for callers that still simulate the old combined layout; endgame power no longer uses it.
export function alonePositions(units){
 const ids=Array.isArray(units)?units.map(unit=>unit.id):Object.keys(units||{});
 return new Map(ids.map((id,index)=>[id,index*20+2]));
}
const CACHE_KEY="saQolTemplates";
const round=value=>Math.round(value*1e6)/1e6;
const count=value=>Math.max(0,Math.floor(Number(value)||0));

// Zenith panel: base stats and ability value replaced by the zenith row, like writeZenith does.
export function zenithUnit(unit){
 const row=zenithStats(unit?.id);
 if(!row)return {...unit};
 const out={...unit,baseAttack:row.attack,baseSpeed:row.speed,baseCritRate:row.critRate,baseCritMult:row.critMult};
 if(unit.trait)out.trait={...unit.trait,value:row.ability};
 return out;
}
// Endgame panel: zenith stats at Lv 999 (attack scales by 101 at max level).
export function endgameUnit(unit){
 return {...zenithUnit(unit),constellation:ENDGAME_LEVEL};
}
// Intrinsic endgame unit: only the panel and the level. Everything the player has collected or
// invested (elixirs, favorite time, relics, stars, room, pinboard, satellite, asterism,
// achievements) is stripped so it cannot influence the result.
export function cleanEndgameUnit(unit){
 const out={...endgameUnit(unit),permanentItemUses:{},favoriteSeconds:0,favoriteSecondsRemainder:0,activeBuffs:[],host:null,satelliteDamage:1};
 delete out.relicBonuses;delete out.starMultiplier;delete out.achievementBonuses;delete out.pinBonuses;delete out.lightBonuses;
 return out;
}
// Base stats used by the simulator for a unit at the endgame panel. With elixir uses the same
// permanent bonuses as the game's getBaseStatsWithConstellation apply (attack ×101 at Lv 999).
export function endgameBase(unit,uses=null){
 const z=zenithUnit(unit);
 const u=uses||{};
 const attack=count(u.attack_up)*100,speed=count(u.speed_up),critRate=count(u.crit_rate_up)/50,critMult=count(u.crit_mult_up)/100;
 const baseCritMult=typeof z.baseCritMult==="number"&&Number.isFinite(z.baseCritMult)?z.baseCritMult:3;
 return {attack:((Number(z.baseAttack)||0)+attack)*(ENDGAME_LEVEL===999?101:1+100*((ENDGAME_LEVEL-1)/998)),speed:(Number(z.baseSpeed)||0)+speed,critRate:Math.min(100,(Number(z.baseCritRate)||0)+critRate),critMult:baseCritMult+critMult};
}

function combos(items,size,start=0,current=[],out=[]){
 if(current.length===size){out.push(current.slice());return out}
 for(let index=start;index<items.length;index++){
  current.push(items[index]);combos(items,size,index+1,current,out);current.pop();
 }
 return out;
}
const specialValue=id=>{
 const definition=EQUIPMENT_SPECIALS[id];
 return round((definition.min+(definition.max-definition.min))*EQUIPMENT_Q6_BOOST.special);
};
function specialParams(id,unit){
 const out={value:specialValue(id)};
 const trait=unit?.trait;
 if(id==="extend"){
  const directions=equipmentExtensionDirections(trait)||[];
  if(directions.length)out.target=directions[0];
 }
 if(id==="concentrate"){
  const candidates=expandedEquipmentTargets(trait?.target)||[];
  const raw=Number(unit?.position),position=Number.isFinite(raw)?Math.floor(raw):0;
  const col=((position%5)+5)%5;
  const valid=candidates.filter(target=>{
   const left=target==="left"||target.endsWith("_left")?1:Number(/^row_left_([234])$/.exec(target)?.[1]||0);
   const right=target==="right"||target.endsWith("_right")?1:Number(/^row_right_([234])$/.exec(target)?.[1]||0);
   return col-left>=0&&col+right<5&&(!target.startsWith("up")||position>=5);
  });
  out.target=valid[0]||candidates[0];
 }
 return out;
}
// One max-rolled Q7 item. A signature item carries the signature plus three specials (four effects);
// a unit without a signature carries four specials.
function makeItem(unit,slot,baseType,affixStats,specials){
 const trait=unit?.trait;
 const definition=EQUIPMENT_BASES[baseType];
 const baseStat=slot==="jewel"&&!trait?.type?{awakening:"attack",continuity:"speed",resonance:"critMult"}[baseType]:definition.stat==="potency"&&isEquipmentShareTrait(trait?.type)?"share":definition.stat;
 const item={
  instanceId:`tpl:${unit.id}:${slot}`,ownerUnitId:unit.id,slot,baseType,quality:6,q7:true,
  baseRoll:{stat:baseStat,value:round(EQUIPMENT_STATS[baseStat].amount*definition.scale*EQUIPMENT_QUALITY_FACTORS[6])},
  affixes:affixStats.map(stat=>({stat,value:round(EQUIPMENT_STATS[stat].amount*EQUIPMENT_QUALITY_FACTORS[6])})),
  specialEffect:specials[0]||null,effectParameters:specials[0]?specialParams(specials[0],unit):{},
  secondSpecialEffect:specials[1]||null,secondEffectParameters:specials[1]?specialParams(specials[1],unit):{},
  extraSpecialEffects:specials.slice(2).map(id=>({id,...specialParams(id,unit)})),
  createdAt:0,source:"template",generationVersion:EQUIPMENT_VERSION,locked:true,legacy:false,legacyBonuses:null,unread:false,firstSpecial:false,reasons:[],
 };
 if(hasSignature(unit.id,slot))item.signature=1;
 return item;
}
// Every legal best-in-slot candidate for one unit: bases x affix sets x special sets per slot.
export function templateCandidates(unit){
 const items=[];
 const trait=unit?.trait;
 for(const slot of ["weapon","jewel"]){
  const signature=hasSignature(unit.id,slot);
  const stats=applicableEquipmentStats(slot,trait).slice();
  const affixSets=combos(stats,Math.min(3,stats.length));
  let pool=applicableEquipmentSpecials(slot,trait).slice();
  if(slot==="jewel"&&signature)pool=pool.filter(id=>!signatureRefuses(unit.id,id));
  const size=Math.min(signature?3:4,pool.length);
  const specialSets=size>0?combos(pool,size):[[]];
  const bases=slot==="weapon"?["force","haste","precision"]:["awakening","continuity","resonance"];
  for(const baseType of bases)for(const affixStats of affixSets)for(const specials of specialSets)items.push(makeItem(unit,slot,baseType,affixStats,specials));
 }
 return items;
}
function equipmentOwner(items,equipped){
 return {migrated:false,items,inbox:[],equipped,pending:null,sets:[null,null,null],seenSpecials:[],policy:null,found:0,suspended:0,bestOverkill:1,inheritedJewelAttack:0};
}
// A unit's own ability, amplified by its Q7 template, applied to itself only.
// Non-self abilities (and trait potency buffs) give no self buff here: they are team effects.
export function selfTraitBuff(eu,mods){
 const profile=getEquipmentAbilityProfile({...eu,traitPotencyBonus:0},mods);
 if(!profile.type||profile.type==="trait_potency_add"||!profile.targets?.includes("self"))return {buffs:[],uptime:0,profile};
 const uptime=estimateEquipmentUptime(eu.baseSpeed,profile.procChance,profile.duration,profile.cooldown).uptime;
 const value=MULTIPLICATIVE_TYPES.has(profile.type)?1+(profile.value-1)*uptime:profile.value/100*uptime;
 return {buffs:[{type:profile.type,value,sourceId:eu.id,sourceTraitType:profile.type}],uptime,profile};
}
// Which resonant row elements this character can join. Light is a wildcard for every row,
// so a light character can use any of the four resonant elements.
export function resonanceOptions(unit){
 const options=[...(unit?.elementOptions||[]),unit?.element].filter(Boolean).map(el=>el==="shine"?"light":el);
 if(options.includes("light"))return RESONANCE_ELEMENTS.slice();
 return [...new Set(options.filter(el=>el!=="light"))];
}
function estimatePowerOf(eu,base,mods,{row=null,buffs=[],elements=0}={}){
 const combat=estimateEquipmentCombat(eu,base,mods,{},row||{},buffs.length?[buffs]:null,{supportRate:0,elements});
 return Math.max(0,Number(combat?.supportedDps)||0);
}
function bestPowerForRig(eu,base,mods,unit,buffs){
 const options=resonanceOptions(unit);
 let best=0,element=null;
 for(const candidate of options){
  const power=estimatePowerOf(eu,base,mods,{row:ELEMENT_ROW_BONUS_MULTIPLIERS[candidate],buffs});
  if(power>best){best=power;element=candidate}
 }
 return {power:best,element};
}
// Search the best template for one unit with the game's own gear advisor scoring, on the
// intrinsic endgame panel only (no collection, elixir or favorite bonuses).
export function computeTemplate(unit){
 const eu=cleanEndgameUnit(unit);
 const items=templateCandidates(eu);
 const state=createEquipmentState();
 state.byUnit[String(eu.id)]=equipmentOwner(items,{weapon:null,jewel:null});
 const base=endgameBase(eu);
 const walk=planBestGearSteps(state,[eu],()=>({base,supportRate:0,elements:0}));
 let step=walk.next();
 while(!step.done)step=walk.next();
 const equipped={weapon:null,jewel:null};
 for(const row of step.value||[])equipped[row.slot]=row.to;
 let weapon=items.find(item=>item.instanceId===equipped.weapon)||null;
 let jewel=items.find(item=>item.instanceId===equipped.jewel)||null;
 if(!weapon)weapon=items.find(item=>item.slot==="weapon")||null;
 if(!jewel)jewel=items.find(item=>item.slot==="jewel")||null;
 const view={byUnit:{[String(eu.id)]:equipmentOwner([weapon,jewel].filter(Boolean),{weapon:weapon?weapon.instanceId:null,jewel:jewel?jewel.instanceId:null})}};
 const mods=getEquipmentModifiers(view,eu.id);
 const {buffs}=selfTraitBuff(eu,mods);
 const {power}=bestPowerForRig(eu,base,mods,unit,buffs);
 const pick=item=>item?{base:item.baseType,affixes:item.affixes.map(roll=>roll.stat),specials:equipmentSpecialEffects(item).map(effect=>effect.id)}:null;
 return {weapon:pick(weapon),jewel:pick(jewel),power};
}
// Template cache, keyed by unit id and invalidated when the effective endgame panel changes.
let cache=null;
function loadTemplates(storage=globalThis.localStorage){
 if(cache)return cache;
 let raw=null;
 try{raw=JSON.parse(storage?.getItem(CACHE_KEY)||"null")}catch{raw=null}
 cache=raw&&raw.v===ENDGAME_TEMPLATE_VERSION&&raw.units&&typeof raw.units==="object"?raw:{v:ENDGAME_TEMPLATE_VERSION,units:{}};
 return cache;
}
function saveTemplates(storage=globalThis.localStorage){
 try{storage?.setItem(CACHE_KEY,JSON.stringify(cache))}catch{}
}
function unitSignature(unit){
 const z=zenithUnit(unit);
 return [z?.baseAttack,z?.baseSpeed,z?.baseCritRate,z?.baseCritMult,JSON.stringify(z?.trait||null)].join("|");
}
export function cachedTemplate(unit,{storage=globalThis.localStorage}={}){
 if(!unit||unit.id===undefined)return null;
 const store=loadTemplates(storage),hit=store.units[String(unit.id)];
 return hit&&hit.sig===unitSignature(unit)&&hit.weapon&&hit.jewel?hit:null;
}
export function templateFor(unit,{storage=globalThis.localStorage}={}){
 const hit=cachedTemplate(unit,{storage});
 if(hit)return hit;
 const computed=computeTemplate(unit);
 const entry={sig:unitSignature(unit),...computed};
 const store=loadTemplates(storage);
 store.units[String(unit.id)]=entry;
 saveTemplates(storage);
 return entry;
}
export function powerOf(unit,options){
 return templateFor(unit,options).power;
}
export function resetTemplateCache(storage=globalThis.localStorage){
 cache=null;
 rigCache.clear();
 try{storage?.removeItem(CACHE_KEY)}catch{}
}
export function gearFor(unit,entry=templateFor(unit)){
 const eu=endgameUnit(unit);
 return {
  weapon:makeItem(eu,"weapon",entry.weapon.base,entry.weapon.affixes,entry.weapon.specials),
  jewel:makeItem(eu,"jewel",entry.jewel.base,entry.jewel.affixes,entry.jewel.specials),
 };
}
// Cached template gear (modifiers) per unit and panel signature, so repeated power queries are cheap.
const rigCache=new Map();
function rigFor(unit,{storage=globalThis.localStorage}={}){
 const entry=templateFor(unit,{storage});
 const id=String(unit.id),key=id+"|"+entry.sig;
 let rig=rigCache.get(key);
 if(!rig){
  const eu=cleanEndgameUnit(unit);
  const {weapon,jewel}=gearFor(unit,entry);
  const equipment=createEquipmentState();
  equipment.byUnit[id]=equipmentOwner([weapon,jewel],{weapon:weapon.instanceId,jewel:jewel.instanceId});
  const mods=getEquipmentModifiers(equipment,id);
  rig={eu,mods,base:endgameBase(unit),buffs:selfTraitBuff(eu,mods).buffs,options:resonanceOptions(unit)};
  if(rigCache.size>1200)rigCache.delete(rigCache.keys().next().value);
  rigCache.set(key,rig);
 }
 return rig;
}
// Endgame power of one character: Lv 999 zenith panel, best Q7 template, own amplified
// self-ability and the best resonant row available to it. No ally buff, collection, elixir,
// favorite or lineup bonus; deterministic and independent of player progress.
export function endgamePower(unit,{storage=globalThis.localStorage,element=null}={}){
 if(!unit)return 0;
 const {eu,mods,base,buffs,options}=rigFor(unit,{storage});
 if(element&&ELEMENT_ROW_BONUS_MULTIPLIERS[element])return estimatePowerOf(eu,base,mods,{row:ELEMENT_ROW_BONUS_MULTIPLIERS[element],buffs});
 let best=0;
 for(const candidate of options)best=Math.max(best,estimatePowerOf(eu,base,mods,{row:ELEMENT_ROW_BONUS_MULTIPLIERS[candidate],buffs}));
 return best;
}
// Best resonant element for this character (used to explain the cultivation target).
export function endgamePowerElement(unit,{storage=globalThis.localStorage}={}){
 if(!unit)return null;
 const {eu,mods,base,buffs,options}=rigFor(unit,{storage});
 let best=-1,element=null;
 for(const candidate of options){
  const power=estimatePowerOf(eu,base,mods,{row:ELEMENT_ROW_BONUS_MULTIPLIERS[candidate],buffs});
  if(power>best){best=power;element=candidate}
 }
 return element;
}
// Same model with a given set of elixir uses applied (used to plan elixir allocations).
export function endgamePowerWithUses(unit,uses,{storage=globalThis.localStorage,element=null}={}){
 if(!unit)return 0;
 const {eu,mods,buffs,options}=rigFor(unit,{storage});
 const ueu={...eu,permanentItemUses:{...uses}};
 const base=endgameBase(unit,uses);
 if(element&&ELEMENT_ROW_BONUS_MULTIPLIERS[element])return estimatePowerOf(ueu,base,mods,{row:ELEMENT_ROW_BONUS_MULTIPLIERS[element],buffs});
 let best=0;
 for(const candidate of options)best=Math.max(best,estimatePowerOf(ueu,base,mods,{row:ELEMENT_ROW_BONUS_MULTIPLIERS[candidate],buffs}));
 return best;
}
// Signature of everything the endgame powers depend on: owned units, their zenith panel and
// their element options. Collection, elixirs, favorite progress, room, pinboard, stars and
// lineup never change it, so the endgame profile stays stable while those change.
export function endgameProfileSignature(units){
 return JSON.stringify((units||[]).map(unit=>[String(unit?.id),unitSignature(unit),JSON.stringify(unit?.elementOptions||[])]).sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0));
}
// Pure endgame powers for a list of characters (id -> DPS, plus the sum).
export function endgamePowers(units,{storage=globalThis.localStorage}={}){
 const dps={};let total=0;
 for(const unit of units||[]){
  const value=endgamePower(unit,{storage});
  dps[String(unit.id)]=value;total+=Math.max(0,Number(value)||0);
 }
 return {dps,total};
}
// Compute missing templates for a list of units in time-sliced chunks.
export async function prepareTemplates(units,{onProgress,cancelled,storage=globalThis.localStorage,sliceMs=12}={}){
 const missing=[],seen=new Set();
 for(const unit of units||[]){
  const id=String(unit?.id);
  if(seen.has(id)||cachedTemplate(unit,{storage}))continue;
  seen.add(id);missing.push(unit);
 }
 let done=0;
 onProgress?.(0,missing.length);
 let until=performance.now()+sliceMs;
 for(const unit of missing){
  if(cancelled?.())return false;
  try{templateFor(unit,{storage})}catch(error){console.warn("QoL endgame template",error)}
  done++;
  if(performance.now()>=until){
   onProgress?.(done,missing.length);
   await new Promise(resolve=>setTimeout(resolve,0));
   if(cancelled?.())return false;
   until=performance.now()+sliceMs;
  }
 }
 onProgress?.(done,missing.length);
 return true;
}
// Clean endgame state for running the game's simulator: every owned character (lodgers
// included) at Lv 999 with the zenith panel and best Q7 gear templates, with every collection
// and progression bonus removed and transient buffs cleared. The live state is never modified.
export function cultivationState(snapshot,{storage=globalThis.localStorage}={}){
 const live=snapshot?.state||{};
 const equipment=createEquipmentState();
 const all={...(live.lodgers||{}),...(live.units||{})};
 const units={};
 for(const [id,unit] of Object.entries(all)){
  const entry=templateFor(unit,{storage});
  const {weapon,jewel}=gearFor(unit,entry);
  equipment.byUnit[String(id)]=equipmentOwner([weapon,jewel],{weapon:weapon.instanceId,jewel:jewel.instanceId});
  units[id]={...cleanEndgameUnit(unit),activeBuffs:[]};
 }
 for(const id of Object.keys(units))units[id].equipmentCombat=getEquipmentModifiers(equipment,id);
 const state={
  units,lodgers:{},equipment,
  achievements:{earned:{}},
  relics:normalizeRelicState(undefined),
  sacraments:normalizeRelicState(undefined),
  stars:normalizeStarState(undefined),
  room:normalizeRoomState(undefined),
  pinboard:normalizePinboardState(undefined),
  satellite:normalizeSatelliteState(undefined),
  asterism:normalizeAsterismState(undefined),
 };
 return {...snapshot,state};
}
// Reach/waste/resonance analysis for the endgame roster, mirroring the game's analyseFormation.
export function analyseEndgameFormation(cells,elements,units){
 const byId=new Map((units||[]).map(unit=>[String(unit.id),unit]));
 const links=[],misses=[],selfish=new Set,outlook=[],reach=new Map();
 const reachOf=unit=>{
  const id=String(unit.id);
  if(!reach.has(id)){
   const profile=unit.trait?.type&&unit.trait.target?getEquipmentAbilityProfile(unit,unit.equipmentCombat||{}):null;
   reach.set(id,profile?abilityReachTokens(profile):[]);
  }
  return reach.get(id);
 };
 cells.forEach((id,cell)=>{
  const unit=id&&byId.get(String(id));
  if(!unit)return;
  for(const [row,column] of equipmentReachSpots(cell,reachOf(unit))){
   const at=row*BOARD_COLUMNS+column,inside=row>=0&&column>=0&&column<BOARD_COLUMNS&&Boolean(cells[at]);
   if(!inside)misses.push({from:cell,row,column});
   else if(at===cell)selfish.add(cell);
   else links.push({from:cell,to:at});
  }
 });
 for(let cell=0;cell<cells.length;cell+=BOARD_COLUMNS){
  const row=Array.from({length:BOARD_COLUMNS},(_,column)=>{
   const id=cells[cell+column],unit=id&&byId.get(String(id));
   if(!unit)return null;
   const el=elements?.[String(id)]||unit.element;
   return el==="shine"?"light":el;
  });
  outlook.push(rowOutlook(row));
 }
 return {links,misses,selfish,outlook,unit:id=>({...byId.get(String(id)),element:elements?.[String(id)]||byId.get(String(id))?.element})};
}
function endgameFormationState(units,plan,{storage}={}){
 const live={units:Object.fromEntries(units.map(unit=>[String(unit.id),unit])),lodgers:{}};
 const state=cultivationState({state:live},{storage}).state;
 const positions=new Map();
 (plan?.cells||[]).forEach((id,i)=>{if(id)positions.set(String(id),i)});
 for(const [id,unit] of Object.entries(state.units)){
  unit.name=unit.name||live.units[id]?.name||id;
  unit.rare=unit.rare??live.units[id]?.rare;
  unit.elementOptions=live.units[id]?.elementOptions||[unit.element];
  unit.position=positions.has(id)?positions.get(id):unit.position??0;
  unit.element=plan?.elements?.[id]||unit.element;
 }
 return state;
}
// Search the true endgame team DPS with the game's own simulator over the cultivation roster
// (Lv 999 zenith panel + best Q7 templates, all progression bonuses stripped). The returned
// formation is internal: it defines the endgame damage ceiling and the cultivation target,
// not a formation shown to the player.
export async function endgameFormationSearch(units,{simulator,plan,alive=()=>true,progress=()=>{},storage=globalThis.localStorage,runs=1}={}){
 if(!simulator?.estimateDpsByUnit||!units?.length)return null;
 const count=Math.ceil(units.length/BOARD_COLUMNS)*BOARD_COLUMNS;
 const cells=Array.from({length:count},(_,i)=>plan?.cells?.[i]||units[i]?.id||null);
 const elements={...(plan?.elements||{})};
 const state=endgameFormationState(units,{cells,elements},{storage});
 const all=Object.values(state.units);
 const analyse=(c,e)=>analyseEndgameFormation(c,e,all);
 const focusEntry=[...all].sort((a,b)=>endgamePower(b,{storage})-endgamePower(a,{storage}))[0];
 return searchFormation({
  mode:"Team DPS",runs,turbo:false,allowWaste:true,focus:focusEntry?.id||"",
  name:id=>all.find(unit=>String(unit.id)===String(id))?.name||String(id),
  progress,analyse,
  snapshot:()=>({state,combat:simulator.combat,estimateDpsByUnit:simulator.estimateDpsByUnit,profile:simulator.profile,linkTools:simulator.linkTools}),
 },{cells,elements},alive);
}
