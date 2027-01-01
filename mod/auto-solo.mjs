import {soloAllIds,soloAllOpen,soloReach,SOLO_ALL} from "../systems/satellite-all.js";
import {isSpecialUnit,raidMemberIds,satelliteBest,satelliteDefinition,satelliteEquipped} from "../systems/satellite.js";
import {ENDGAME_TEMPLATE_VERSION,cultivationState,endgameFormationSearch,endgamePower,endgamePowerWithUses,endgameProfileSignature,endgamePowers,prepareTemplates} from "./endgame.mjs";
const interval=300;

// Sends characters against the Satellite Angels one by one, through the game's own start function.
// It ends when the game's own "Challenge with everyone" button is unlocked, never before that.
export function createSolo(host,paint,schedule=setTimeout,clear=clearTimeout){
 let active=false,timer=null,phase="idle",run="",picked=null,choosing=false,tries=0,session=0;
 let done=new Set(),fights=0,records=0;
 const render=()=>paint({active,phase,fights,records,picked});
 function stop(reason="stopped"){
   if(timer!==null)clear(timer);
   timer=null;active=choosing=false;session++;phase=reason;render();
 }
 async function choose(){
   const mine=session;
   run="";picked=null;choosing=true;phase="choosing";
   try{
     const next=await host.next(done);
     if(mine!==session)return;
     choosing=false;picked=next;
     if(!next)stop(host.open()?"open":"none");
   }catch(error){console.error("Auto solo",error);if(mine===session)stop("stalled")}
 }
 function step(){
   const s=host.state();
   if(choosing)return;
   if(host.blocked()){phase="waiting";return}
   if(!run){
     if(!host.start(picked.id)){
       if(++tries>=20)return stop("stalled");
       phase="waiting";return;
     }
     tries=0;run=host.state().soloRun.id;phase="fighting";return;
   }
   if(s.battleMode!=="solo"||s.soloRun?.id!==run)return stop("left");
   if(s.battlePhase!=="result"){phase="fighting";return}
   const result=s.soloRun.result;
   if(!result||s.isResultPaused){phase="paused";return}
   fights++;
   if(result.record)records++;
   // A newly equipped angel makes her stronger, so she may go again. Otherwise this is her limit for now.
   if(!result.record||!result.equippedNow||result.complete)done.add(picked.id);
   if(host.open())return stop("open");
   choose();
 }
 function tick(){
   timer=null;
   if(!active)return;
   try{
     step();
     if(!active)return;
     render();timer=schedule(tick,interval);
   }catch(error){console.error("Auto solo",error);stop("stalled")}
 }
 return {
   get active(){return active},
   start(){
     if(active||host.open())return false;
     active=true;done=new Set();fights=records=tries=0;session++;
     choose();render();timer=schedule(tick,interval);
     return true;
   },
   stop
 };
}

// Picks who gets furthest and beats her own record, using the game's own estimate for solo fights.
export function createPicker(state,baseStats,pause=()=>new Promise(done=>setTimeout(done,0))){
 const known=new Map();
 return async done=>{
   const {angels,base}=satelliteDefinition();
   let best=null,left=0,since=performance.now();
   for(const id of soloAllIds(state)){
     if(done.has(id)||isSpecialUnit(id))continue;
     const unit=state.units[id],key=id+":"+(satelliteEquipped(state.satellite,id)?.order||0);
     if(!known.has(key)){
       known.set(key,soloReach(state,unit,baseStats(unit)));
       if(performance.now()-since>8){await pause();since=performance.now()}
     }
     const damage=known.get(key),count=angels.slice(0,base).filter(angel=>angel.total<=damage).length;
     if(count<=satelliteBest(state.satellite,id))continue;
     left++;
     if(!best||count>best.count||count===best.count&&damage>best.damage)best={id,count,damage};
   }
   return best&&{...best,left};
 };
}

export function mountAutoSolo(host,attempt=0){
 const all=document.querySelector("#satellite-dialog .ss-all"),dialog=all?.closest("dialog");
 const skip=document.getElementById("battle-skip"),anchor=skip?.closest(".help-anchor")||skip;
 if(!all||!anchor?.parentElement){
   if(attempt<50)setTimeout(()=>mountAutoSolo(host,attempt+1),200);
   return;
 }
 if(document.getElementById("sa-solo"))return;
 const state=host.state(),members=()=>raidMemberIds(state.satellite).length;
 function add(parent,tag,cls,text=""){
   const n=document.createElement(tag);n.className=cls;n.textContent=text;
   if(tag==="button")n.type="button";
   parent.append(n);return n;
 }
 const go=document.createElement("button");
 go.type="button";go.className="ss-button sf-solo";all.after(go);
 add(go,"strong","","自动天使（个人战）");
 const count=add(go,"span","");
 go.title="角色会依次单独挑战天使，从预估打得最远的那位开始。当已有 "+SOLO_ALL.members+" 人击败全部天使时停止（此后由游戏自带的“全员挑战”按钮接管）。期间普通战斗会暂停。";

 const bar=document.createElement("div");bar.id="sa-solo";bar.className="sf-bar";bar.hidden=true;
 anchor.before(bar);
 const copy=add(bar,"div","sf-copy"),title=add(copy,"small",""),detail=add(copy,"strong",""),end=add(bar,"button","sf-stop","停止");
 const reasons={open:"已解锁“全员挑战”",none:"当前无人能再击败更多天使",stopped:"已停止",left:"已离开天使界面",stalled:"被游戏中断"};
 const others=hide=>{for(const id of ["sa-encounter","sa-farm"]){
   const other=document.getElementById(id);
   if(id==="sa-farm"){if(hide&&other)other.hidden=true}
   else other?.toggleAttribute("hidden",hide);
 }};
 let last="";
 function paint({active,phase,fights,records,picked}){
   const text=active?picked?"自动天使 · "+host.name(picked.id):"自动天使 · 选择中…":reasons[phase]||reasons.stopped;
   const more="已战 "+fights+" 场 · 刷新纪录 "+records+" 次 · 讨伐队 "+members()+" / "+SOLO_ALL.members+" 人";
   const key=[active,phase,text,more].join("|");
   if(key===last)return;last=key;
   bar.hidden=false;bar.dataset.phase=active?phase:"ended";others(true);
   title.textContent=text;detail.textContent=more;
   end.textContent=active?"停止":"关闭";end.title=active?"本场战斗结束后停止。":"";
 }
 const solo=createSolo({...host,open:()=>soloAllOpen(state.satellite),next:createPicker(state,host.baseStats)},paint);
 function refresh(){
   if(!dialog.open)return;
   const raid=dialog.querySelectorAll(".ss-tab")[1]?.getAttribute("aria-selected")==="true";
   go.hidden=raid||soloAllOpen(state.satellite);go.disabled=solo.active;
   const text=members()+" / "+SOLO_ALL.members;
   if(count.textContent!==text)count.textContent=text;
 }
 new MutationObserver(refresh).observe(dialog,{subtree:true,attributes:true,attributeFilter:["open","aria-selected"]});
 go.onclick=()=>{
   if(solo.active)return;
   // A running seal climb ends here. Only one of the two can use the battle.
   const farm=document.querySelector("#sa-farm:not([hidden]) .sf-stop");
   if(farm?.textContent==="停止")farm.click();
   if(!solo.start())return;
   host.leave();
 };
 end.onclick=()=>{
   if(solo.active)return solo.stop();
   bar.hidden=true;last="";others(false);
 };
 window.addEventListener("pagehide",()=>solo.active&&solo.stop(),{once:true});
}

// ============================================================================
// QoL automation. Mounted from runtime.js through mountQolAuto(host).
// Pure planners are exported for tests; every game change goes through host.
// Endgame cultivation: resources (elixirs, favorite, room plates/CDs, star
// observation, hunt slots, invitations) are allocated by intrinsic endgame power:
// Lv 999 + zenith panel + best Q7 gear template + own amplified ability + best
// elemental resonance, with no ally buff, collection, elixir, favorite or lineup
// bonus. Player progress never changes the ranking. The true endgame team damage
// ceiling is verified once by the game's simulator on the endgame roster.
// ============================================================================
const QA_KEY="saQolAuto";
const QA_ENDGAME_KEY="saQolEndgameTeam";
export const QA_ELIXIRS=["attack_up","speed_up","crit_rate_up","crit_mult_up"];
export const QA_HUNT_ORDER=["star","relic","sacrament","pin","sticker","plate","cd","lamp"];
export const QA_GUEST_PLACES=["window","rack","pouf"];
// Endgame profile: each character is scored on its own with its amplified self ability
// and best resonant row, so allies, collection bonuses and elixirs cannot inflate its ranking.

const QA_TEXT={
 panel:"QoL 自动化",open:"自动化",close:"关闭",
 master:"启用自动化",masterHint:"以下所有功能的总开关。弹窗、抽卡演出或离线结算期间会自动暂停。",
 invite:"抽取伙伴",inviteHint:"用掉所有可用的邀请函，并从候选中选择终局伤害最高的伙伴。",
 gear:"全员推荐装备",gearHint:"为所有伙伴换上当前可用的最佳装备。不会卸下专属装备。",
 salvage:"分解装备",salvageHint:"分解所选品质及以下、未受保护的装备。已装备、已锁定、重铸中、专属和 Q7 装备不会被分解。",
 elixir:"自动使用灵药",elixirHint:"领取灵药井的灵药，并把全部库存投给终局伤害提升最大的伙伴（Lv 999、天顶面板、各自最佳 Q7 装备模板，不计队友支援、收藏与已有灵药加成，计入自身能力与最佳共鸣）。",
 elixirRun:"计算并分配",elixirApply:"应用分配",elixirCancel:"放弃",
 room:"布置房间",roomHint:"按终局伤害分配房间资源：伤害最高的伙伴挂中央铭牌（同时设为最爱），其余前六位依次挂进画框；收集目标的 CD 放入播放机和播放列表，其余按伤害排序。",
 star:"观测星球",starHint:"观测收集目标；没有则观测最爱，再否则观测拥有星球且终局伤害最高的伙伴。",
 favorite:"设置最爱",favoriteHint:"把终局伤害最高的伙伴设为最爱。",
 hunt:"收集目标",huntHint:"把仍缺专属装备（且该部位还没有 Q6 装备）或藏品的伙伴放入收集目标栏位：缺专属优先，其次低稀有度优先，再按终局伤害排序。藏品顺序：星球、秘宝、秘迹、徽章、贴纸、铭牌、CD、灯。若游戏把目标重置为「仅收集装备」，会自动重新设置。",
 guests:"自动刷房间访客",guestsHint:"依次切换并记录所有缺失的房间访客画面（窗边、CD 架、蒲团），直到访客图鉴收集完整。只在主界面空闲时自动进行，弹窗或打开房间时自动暂停。",
 quality:"≤Q",unread:"含未读（NEW）",
 templateWorking:"正在准备终局模板",
 cultivating:"正在计算终局伤害…",
 endgameSearching:"正在搜索终局全队编队…",
 endTotal:"终局单人伤害",endTeam:"终局全队最大伤害",endTop:"最高伤害",endNote:"终局培养",
 guestsDone:"房间访客已全部记录",guestsProgress:"房间访客：已记录 {done} / {total} · 剩余 {left}",
 kinds:{star:"星球",relic:"秘宝",sacrament:"秘迹",pin:"徽章",sticker:"贴纸",plate:"铭牌",cd:"CD",lamp:"灯"},
 items:{attack_up:"攻击",speed_up:"速度",crit_rate_up:"暴击率",crit_mult_up:"暴击倍率"},
 idle:"等待中",ready:"空闲",paused:"已暂停",off:"自动化已关闭",
 planHead:"建议分配（灵药使用后永久生效，无法退回）：",
 inviteDone:"已邀请：",gearDone:"装备变更：",salvageDone:"已分解 ",salvageMana:" 件 · 法力 +",
 elixirTook:"已领取灵药：",elixirDone:"已使用灵药：",elixirNothing:"没有可使用的灵药",elixirWorking:"正在计算灵药方案",
 roomDone:"房间已布置",starDone:"正在观测：",favDone:"最爱：",huntDone:"收集目标：",none:"无变化",
 gearOnly:"仅收集装备",gearing:"正在计算装备",only:" · "
};

export function loadQolSettings(storage=globalThis.localStorage){
 let raw={};
 try{raw=JSON.parse(storage?.getItem(QA_KEY)||"{}")||{}}catch{raw={}}
 const defaults={enabled:true,invite:true,gear:true,salvage:true,salvageQ:3,salvageUnread:true,elixir:false,room:true,star:true,favorite:true,hunt:true,guests:true};
 const settings={...defaults};
 for(const key of Object.keys(defaults))if(typeof raw[key]===typeof defaults[key])settings[key]=raw[key];
 settings.salvageQ=Math.max(1,Math.min(6,Math.round(Number(settings.salvageQ)||3)));
 return settings;
}
export function saveQolSettings(settings,storage=globalThis.localStorage){
 try{storage?.setItem(QA_KEY,JSON.stringify(settings))}catch{}
}
// Lv1 base power: attack × speed × expected critical multiplier, from Lv1 panel stats only.
export function lv1Power(stats){
 const attack=Math.max(0,Number(stats?.attack)||0),speed=Math.max(0,Number(stats?.speed)||0);
 const crit=Math.min(100,Math.max(0,Number(stats?.critRate)||0));
 const mult=Number.isFinite(Number(stats?.critMult))?Number(stats.critMult):3;
 return attack*speed*(1+crit/100*(mult-1));
}
// Hunt slots: characters missing signature gear (no signature and no Q6 in that slot) come first, then lower rarity, then endgame damage contribution.
// The collection target is the first of them that still misses a collection kind.
export function planHunts(entries,limit){
 const ordered=entries.filter(entry=>(entry.kinds&&entry.kinds.length>0)||entry.missingSignature).sort((a,b)=>
  (Number(Boolean(b.missingSignature))-Number(Boolean(a.missingSignature)))||((Number(a.rare)||0)-(Number(b.rare)||0))||(b.power-a.power)||(a.id<b.id?-1:a.id>b.id?1:0));
 const slots=ordered.slice(0,Math.max(0,limit)).map(entry=>entry.id);
 const target=ordered.find(entry=>entry.kinds&&entry.kinds.length>0)||null;
 let kind="";
 if(target)kind=QA_HUNT_ORDER.find(key=>target.kinds.includes(key))||"";
 if(target&&kind&&!slots.includes(target.id)){slots.unshift(target.id);if(slots.length>Math.max(1,limit))slots.pop()}
 return {slots,target:target&&kind?{unitId:target.id,kind}:null};
}
// Room: the favorite takes the centre plate and the next contributors follow by endgame damage.
// The CD player follows the collection target when possible, then the favorite.
export function planRoom(room,entries,{favoriteId=null,targetId=null}={}){
 const plates=room?.plates||{},cds=room?.cds||{};
 const sorted=entries.slice().sort((a,b)=>(b.power-a.power)||(a.id<b.id?-1:a.id>b.id?1:0));
 const order=(ids,first,second)=>{
  const rank=id=>id===first?0:id===second?1:2;
  return sorted.filter(entry=>ids.includes(entry.id)).map(entry=>entry.id).sort((a,b)=>rank(a)-rank(b)||sorted.findIndex(entry=>entry.id===a)-sorted.findIndex(entry=>entry.id===b));
 };
 const plateIds=order(Object.keys(plates),favoriteId,targetId);
 const wall=Array.from({length:7},(_,slot)=>plateIds[slot]||null);
 const cdIds=order(Object.keys(cds),targetId,favoriteId);
 const rack=Array.from({length:18},(_,slot)=>cdIds[slot]||null);
 const playlist=cdIds.slice(0,5);
 return {wall,player:cdIds[0]||null,rack,playlist};
}
// Room visitors: every owned character with guest pictures can appear at window / rack / pouf.
// Returns the pictures that are still missing from the guest album, in a stable order.
export function planGuestVisits(room,units,registry){
 const list=Array.isArray(units)?units:Object.values(units||{});
 const out=[];
 for(const card of Object.keys(registry||{})){
  const places=registry[card]||{};
  const unit=list.find(who=>String(who?.id||"").endsWith("-"+card)&&Number(who?.constellation)>0);
  if(!unit)continue;
  for(const place of QA_GUEST_PLACES)if(Object.hasOwn(places,place)&&!room?.guests?.[unit.id]?.[place])out.push({unitId:unit.id,card,place});
 }
 return out;
}
// Relative damage gain of one more elixir, from the character's base stats in the evaluated state.
export function elixirMarginals(unit,base){
 const crit=Math.min(100,Math.max(0,Number(base?.critRate)||0));
 const mult=Number.isFinite(Number(base?.critMult))?Number(base.critMult):3;
 const uses=unit?.permanentItemUses||{};
 const rawAttack=(Number(unit?.baseAttack)||0)+(Number(uses.attack_up)||0)*100;
 const rawSpeed=(Number(unit?.baseSpeed)||0)+(Number(uses.speed_up)||0);
 const factor=Math.max(1e-9,1+crit/100*(mult-1));
 return {
  attack_up:rawAttack>0?100/rawAttack:0,
  speed_up:rawSpeed>0?1/rawSpeed:0,
  crit_rate_up:crit>=100?0:0.02*(mult-1)/100/factor,
  crit_mult_up:0.01*(crit/100)/factor
 };
}
// Compact number for the endgame summary (B / M / K).
export function compactNumber(value){
 const n=Math.max(0,Number(value)||0);
 if(n>=1e9)return (n/1e9).toFixed(2)+"B";
 if(n>=1e6)return (n/1e6).toFixed(2)+"M";
 if(n>=1e3)return (n/1e3).toFixed(2)+"K";
 return String(Math.round(n));
}

export function mountQolAuto(host){
 const settings=loadQolSettings();
 let mods=null,panel=null,button=null,statusEl=null,planBox=null,planList=null,planNote=null,endNote=null,busy=false,pending=null,token=null,disposed=false,timer=null;
 let profile=null,profileRetryAt=0,guestRegistry=null,guestCooldown=0,guestDoneSaid=false;
 const next={invite:0,hunt:0,room:0,star:0,favorite:0,gear:0,salvage:0,elixir:0,well:0,guests:0};
 let lastElixirSig="",lastElixirAt=0,statusText="";
 const state=()=>host.state();
 const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
 const systems=async()=>{
  if(mods)return mods;
  const [inv,equip,advisor,outlook,sig,cs,room,stars,challenge,well]=await Promise.all([
   import("../systems/invitations.js"),import("../systems/equipment.js"),import("../systems/equipment-advisor.js"),
   import("../systems/gear-outlook.js"),import("../systems/signature-abilities.js"),import("../systems/collection-search.js"),
   import("../systems/room.js"),import("../systems/stars.js"),import("../systems/challenge.js"),import("../systems/elixir-well.js")
  ]);
  mods={inv,equip,advisor,outlook,sig,cs,room,stars,challenge,well};
  return mods;
 };
 const nameOf=id=>state().units?.[id]?.name||id;
 function say(text){statusText=text||"";if(statusEl)statusEl.textContent=text||(settings.enabled?QA_TEXT.ready:QA_TEXT.off)}
// ---- endgame profile ----
// Only which characters exist, their zenith panel and their element options matter:
// collection, elixirs, favorite progress, stars, room, pinboard, satellite and the live
// lineup never change the intrinsic power, so changing them does not reshuffle cultivation.
function ownedUnits(){return host.owned().filter(unit=>unit.constellation>0)}
function profileSignature(){return endgameProfileSignature(ownedUnits())}
function unitPower(unit){
 const id=String(unit?.id);
 if(profile?.fresh&&profile.dps&&Number.isFinite(profile.dps[id]))return profile.dps[id];
 try{return endgamePower(unit,{storage:localStorage})}catch{return lv1Power(host.levelOne(unit))}
}
function ownedEntries(){
 return ownedUnits().map(unit=>({id:unit.id,rare:unit.rare,power:unitPower(unit),unit}));
}
async function ensureCultivation(){
 if(disposed)return false;
 const units=ownedUnits();
 if(!units.length){profile=null;return false}
 if(endNote)endNote.textContent=QA_TEXT.cultivating;
 await prepareTemplates(units,{onProgress:(done,count)=>{if(endNote&&count>done)endNote.textContent=QA_TEXT.templateWorking+" "+done+" / "+count},cancelled:()=>disposed,storage:localStorage});
 if(disposed)return false;
 const sig=profileSignature();
 if(profile?.sig===sig&&profile?.endgameTeamDps>0){profile.fresh=true;return true}
 if(endNote)endNote.textContent=QA_TEXT.cultivating;
 const {dps,total}=endgamePowers(units,{storage:localStorage});
 if(disposed)return false;
 profile={sig,dps,total,at:Date.now(),fresh:true};
 // Verify the true endgame team ceiling with the game's simulator over the endgame roster.
 // The resulting formation stays internal and is cached by the progress-free signature;
 // only the damage and main carry are reported.
 const saved=()=>{try{return JSON.parse(localStorage.getItem(QA_ENDGAME_KEY)||"null")}catch{return null}};
 const applySaved=cache=>{
  if(!cache||cache.sig!==sig||cache.v!==ENDGAME_TEMPLATE_VERSION||!(cache.team>0))return false;
  profile.endgameTeamDps=cache.team;profile.endgameFocus=cache.focus;
  profile.endgameFocusDps=cache.focusDps;profile.endgameRows=cache.rows;
  profile.endgameFormation={cells:cache.cells,elements:cache.elements};
  return true;
 };
 if(applySaved(saved()))return true;
 if(host.simulator){
  if(endNote)endNote.textContent=QA_TEXT.endgameSearching;
  try{
   const found=await endgameFormationSearch(units,{
    simulator:host.simulator(),plan:host.formationPlan?.(),alive:()=>!disposed,storage:localStorage,
    progress:(text,i,n)=>{if(endNote&&n)endNote.textContent=QA_TEXT.endgameSearching+" "+(i?Math.round(i/n*100):0)+"%"}
   });
   const stats=found?.best?.stats||found?.base;
   const plan=found?.best||found?.start;
   if(stats?.team&&plan?.cells){
    profile.endgameTeamDps=stats.team;
    profile.endgameFocus=found.focus;
    profile.endgameFocusDps=stats.focus;
    profile.endgameRows=plan.rows;
    profile.endgameFormation={cells:plan.cells,elements:plan.elements};
    try{localStorage.setItem(QA_ENDGAME_KEY,JSON.stringify({v:ENDGAME_TEMPLATE_VERSION,sig,team:stats.team,
     focus:found.focus,focusDps:stats.focus,rows:plan.rows,cells:plan.cells,elements:plan.elements}))}catch{}
   }
  }catch(error){console.warn("QoL endgame formation",error)}
 }
 return true;
}
 function renderEnd(){
  if(!endNote)return;
  if(!settings.enabled){endNote.textContent=QA_TEXT.off;return}
  if(!profile){endNote.textContent=QA_TEXT.cultivating;return}
  const ids=Object.keys(profile.dps||{});
  const top=ids.map(id=>({id,dps:profile.dps[id]})).sort((a,b)=>b.dps-a.dps||(a.id<b.id?-1:a.id>b.id?1:0))[0];
  const carry=profile.endgameFocus&&profile.dps?.[profile.endgameFocus]?profile.endgameFocus:top?.id;
  const carryDps=carry?profile.dps[carry]:0;
  const total=profile.endgameTeamDps||profile.total;
  const share=carryDps>0?" · "+Math.round(carryDps/profile.total*100)+"%":"";
  const label=profile.endgameTeamDps?QA_TEXT.endTeam:QA_TEXT.endTotal;
  endNote.textContent=QA_TEXT.endNote+QA_TEXT.only+label+" "+compactNumber(total)+QA_TEXT.only+QA_TEXT.endTop+" "+(carry?nameOf(carry):QA_TEXT.none)+share;
 }
 function normal(){const s=state();return s.battleMode==="normal"&&!s.endingOpen&&!s.challengeSelecting}

 // ---- invitations ----
 function doInvite(){
  const s=state(),view=host.invView();
  const row=view.filter(entry=>entry.usable).sort((a,b)=>b.rare-a.rare)[0];
  if(!row)return false;
  const ids=host.invOffer(row.rare).filter(id=>s.units[id]);
  if(!ids.length)return false;
  let best=null,score=-1;
  for(const id of ids){const power=unitPower(s.units[id]);if(best===null||power>score){best=id;score=power}}
  if(!best||!host.invite(row.rare,best))return false;
  host.refreshInvites?.();
  host.refreshCollection?.();
  say(QA_TEXT.inviteDone+nameOf(best));
  return true;
 }
 // ---- favorite ----
 function doFavorite(){
  const s=state(),entries=ownedEntries();
  if(!entries.length)return false;
  const top=entries.slice().sort((a,b)=>(b.power-a.power)||(a.id<b.id?-1:a.id>b.id?1:0))[0];
  if(top.id===s.favoriteUnitId)return false;
  host.toggleFavorite(top.id);
  if(state().favoriteUnitId!==top.id)return false;
  say(QA_TEXT.favDone+nameOf(top.id));
  return true;
 }
 // ---- collection hunt ----
 function doHunt(){
  const s=state(),m=mods;
  if(!s.equipment||!s.collectionSearch||!m)return false;
  const entries=ownedEntries();
  if(!entries.length)return false;
  const missingSignature=unit=>{
   const needWeapon=m.sig.hasSignature(unit.id,"weapon"),needJewel=m.sig.hasSignature(unit.id,"jewel");
   if(!needWeapon&&!needJewel)return false;
   let weapon=false,jewel=false,q6Weapon=false,q6Jewel=false;
   for(const item of m.equip.getEquipmentItems(s.equipment,unit.id)){
    if(Number(item?.quality)===6){if(item.slot==="weapon")q6Weapon=true;else if(item.slot==="jewel")q6Jewel=true}
    if(!m.sig.isSignatureItem(item)||m.sig.originOf(item)!==unit.id)continue;
    if(item.slot==="weapon")weapon=true;else if(item.slot==="jewel")jewel=true;
   }
   // A slot already wearing Q6 no longer needs hunting: only missing signature AND missing Q6 counts.
   return (needWeapon&&!weapon&&!q6Weapon)||(needJewel&&!jewel&&!q6Jewel);
  };
  const plan=planHunts(entries.map(entry=>({id:entry.id,rare:entry.rare,power:entry.power,missingSignature:missingSignature(entry.unit),
   kinds:m.cs.availableCollectionSearches(s,entry.unit)})),m.cs.huntSlotLimit(s));
  let changed=false;
  const current=m.cs.huntSlotIds(s);
  const same=current.length===plan.slots.length&&current.every((id,index)=>id===plan.slots[index]);
  if(!same){
   m.cs.setEquipmentHunt(s,null);
   for(const id of plan.slots)m.cs.setEquipmentHunt(s,id,"");
   changed=true;
  }
  const tracked=s.collectionSearch.target;
  if(plan.target){
   if(!tracked||tracked.unitId!==plan.target.unitId||tracked.kind!==plan.target.kind){
    if(m.cs.setEquipmentHunt(s,plan.target.unitId,plan.target.kind))changed=true;
    else if(tracked){s.collectionSearch.target=null;changed=true}
   }
  }else if(tracked){s.collectionSearch.target=null;changed=true}
  if(!changed)return false;
  host.refreshEquipment();
  host.save();
  const words=plan.slots.map(id=>nameOf(id)+(plan.target&&plan.target.unitId===id?" ("+QA_TEXT.kinds[plan.target.kind]+")":"")).join(", ");
  say(QA_TEXT.huntDone+(words||QA_TEXT.none));
  return true;
 }
 // ---- room ----
 function doRoom(){
  const s=state(),room=s.room;
  if(!room||!mods)return false;
  const plan=planRoom(room,ownedEntries(),{favoriteId:s.favoriteUnitId||null,targetId:s.collectionSearch?.target?.unitId||null});
  let changed=false;
  if(!Array.isArray(room.wall))room.wall=Array(7).fill(null);
  for(let slot=0;slot<plan.wall.length;slot++)if((room.wall[slot]||null)!==plan.wall[slot]){room.wall[slot]=plan.wall[slot];changed=true}
  if(JSON.stringify(room.rack||[])!==JSON.stringify(plan.rack)){room.rack=plan.rack.slice();changed=true}
  if(JSON.stringify(room.playlist||[])!==JSON.stringify(plan.playlist)){room.playlist=plan.playlist.slice();changed=true}
  if((room.player||null)!==plan.player){room.player=plan.player;changed=true}
  if(!changed)return false;
  room.revision=(Number(room.revision)||0)+1;
  host.refreshRoom();
  host.save();
  say(QA_TEXT.roomDone);
  return true;
 }
 // ---- star ----
 function doStar(){
  const s=state(),stars=s.stars;
  if(!stars||!mods)return false;
  const unlocked=s.unlockedRares||[];
  const eligible=id=>{const unit=s.units[id];return Boolean(unit)&&unlocked.includes(unit.rare)&&mods.stars.starCount(stars,id)>0};
  const target=s.collectionSearch?.target?.unitId||null;
  let want=null;
  if(target&&eligible(target))want=target;
  else if(s.favoriteUnitId&&eligible(s.favoriteUnitId))want=s.favoriteUnitId;
  else{
   const list=ownedEntries().filter(entry=>eligible(entry.id)).sort((a,b)=>mods.stars.starCount(stars,b.id)-mods.stars.starCount(stars,a.id)||b.power-a.power);
   want=list[0]?.id||null;
  }
  if(want===(stars.selectedUnitId||null))return false;
  if(!mods.stars.selectStar(stars,want))return false;
  host.refreshStars();
  host.save();
  say(QA_TEXT.starDone+(want?nameOf(want):QA_TEXT.none));
  return true;
 }
 // ---- room visitors ----
 async function loadGuestRegistry(){
  if(guestRegistry)return guestRegistry;
  try{const module=await import("../ui/room-guests.generated.js");guestRegistry=module.ROOM_GUESTS||null}catch(error){console.warn("QoL room guests",error);guestRegistry=null}
  return guestRegistry;
 }
 function guestMissing(){
  if(!guestRegistry)return [];
  return planGuestVisits(state().room,host.owned(),guestRegistry);
 }
 function guestDialog(){return document.getElementById?.("room")||null}
 async function waitForGuest(dialog,visit){
  const seen=()=>Boolean(state().room?.guests?.[visit.unitId]?.[visit.place]);
  if(seen())return true;
  for(let waited=0;waited<3000;waited+=40){
   if(disposed||!settings.guests||!dialog.open)return false;
   await delay(40);
   if(seen())return true;
  }
  return false;
 }
 // Shows every missing guest picture through the room's own "room-next-guest" hook, one at a time.
 // The room stays open for the whole pass; the game records each guest when its picture loads.
 async function runGuestFarm(){
  if(busy||disposed||!settings.guests)return false;
  if(!guestRegistry&&!(await loadGuestRegistry()))return false;
  if(!host.roomOpen||!host.roomIsOpen||!host.roomClose)return false;
  const missing=guestMissing();
  if(!missing.length){if(!guestDoneSaid){guestDoneSaid=true;say(QA_TEXT.guestsDone)}return false}
  guestDoneSaid=false;
  busy=true;
  let opened=false,previousPace=null,recorded=0;
  try{
   const weOpened=!host.roomIsOpen();
   if(weOpened){host.roomOpen();opened=true;for(let i=0;i<20&&!host.roomIsOpen();i++)await delay(50)}
   if(!host.roomIsOpen())return false;
   const dialog=guestDialog();
   if(!dialog?.open)return false;
   // The game's own fast pace (4 s per guest, no fade): a safe fallback if a forced picture fails.
   try{previousPace=Boolean(host.roomGuestPaceFast?.());host.roomGuestPace?.(true)}catch{}
   const total=missing.length;
   for(const visit of missing){
    if(disposed||!settings.guests||!dialog.open||!host.roomIsOpen())break;
    dialog.dispatchEvent(new CustomEvent("room-next-guest",{detail:{card:visit.card,place:visit.place}}));
    if(await waitForGuest(dialog,visit))recorded++;
    await delay(30);
   }
   // Report against the album, including anything else the game showed meanwhile.
   const left=guestMissing().length;
   const nowRecorded=Math.max(0,total-left);
   if(recorded||nowRecorded)say(QA_TEXT.guestsProgress.replace("{done}",String(nowRecorded)).replace("{total}",String(total)).replace("{left}",String(left)));
  }catch(error){console.warn("QoL room guests",error)}
  finally{
   try{if(previousPace!==null&&previousPace!==Boolean(host.roomGuestPaceFast?.()))host.roomGuestPace?.(previousPace)}catch{}
   if(opened){try{host.roomClose?.()}catch{}}
   busy=false;
  }
  if(!recorded)guestCooldown=Date.now()+60000;
  return recorded>0;
 }
 // ---- gear recommendation ----
 const placeOf=unit=>{
  const situation=who=>({base:host.baseStats(who),favorite:host.favoriteOf(who),row:host.rowBonusOf(who),support:host.support(who.id),supportRate:host.supportRate(who.id)||0,elements:host.elementsAround(who)});
  return {...situation(unit),allyAt:position=>{const ally=host.unitAt(position);return ally?{unit:ally,...situation(ally)}:null}};
 };
 async function drainSteps(steps){
  for(;;){
   if(disposed)return {done:true,cancelled:true};
   const until=performance.now()+12;
   let step=steps.next();
   while(!step.done&&performance.now()<until)step=steps.next();
   if(step.done)return {done:true,value:step.value};
   await new Promise(resolve=>setTimeout(resolve,0));
  }
 }
 async function doGear(){
  if(busy)return false;
  busy=true;
  try{
   const m=await systems();
   if(disposed||!settings.gear)return false;
   const s=state();
   const units=host.owned().map(unit=>({...unit}));
   const walk=await drainSteps(m.advisor.planBestGearSteps(s.equipment,units,placeOf));
   if(walk.cancelled||!walk.value||!walk.value.length)return false;
   const changed=new Set();
   for(const row of walk.value){
    if((s.equipment.byUnit[row.unitId]?.equipped?.[row.slot]||null)!==row.from)continue;
    const unit=s.units[row.unitId];
    if(!unit)continue;
    const from=m.equip.findEquipmentItem(s.equipment,row.unitId,row.from),to=m.equip.findEquipmentItem(s.equipment,row.unitId,row.to);
    if(m.sig.isSignatureItem(from)&&!m.sig.isSignatureItem(to))continue;
    if(m.equip.equipEquipment(s.equipment,unit,row.slot,row.to))changed.add(row.unitId);
   }
   if(!changed.size)return false;
   host.applyEquip([...changed]);
   host.refreshEquipment();
   host.save();
   say(QA_TEXT.gearDone+changed.size);
   return true;
  }catch(error){console.warn("QoL auto gear",error);return false}
  finally{busy=false}
 }
 // ---- salvage ----
 function doSalvage(){
  const m=mods,s=state();
  if(!m||!s.equipment)return false;
  const qualities=[];
  for(let quality=1;quality<=settings.salvageQ;quality++)qualities.push(quality);
  const plan=m.equip.bulkSalvageCandidates(s.equipment,Object.keys(s.equipment.byUnit||{}),qualities,{includeUnread:Boolean(settings.salvageUnread)});
  if(!plan.length)return false;
  const result=m.equip.bulkSalvageEquipment(s.equipment,plan);
  if(!result.count)return false;
  for(const [ownerId,mana] of Object.entries(result.byOwner||{}))host.addMana(ownerId,mana);
  host.afterEquipmentChange();
  host.refreshEquipment();
  host.save();
  say(QA_TEXT.salvageDone+result.count+QA_TEXT.salvageMana+Math.round(result.mana||0).toLocaleString("en"));
  return true;
 }
 // ---- elixirs ----
 function inventoryNow(){
  const inventory={};let total=0;
  for(const id of QA_ELIXIRS){const count=Math.max(0,Math.floor(Number(state().itemInventory?.[id])||0));inventory[id]=count;total+=count}
  return {inventory,total};
 }
function inventorySignature(){const {inventory}=inventoryNow();return QA_ELIXIRS.map(id=>inventory[id]).join("|")}
async function computeElixirPlan(ctrl,onStep){
  const m=await systems();
  const {inventory,total}=inventoryNow();
  if(!total)return null;
  onStep?.(QA_TEXT.templateWorking);
  const live=state();
  const units=Object.values(live.units||{});
  await prepareTemplates(units,{onProgress:(done,count)=>onStep?.(QA_TEXT.templateWorking+" "+done+" / "+count),cancelled:()=>ctrl.cancelled(),storage:localStorage});
  if(ctrl.cancelled())return null;
  onStep?.(QA_TEXT.elixirWorking);
  // Intrinsic endgame state: no collection, elixir, favorite or lineup bonus. Each character is
  // scored on its own support-free power, so an elixir goes where it raises endgame power most.
  const evalState=cultivationState({state:host.snapshotState()},{storage:localStorage}).state;
  const ids=Object.keys(evalState.units);
  const alloc={};
  const amountOf=(id,type)=>(alloc[id]&&alloc[id][type])||0;
  const liveUses=id=>live.units?.[id]?.permanentItemUses||{};
  const usesOf=id=>{
   const lives=liveUses(id),extra=alloc[id];
   if(!extra)return lives;
   const out={...lives};
   for(const [type,value] of Object.entries(extra))out[type]=(Number(lives[type])||0)+value;
   return out;
  };
  const powerOf=id=>endgamePowerWithUses(evalState.units[id],usesOf(id),{storage:localStorage});
  const powerNow={};
  for(const id of ids)powerNow[id]=powerOf(id);
  const remaining={...inventory};
  for(const type of QA_ELIXIRS){
   if(remaining[type]<=0)continue;
   for(let round=0;round<64&&remaining[type]>0;round++){
    let best=null;
    for(const id of ids){
     const unit=evalState.units[id];
     const room=m.challenge.permanentItemRoom(live.units?.[id]||unit,type)-amountOf(id,type);
     if(room<=0)continue;
     const before=powerNow[id]||0;
     if(!(before>0))continue;
     const amount=Math.min(remaining[type],room);
     const previous=amountOf(id,type);
     (alloc[id]||={})[type]=previous+amount;
     const after=powerOf(id);
     if(previous)alloc[id][type]=previous;else delete alloc[id][type];
     if(ctrl.cancelled())return null;
     const gain=after-before;
     if(gain>0&&(!best||gain>best.gain+1e-12))best={id,amount,gain};
    }
    if(!best)break;
    (alloc[best.id]||={})[type]=amountOf(best.id,type)+best.amount;
    remaining[type]-=best.amount;
    powerNow[best.id]=powerOf(best.id);
    onStep?.(QA_TEXT.elixirWorking+" · "+QA_TEXT.items[type]);
   }
  }
  for(const id of Object.keys(alloc))if(!Object.keys(alloc[id]).length)delete alloc[id];
  return {inventory,alloc};
 }
 function planLines(plan){
  const lines=[];
  if(!plan)return lines;
  for(const [id,byType] of Object.entries(plan.alloc||{})){
   const parts=[];
   for(const type of QA_ELIXIRS)if(byType[type]>0)parts.push(QA_TEXT.items[type]+" +"+byType[type].toLocaleString("en"));
   if(parts.length)lines.push(nameOf(id)+" · "+parts.join(" · "));
  }
  return lines;
 }
 function renderPlan(){
  if(!planBox||!planList)return;
  const lines=planLines(pending);
  planBox.hidden=!lines.length;
  if(!lines.length)return;
  planList.replaceChildren(...lines.map(line=>{const li=document.createElement("li");li.textContent=line;return li}));
 }
 function applyPlan(plan){
  const list=[];
  for(const [id,byType] of Object.entries(plan.alloc||{}))for(const type of QA_ELIXIRS)if(byType[type]>0)list.push([id,type,byType[type]]);
  if(!list.length)return 0;
  const applied=host.applyElixirs(list)||0;
  if(applied){if(profile)profile.fresh=false;say(QA_TEXT.elixirDone+applied.toLocaleString("en"))}
  return applied;
 }
 async function runElixirManual(){
  if(busy)return;
  if(!mods&&!(await systems()))return;
  if(disposed||busy)return;
  busy=true;
  token={cancelled:false};
  try{
   pending=null;renderPlan();
   say(QA_TEXT.elixirWorking);
   const plan=await computeElixirPlan({cancelled:()=>token.cancelled||disposed},text=>say(text));
   if(disposed)return;
   if(plan&&planLines(plan).length){pending=plan;renderPlan();say(QA_TEXT.planHead)}
   else say(QA_TEXT.elixirNothing);
  }catch(error){console.warn("QoL auto elixir",error)}
  finally{busy=false}
 }
 async function runElixirAuto(){
  if(busy)return false;
  const {total}=inventoryNow();
  if(!total)return false;
  const signature=inventorySignature(),now=Date.now();
  if(signature===lastElixirSig&&now-lastElixirAt<600000)return false;
  lastElixirSig=signature;lastElixirAt=now;
  busy=true;token={cancelled:false};
  try{
   const plan=await computeElixirPlan({cancelled:()=>token.cancelled||disposed||!settings.elixir},text=>say(text));
   if(plan&&planLines(plan).length&&settings.elixir&&!disposed)applyPlan(plan);
   return true;
  }catch(error){console.warn("QoL auto elixir",error);return false}
  finally{busy=false}
 }

 // ---- loop ----
 async function tick(){
  if(disposed||!panel)return;
  if(statusEl)statusEl.textContent=statusText||(settings.enabled?QA_TEXT.ready:QA_TEXT.off);
  renderEnd();
  if(!settings.enabled||busy)return;
  if(host.blocked()||!normal())return;
  const now=Date.now();
  try{
   if(!mods)await systems();
   if(disposed||busy)return;
   // Endgame profile: refresh when the live inputs changed, then allocate resources by it.
   const sig=profileSignature();
   if(profile)profile.fresh=profile.sig===sig;
   if(!profile?.fresh&&now>=profileRetryAt){
    busy=true;
    try{await ensureCultivation();profileRetryAt=0}
    catch(error){console.warn("QoL endgame",error);profileRetryAt=now+30000}
    finally{busy=false}
    if(disposed)return;
    if(profile){profile.fresh=profile.sig===profileSignature()}
    renderEnd();
   }
   if(busy)return;
   if(settings.elixir&&now>=next.well){
    next.well=now+60000;
    const taken=host.takeWell();
    if(taken){const amount=Object.values(taken).reduce((sum,value)=>sum+value,0);if(amount>0)say(QA_TEXT.elixirTook+amount.toLocaleString("en"))}
   }
   if(settings.invite&&now>=next.invite){next.invite=now+1200;doInvite()}
   if(settings.favorite&&now>=next.favorite){next.favorite=now+5000;doFavorite()}
   if(settings.hunt&&now>=next.hunt){next.hunt=now+2000;doHunt()}
   if(settings.room&&now>=next.room){next.room=now+3000;doRoom()}
   if(settings.star&&now>=next.star){next.star=now+3000;doStar()}
   if(busy)return;
   if(settings.guests&&now>=next.guests&&now>=guestCooldown){
    next.guests=now+2000;
    await runGuestFarm();
   }
   if(busy)return;
   if(settings.salvage&&now>=next.salvage){next.salvage=now+30000;doSalvage()}
   if(settings.elixir&&now>=next.elixir){
    next.elixir=now+500;
    const {total}=inventoryNow();
    if(total>0){const signature=inventorySignature();if(signature!==lastElixirSig||now-lastElixirAt>=600000)await runElixirAuto()}
   }
   if(busy)return;
   if(settings.gear&&now>=next.gear){next.gear=now+60000;await doGear()}
  }catch(error){console.warn("QoL auto",error)}
 }

 // ---- panel ----
 function make(tag,className,text){const node=document.createElement(tag);if(className)node.className=className;if(text!==undefined)node.textContent=text;return node}
 function build(){
  const header=document.getElementById("archive-header");
  if(!header)return false;
  if(document.getElementById("qa-open"))return true;
  const style=document.createElement("style");style.id="qa-style";
  style.textContent=".qa-open{display:inline-flex;align-items:center;gap:6px;white-space:nowrap}"+
   "#qa-panel{position:fixed;inset:auto;margin:0;width:min(410px,96vw);max-height:min(80vh,660px);overflow:auto;padding:12px;color:#f6f7ff;background:#141a2ff5;border:1px solid #7289a4;border-radius:8px;box-shadow:0 12px 34px #000a;font:600 13px/1.35 var(--ui-font,sans-serif);z-index:60;box-sizing:border-box}"+
   "#qa-panel[hidden]{display:none}"+
   "#qa-panel h3{margin:0;font-size:15px;color:#ffdf92}"+
   ".qa-head{display:flex;align-items:center;gap:8px;margin:0 0 8px}"+
   ".qa-head h3{flex:1;min-width:0}"+
   ".qa-close{flex:none;background:#1c2740;color:#f6f7ff;border:1px solid #7289a4;border-radius:4px;font:inherit;font-size:12px;padding:2px 8px;cursor:pointer}"+
   ".qa-end{margin:0 0 6px;padding:6px 8px;border-radius:6px;background:#0f1629aa;border:1px solid #ffdf9244;font-size:12px;color:#ffdf92;font-weight:600;line-height:1.35}"+
   ".qa-row{display:flex;align-items:center;gap:10px;padding:7px 0;border-top:1px solid #ffffff1a}"+
   ".qa-row.qa-first{border-top:0}"+
   ".qa-label{flex:1;min-width:0;display:grid;gap:1px}"+
   ".qa-label small{font-size:11px;font-weight:500;color:#aebbd4;line-height:1.3}"+
   ".qa-switch{flex:none;box-sizing:border-box;width:34px;height:18px;border:1px solid #738398;border-radius:10px;background:#0f1629;padding:2px;display:flex;align-items:center;cursor:pointer}"+
   ".qa-switch::after{content:\"\";width:12px;height:12px;border-radius:50%;background:#a9bbd7}"+
   ".qa-switch[aria-checked=true]{border-color:#7ee1cc;background:#173943}"+
   ".qa-switch[aria-checked=true]::after{margin-left:auto;background:#88efd3}"+
   ".qa-extra{display:flex;gap:6px;align-items:center;padding:0 0 7px 44px;flex-wrap:wrap}"+
   ".qa-extra[hidden]{display:none}"+
   ".qa-extra select,.qa-btn{background:#1c2740;color:#f6f7ff;border:1px solid #7289a4;border-radius:4px;font:inherit;font-size:12px;padding:3px 7px;cursor:pointer}"+
   ".qa-extra select:focus-visible,.qa-btn:focus-visible,.qa-switch:focus-visible,#qa-open:focus-visible{outline:2px solid #ffe3a2;outline-offset:1px}"+
   ".qa-btn.qa-primary{background:linear-gradient(110deg,#ffe4aa,#ffcfc7 44%,#d0caff);color:#241d49;border-color:#fff1cd;font-weight:800}"+
   ".qa-status{margin-top:8px;padding-top:8px;border-top:1px solid #ffffff1a;font-size:12px;color:#c7d7f0;min-height:18px;word-break:break-word}"+
   ".qa-plan{margin-top:8px;padding:8px;border:1px solid #ffdf9266;border-radius:6px;background:#0f1629aa}"+
   ".qa-plan[hidden]{display:none}"+
   ".qa-plan ul{margin:4px 0 8px;padding-left:18px;font-size:12px}"+
   ".qa-plan .qa-extra{padding-left:0}"+
   ".qa-check{display:inline-flex;align-items:center;gap:4px;font-size:12px;cursor:pointer}"+
   ".qa-note{font-size:11px;color:#ffdf92;font-weight:500}";
  document.head.append(style);
  button=make("button","collection-header-button qa-open",QA_TEXT.open);
  button.id="qa-open";button.type="button";button.title=QA_TEXT.panel;
  button.setAttribute("popovertarget","qa-panel");
  const nav=header.querySelector("nav.archive-commands")||header;
  nav.append(button);
  panel=make("div","");panel.id="qa-panel";panel.popover="auto";panel.setAttribute("role","dialog");panel.setAttribute("aria-label",QA_TEXT.panel);
  // Native popovertarget toggles the panel (a click handler would reopen it after light dismiss).
  panel.addEventListener("beforetoggle",event=>{
   if(event.newState!=="open")return;
   const rect=button.getBoundingClientRect();
   panel.style.left=Math.max(6,Math.min(innerWidth-420,rect.left))+"px";
   panel.style.top=Math.min(innerHeight-140,rect.bottom+6)+"px";
  });
  const head=make("div","qa-head");
  head.append(make("h3","",QA_TEXT.panel));
  const closeButton=make("button","qa-close",QA_TEXT.close);closeButton.type="button";
  closeButton.setAttribute("aria-label",QA_TEXT.close);
  closeButton.onclick=()=>{try{panel.hidePopover?.()}catch{}};
  head.append(closeButton);
  panel.append(head);
  endNote=make("div","qa-end",QA_TEXT.cultivating);
  panel.append(endNote);
  const addRow=(key,label,hint,toggleKey)=>{
   const row=make("div","qa-row");
   const control=make("button","qa-switch");control.type="button";control.setAttribute("role","switch");
   const text=make("span","qa-label");text.append(make("strong","",label),make("small","",hint));
   row.append(control,text);
   panel.append(row);
   const extra=make("div","qa-extra");extra.hidden=true;panel.append(extra);
   const field=toggleKey||key;
   const paint=()=>{control.setAttribute("aria-checked",String(Boolean(settings[field])));control.setAttribute("aria-label",label)};
   control.onclick=()=>{settings[field]=!settings[field];saveQolSettings(settings);paint();if(field==="gear"&&!settings.gear)next.gear=Date.now()+60000;if(field==="elixir"&&settings.elixir){lastElixirSig="";lastElixirAt=0}if(field==="guests"&&settings.guests){guestCooldown=0;next.guests=0}};
   paint();
   return {row,extra,control};
  };
  addRow("enabled",QA_TEXT.master,QA_TEXT.masterHint,"enabled").row.classList.add("qa-first");
  addRow("invite",QA_TEXT.invite,QA_TEXT.inviteHint);
  addRow("favorite",QA_TEXT.favorite,QA_TEXT.favoriteHint);
  addRow("hunt",QA_TEXT.hunt,QA_TEXT.huntHint);
  addRow("room",QA_TEXT.room,QA_TEXT.roomHint);
  addRow("star",QA_TEXT.star,QA_TEXT.starHint);
  addRow("guests",QA_TEXT.guests,QA_TEXT.guestsHint);
  addRow("gear",QA_TEXT.gear,QA_TEXT.gearHint);
  addRow("salvage",QA_TEXT.salvage,QA_TEXT.salvageHint).extra.hidden=false;
  const salvageExtra=panel.children[panel.children.length-1];
  salvageExtra.append(make("span","",QA_TEXT.quality));
  const quality=document.createElement("select");quality.setAttribute("aria-label",QA_TEXT.quality);
  for(let q=1;q<=6;q++){const option=document.createElement("option");option.value=String(q);option.textContent="Q"+q;quality.append(option)}
  quality.value=String(settings.salvageQ);
  quality.onchange=()=>{settings.salvageQ=Number(quality.value)||3;saveQolSettings(settings)};
  salvageExtra.append(quality);
  const unreadLabel=make("label","qa-check");
  const unread=document.createElement("input");unread.type="checkbox";unread.checked=Boolean(settings.salvageUnread);
  unread.onchange=()=>{settings.salvageUnread=unread.checked;saveQolSettings(settings)};
  unreadLabel.append(unread,make("span","",QA_TEXT.unread));
  salvageExtra.append(unreadLabel);
  addRow("elixir",QA_TEXT.elixir,QA_TEXT.elixirHint).extra.hidden=false;
  const elixirExtra=panel.children[panel.children.length-1];
  const runButton=make("button","qa-btn qa-primary",QA_TEXT.elixirRun);runButton.type="button";
  runButton.onclick=()=>{void runElixirManual()};
  elixirExtra.append(runButton);
  planBox=make("div","qa-plan");planBox.hidden=true;
  planNote=make("div","qa-note",QA_TEXT.planHead);
  planList=make("ul","");
  const planActions=make("div","qa-extra");
  const applyButton=make("button","qa-btn qa-primary",QA_TEXT.elixirApply);applyButton.type="button";
  const cancelButton=make("button","qa-btn",QA_TEXT.elixirCancel);cancelButton.type="button";
  applyButton.onclick=()=>{if(!pending||busy)return;const plan=pending;pending=null;renderPlan();applyPlan(plan)};
  cancelButton.onclick=()=>{pending=null;renderPlan();say(QA_TEXT.ready)};
  planActions.append(applyButton,cancelButton);
  planBox.append(planNote,planList,planActions);
  panel.append(planBox);
  statusEl=make("div","qa-status",QA_TEXT.ready);
  panel.append(statusEl);
  document.body.append(panel);
  renderPlan();
  renderEnd();
  return true;
 }
 let attempts=0;
 function start(){
  if(disposed)return;
  if(!build()){if(attempts++<60)setTimeout(start,200);return}
  timer=setInterval(()=>{void tick()},500);
  void tick();
 }
 window.addEventListener("pagehide",()=>{disposed=true;if(timer)clearInterval(timer);if(token)token.cancelled=true;panel?.remove();button?.remove()},{once:true});
 start();
 return {settings,get busy(){return busy},get tick(){return tick},get profile(){return profile},get endNote(){return endNote},get status(){return statusText},stop(){disposed=true;if(timer)clearInterval(timer);if(token)token.cancelled=true}};
}
