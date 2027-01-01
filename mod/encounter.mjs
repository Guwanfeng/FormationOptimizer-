import {createFaceThumbs} from "./face-thumbs.js";
import {isInputLocked} from "../core/input-lock.js";
const interval=300;

// The same synchronous action as Skip. A match is checked both before and
// immediately after the action, never on a second click or an image comparison.
export function createSearch(host,paint,schedule=setTimeout,clear=clearTimeout){
 let target="",repeat=false,reel=false,reelOnly=false,timer=null,skips=0,phase="idle";
 const render=()=>paint({target,phase,skips,repeat,reel});
 function stop(reason="idle"){
   if(timer!==null)clear(timer);
   timer=null;target="";reel=false;phase=reason;render();
 }
 function tick(){
   timer=null;
   if(!target)return;
   try{
     const s=host.state(),shown=reel?host.reel():"miss";
     if(s.battleMode==="guest"&&(repeat||reel)){
       // The Demon Gate. Wait for it and continue afterwards.
       phase="gate";
     }else if(s.battleMode!=="normal"||s.challengeSelecting||s.endingOpen||host.special()){
       // Reel stays on during challenges and other special battles and continues afterwards.
       if(!reel)return stop("special");
       phase="paused";
     }else if(s.battlePhase==="result"){
       phase=s.isResultPaused?"paused":"results";
     }else if(s.battlePhase!=="battle"||!s.currentEnemy||host.blocked()||host.button.disabled||s.battleHold>0){
       phase="paused";
     }else if(!reel&&target.has(s.currentEnemy.id)){
       if(!repeat)return stop("found");
       phase="fighting";
     }else if(reel&&shown!=="miss"&&(!target.size||target.has(s.currentEnemy.id))){
       // Only what the screen shows: the first two symbols, never the hidden result.
       // With chosen opponents, both the opponent and the reel have to match.
       // The same goes for FEVER: only a battle that is played out uses up a round.
       phase={match:"reel",spinning:"searching"}[shown]||"paused";
     }else if(host.gate?.()){
       // The gate only opens after a battle that is played out, so this one is not skipped.
       phase="gate";
     }else{
       if(target.size&&!host.pool().some(u=>target.has(u.id)))return stop("unavailable");
       const previous=s.currentEnemy;
       host.skip();
       const after=host.state();
       if(after.battleMode==="guest"&&(repeat||reel)){phase="gate"}
       else if(after.battleMode!=="normal"||host.special()){if(!reel)return stop("special")}
       else if(!after.currentEnemy||previous===after.currentEnemy)return stop("stalled");
       skips++;
       if(!reel&&target.has(after.currentEnemy.id)){
         if(!repeat)return stop("found");
         phase="fighting";
       }else phase="searching";
     }
     render();
     if(target)timer=schedule(tick,interval);
   }catch(error){console.error("Encounter search",error);stop("stalled")}
 }
 return {
   get active(){return !!target},
   get reel(){return reel},
   start(id,auto,withReel=false){
     if(!id||target)return;
     const ids=new Set(Array.isArray(id)?id:[id]);
     if(!ids.size&&!withReel||ids.size>3||[...ids].some(x=>!x))return;
     repeat=!!auto;reel=reelOnly=!!withReel;skips=0;target=ids;tick();
   },
   setReel(value){
     reel=!!value;
     if(!reel&&target&&reelOnly)stop("idle");
     else render();
   },
   setRepeat(value){
     repeat=!!value;
     if(!repeat&&!reel&&target&&(["fighting","results"].includes(phase)||target.has(host.state().currentEnemy?.id)))stop("idle");
     else render();
   },
   stop
 };
}

// Start the remembered Search automatically once the main screen is idle after entering
// the game. It is the same start as pressing Search by hand (chosen targets, Repeat, Reel).
export function autoSearchStart({active,started,blocked,state,special,reelOn,targets,pool,repeat}){
 if(active||started||blocked||!state||state.battleMode!=="normal"||state.challengeSelecting||state.endingOpen||special)return null;
 if(!targets.length&&!reelOn)return null;
 if(targets.length&&!pool.some(unit=>targets.includes(unit.id)))return null;
 return {targets,repeat:Boolean(repeat),reel:targets.length?Boolean(reelOn):true};
}

export function mountEncounterSearch(host){
 const anchor=host.button.closest(".help-anchor")||host.button;
 if(!anchor.parentElement||document.getElementById("sa-encounter"))return;
 const sheet=document.createElement("link");
 sheet.rel="stylesheet";sheet.href=new URL("encounter.css",import.meta.url).href;document.head.append(sheet);
 function add(parent,tag,cls,text=""){
   const n=document.createElement(tag);n.className=cls;n.textContent=text;
   if(tag==="button")n.type="button";
   parent.append(n);return n;
 }
 const bar=document.createElement("div");bar.id="sa-encounter";
 anchor.before(bar);
 const choose=add(bar,"button","es-select");
 choose.setAttribute("aria-haspopup","dialog");
 const run=add(bar,"button","es-run","搜索");
 const repeat=add(bar,"button","es-repeat");
 repeat.setAttribute("role","switch");repeat.setAttribute("aria-checked","false");
 add(repeat,"span","es-switch");add(repeat,"span","es-caption","连续搜索");
 repeat.setAttribute("aria-label","每场战斗后重复搜索");
 repeat.title="每次匹配后让该场战斗打完，然后继续搜索，直到点击停止。";
 const reel=add(bar,"button","es-repeat es-reel");
 reel.setAttribute("role","switch");
 add(reel,"span","es-switch");add(reel,"span","es-caption","幸运转轮");
 reel.setAttribute("aria-label","寻找幸运转轮匹配");
 reel.title="开启后，点击「搜索」会直接跳过前两个符号没有成对的战斗（默认开启，会记住选择）。若已选择对手，则只打同时满足对手与幸运转轮匹配的战斗。FEVER 期间同样有效：跳过不消耗回合，但 FEVER 会持续更久。";
 const popup=add(document.body,"div","es-menu");
 popup.popover="auto";popup.setAttribute("role","dialog");
 popup.setAttribute("aria-label","选择对手");
 const head=add(popup,"div","es-head");
 const count=add(head,"strong","");count.setAttribute("aria-live","polite");
 const reset=add(head,"button","","清空");
 const done=add(head,"button","es-done","完成");
 const picks=add(popup,"div","es-picks");
 const filter=add(popup,"input","es-filter");
 filter.type="search";filter.placeholder="搜索角色";filter.setAttribute("aria-label","搜索角色");
 const list=add(popup,"div","es-list");
 add(popup,"div","es-tip","仅显示可遇到的对手 · 跳过的战斗没有奖励");
 const faces=createFaceThumbs({cardOf:id=>({url:host.unit(id)?.fileUrl||""})});
 const saved=localStorage.getItem("saEncounterTargets")??localStorage.getItem("saEncounterTarget")??"";
 const selected=new Set(saved.split(",").filter(id=>id&&host.unit(id)).slice(0,3));
 let auto=false,reelOn=true,items=[],last="";
 try{reelOn=localStorage.getItem("saReel")!=="0"}catch{}
 const saveReel=on=>{try{localStorage.setItem("saReel",on?"1":"0")}catch{}};
 const names={idle:"目标",searching:"搜索中",found:"已找到",fighting:"战斗中",reel:"幸运转轮匹配",results:"结算中",paused:"等待中",gate:"恶魔之门",special:"已停止",unavailable:"不可用",stalled:"已停止"};
 const label=(el,u,detail)=>{
   const pic=add(el,"span","es-face",u?"":"✦");
   if(u)faces.dress(pic,u.id);
   const desc=add(el,"span","es-copy");
   add(desc,"small","",detail);add(desc,"strong","",u?.name||"角色");
 };
 function paint({target="",phase="idle",skips=0,reel:reelActive=false}={}){
   const useReel=target?reelActive:reelOn;
   const ids=[...selected], enemy=host.state().currentEnemy?.id;
   const match=["found","fighting","reel"].includes(phase)&&selected.has(enemy);
   const u=host.unit(match?enemy:ids[0]);
   const key=[phase,skips,ids.join(","),u?.name,auto,useReel].join("|");
   if(last===key)return;last=key;
   bar.dataset.phase=phase;
   choose.disabled=!!target;choose.replaceChildren();
   const text=ids.map(id=>host.unit(id)?.name||id).join(", ");
   const reelOnly=useReel&&!ids.length;
   choose.title=text||"最多选择 3 个角色";
   label(choose,u,(phase==="idle"?"已选 "+ids.length+" / 3":names[phase])+(skips?" · 已跳过 "+skips:""));
   if(reelOnly)choose.querySelector("strong").textContent="幸运转轮";
   if(ids.length>1&&!match)choose.querySelector("strong").textContent=u.name+" +"+(ids.length-1);
   add(choose,"span","es-arrow","▾");
   run.textContent=target?"停止":"搜索";
   run.title=target?"停止搜索（Esc）":"跳过普通战斗，直到所选对手出现。";
   run.setAttribute("aria-label",run.textContent+" · "+(text||(reelOnly?"幸运转轮":"选择角色")));
   repeat.setAttribute("aria-checked",String(auto));
   reel.setAttribute("aria-checked",String(useReel));
 }
 const control=createSearch({...host,blocked:()=>isInputLocked()||host.blocked()},paint);
 let autoStarted=false;
 function autoStartTick(){
  if(autoStarted||control.active)return;
  const start=autoSearchStart({active:control.active,started:autoStarted,blocked:isInputLocked()||host.blocked(),state:host.state(),special:host.special?.(),reelOn,targets:[...selected],pool:host.pool(),repeat:auto});
  if(!start)return;
  autoStarted=true;control.start(start.targets,start.repeat,start.reel);
 }
 const autoTimer=setInterval(autoStartTick,250);
 function update(){
   localStorage.setItem("saEncounterTargets",[...selected].join(","));
   paint();fill();
 }
 function toggle(id){
   if(selected.has(id))selected.delete(id);
   else if(selected.size<3)selected.add(id);
   update();
 }
 reset.onclick=()=>{selected.clear();update();filter.focus()};
 done.onclick=()=>{popup.hidePopover();run.focus()};
 function fill(){
   count.textContent="目标 "+selected.size+" / 3";
   reset.disabled=!selected.size;
   picks.replaceChildren();
   for(const id of selected){
     const u=host.unit(id);
     const chip=add(picks,"button","es-chip",(u?.name||id)+" ×");
     chip.title="移除 "+(u?.name||id);
     chip.onclick=()=>toggle(id);
   }
   const scroll=list.scrollTop;
   list.replaceChildren();
   const q=filter.value.trim().toLocaleLowerCase();
   for(const u of items){
     if(q&&!host.searchText(u).includes(q)&&!String(u.id).toLowerCase().includes(q))continue;
     const item=add(list,"button","es-item");
     item.setAttribute("aria-pressed",String(selected.has(u.id)));
     label(item,u,["","C","UC","R","SR","LR"][u.rare]+" · "+(u.constellation>0?"Lv "+u.constellation:"未加入"));
     item.disabled=selected.size>=3&&!selected.has(u.id);
     item.onclick=()=>{toggle(u.id);filter.focus({preventScroll:true})};
   }
   list.scrollTop=scroll;
   if(!list.children.length)add(list,"p","","没有可用的匹配");
 }
 function open(){
   if(control.active)return;
   if(popup.matches(":popover-open")){popup.hidePopover();return}
   items=host.pool().map(u=>host.unit(u.id)||u).sort((a,b)=>a.name.localeCompare(b.name));
   const rect=choose.getBoundingClientRect();
   popup.style.left=Math.max(6,Math.min(innerWidth-348,rect.left))+"px";
   popup.style.top=(rect.bottom+6)+"px";popup.style.maxHeight=Math.max(120,innerHeight-rect.bottom-16)+"px";
   filter.value="";fill();popup.showPopover();filter.focus();
   list.querySelector('[aria-pressed="true"]')?.scrollIntoView({block:"nearest"});
 }
 choose.onclick=open;
 filter.oninput=fill;
 popup.ontoggle=()=>choose.setAttribute("aria-expanded",String(popup.matches(":popover-open")));
 popup.onkeydown=e=>{
   e.stopPropagation();
   if(e.key==="Escape"){e.preventDefault();popup.hidePopover();choose.focus()}
   if(e.key==="Enter"&&e.target===filter){e.preventDefault();list.querySelector("button:not(:disabled)")?.click()}
   if(e.key==="ArrowUp"||e.key==="ArrowDown"){
     e.preventDefault();const rows=[filter,...list.querySelectorAll("button:not(:disabled)")];
     rows[(rows.indexOf(e.target)+(e.key==="ArrowUp"?-1:1)+rows.length)%rows.length].focus();
   }
 };
 run.onclick=()=>{
   if(control.active){control.stop();return}
   if(!selected.size){if(reelOn)control.start([],auto,true);else open();return}
   if(!host.pool().some(u=>selected.has(u.id))){open();return}
   control.start([...selected],auto,reelOn);
 };
 repeat.onclick=()=>{auto=!auto;control.setRepeat(auto)};
 reel.onclick=()=>{
   // The switch only changes the Reel mode (remembered for the next Search); it never starts a search by itself.
   const next=control.active?!control.reel:!reelOn;
   reelOn=next;saveReel(next);
   if(control.active)control.setReel(next);
   paint();
 };
 host.button.addEventListener("click",()=>{if(control.active&&!control.reel)control.stop()},true);
 window.addEventListener("keydown",event=>{
   if(event.key==="Escape"&&control.active&&!control.reel)control.stop();
 });
 window.addEventListener("pagehide",()=>control.stop(),{once:true});
 window.addEventListener("pagehide",()=>clearInterval(autoTimer),{once:true});

 paint();
 mountAutoFever(host.state);
}

// Auto FEVER: presses the game's own FEVER gauge once it is ready.
export function mountAutoFever(state){
 const key="saAutoFever";
 let enabled=localStorage.getItem(key)!=="0";
 let button=null,gauge=null;
 function visible(node){return Boolean(node&&!node.hidden&&node.getClientRects().length)}
 function make(layer){
   button=document.createElement("button");
   button.id="sa-fever-auto";button.type="button";button.className="sa-fever-auto";
   button.setAttribute("role","switch");
   const sw=document.createElement("span");sw.className="sa-fever-switch";sw.setAttribute("aria-hidden","true");
   const caption=document.createElement("span");caption.textContent="自动 FEVER";
   button.append(sw,caption);
   button.title="开启后，FEVER 计量条一充满就自动按下发动 FEVER。";
   button.addEventListener("click",event=>{
     event.preventDefault();event.stopPropagation();
     enabled=!enabled;localStorage.setItem(key,enabled?"1":"0");
     paint();
   });
   layer.append(button);
 }
 function paint(){
   if(!button)return;
   button.setAttribute("aria-checked",String(enabled));
   button.setAttribute("aria-label","自动发动 FEVER");
   const show=visible(gauge);
   button.hidden=!show;
   if(!show)return;
   button.style.left=gauge.offsetLeft+"px";
   button.style.top=Math.max(0,gauge.offsetTop-30)+"px";
 }
 function tick(){
   try{
     const found=document.querySelector(".fever-layer .fever-gauge");
     if(!found){
       if(button){button.remove();button=null;gauge=null}
       return;
     }
     if(found!==gauge||!button?.isConnected){
       gauge=found;
       const layer=gauge.parentElement;
       if(!layer)return;
       if(button)button.remove();
       make(layer);
     }
     paint();
     if(!enabled||!visible(gauge)||!gauge.classList.contains("is-ready")||gauge.disabled)return;
     const current=state?.();
     if(!current||current.battleMode!=="normal"||current.battlePhase!=="battle")return;
     if(document.querySelector("dialog[open],.recruit-reveal"))return;
     gauge.click();
   }catch(error){console.error("自动 FEVER",error)}
 }
 const timer=setInterval(tick,400);
 window.addEventListener("pagehide",()=>clearInterval(timer),{once:true});
 tick();
 return {tick,get enabled(){return enabled}};
}
