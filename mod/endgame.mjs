// Endgame cultivation model: every character at Lv 999 with the Zenith ("towards the summit")
// panel and their own best Q7 gear template. Resources (elixirs, favorite, room, stars, hunts)
// are allocated by simulating team damage on this state; formation evaluation stays live.
// Pure calculations only; no game state is modified.
import {EQUIPMENT_STATS,EQUIPMENT_BASES,EQUIPMENT_QUALITY_FACTORS,EQUIPMENT_Q6_BOOST,EQUIPMENT_SPECIALS,EQUIPMENT_VERSION,applicableEquipmentStats,applicableEquipmentSpecials,expandedEquipmentTargets,equipmentExtensionDirections,isEquipmentShareTrait,equipmentSpecialEffects} from "../systems/equipment-definitions.js";
import {createEquipmentState,getEquipmentModifiers} from "../systems/equipment.js";
import {planBestGearSteps} from "../systems/equipment-advisor.js";
import {estimateEquipmentCombat} from "../systems/equipment-combat.js";
import {hasSignature,signatureRefuses} from "../systems/signature-abilities.js";
import {zenithStats} from "../systems/zenith.js";
import {normalizeRelicState} from "../systems/relics.js";
import {normalizeStarState} from "../systems/stars.js";
import {normalizeRoomState} from "../systems/room.js";
import {normalizePinboardState} from "../systems/pinboard.js";
import {normalizeSatelliteState} from "../systems/satellite.js";
import {normalizeAsterismState} from "../systems/asterism.js";

export const ENDGAME_TEMPLATE_VERSION=1;
export const ENDGAME_LEVEL=999;
// Support-free layout used by the game's own "alone" estimate: every character sits in the
// centre column four rows apart, so no ally is inside any ability's reach.
export function alonePositions(units){
 const ids=Array.isArray(units)?units.map(unit=>unit.id):Object.keys(units||{});
 return new Map(ids.map((id,index)=>[id,index*20+2]));
}
const CACHE_KEY="saQolTemplates";
const round=value=>Math.round(value*1e6)/1e6;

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
// Base stats used by the simulator for an endgame unit without elixirs.
export function endgameBase(unit){
 const z=zenithUnit(unit);
 const critMult=typeof z.baseCritMult==="number"&&Number.isFinite(z.baseCritMult)?z.baseCritMult:3;
 return {attack:(Number(z.baseAttack)||0)*101,speed:Number(z.baseSpeed)||0,critRate:Math.min(100,Number(z.baseCritRate)||0),critMult};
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
// Search the best template for one unit with the game's own gear advisor scoring.
export function computeTemplate(unit){
 const eu=endgameUnit(unit);
 const items=templateCandidates(eu);
 const state=createEquipmentState();
 state.byUnit[String(eu.id)]=equipmentOwner(items,{weapon:null,jewel:null});
 const base=endgameBase(unit);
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
 const combat=estimateEquipmentCombat(eu,base,mods,{},{},null,{supportRate:0,elements:0});
 const pick=item=>item?{base:item.baseType,affixes:item.affixes.map(roll=>roll.stat),specials:equipmentSpecialEffects(item).map(effect=>effect.id)}:null;
 return {weapon:pick(weapon),jewel:pick(jewel),power:Math.max(0,Number(combat?.supportedDps)||0)};
}
// Template cache, keyed by unit id and invalidated when the unit's own panel data changes.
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
 return [unit?.baseAttack,unit?.baseSpeed,unit?.baseCritRate,unit?.baseCritMult,JSON.stringify(unit?.trait||null)].join("|");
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
 try{storage?.removeItem(CACHE_KEY)}catch{}
}
export function gearFor(unit,entry=templateFor(unit)){
 const eu=endgameUnit(unit);
 return {
  weapon:makeItem(eu,"weapon",entry.weapon.base,entry.weapon.affixes,entry.weapon.specials),
  jewel:makeItem(eu,"jewel",entry.jewel.base,entry.jewel.affixes,entry.jewel.specials),
 };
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
// Endgame cultivation state. Every owned character (lodgers included) is evaluated at Lv 999
// with the zenith panel and their best Q7 gear template; existing elixir uses, favorite time and
// the current collection (relics, sacraments, stars, pinboard, achievements, room lamps,
// satellite, asterism) stay as they are, because they are part of the endgame objective.
// Transient buffs are cleared. The live state is never modified.
export function cultivationState(snapshot,{storage=globalThis.localStorage}={}){
 const live=snapshot?.state||{};
 const equipment=createEquipmentState();
 const all={...(live.lodgers||{}),...(live.units||{})};
 const units={};
 for(const [id,unit] of Object.entries(all)){
  const entry=templateFor(unit,{storage});
  const {weapon,jewel}=gearFor(unit,entry);
  equipment.byUnit[String(id)]=equipmentOwner([weapon,jewel],{weapon:weapon.instanceId,jewel:jewel.instanceId});
  units[id]={...endgameUnit(unit),activeBuffs:[]};
 }
 for(const [id,unit] of Object.entries(units))unit.equipmentCombat=getEquipmentModifiers(equipment,String(id));
 const state={
  units,lodgers:{},equipment,
  achievements:live.achievements?structuredClone(live.achievements):{earned:{}},
  relics:normalizeRelicState(live.relics),
  sacraments:normalizeRelicState(live.sacraments),
  stars:normalizeStarState(live.stars),
  room:normalizeRoomState(live.room),
  pinboard:normalizePinboardState(live.pinboard),
  satellite:normalizeSatelliteState(live.satellite),
  asterism:normalizeAsterismState(live.asterism),
 };
 return {...snapshot,state};
}
