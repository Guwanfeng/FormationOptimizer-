import {buildPins,layoutKey,inventoryKey,counts,validPlan} from "./pin-plan.mjs";
import {boardPins,kindCapacity,pinUnitBonuses,PIN_STATS} from "../systems/pinboard.js";
import {pinImageUrl,stickerImageUrl} from "./pin-art.js";
import {short} from "./numbers.mjs";
import {goalLabel} from "./goals.mjs";
import {createFaceThumbs} from "./face-thumbs.js";
const css=document.createElement("link");
css.rel="stylesheet";css.href=new URL("pin-builder.css",import.meta.url).href;document.head.append(css);
const names={attack:"攻击",critRate:"暴击率",critMult:"暴击伤害",speed:"速度",ability:"能力",all:"全部属性"};
const colors={attack:"#ff9393",critRate:"#ffda84",critMult:"#c69aff",speed:"#71e7cc",ability:"#84c9ff",all:"#ffb5e7"};
function node(parent,tag,cls="",text=""){
 const e=document.createElement(tag);e.className=cls;e.textContent=text;parent.append(e);return e;
}
function btn(parent,title,fn,cls=""){
 const el=node(parent,"button",cls,title);el.type="button";el.onclick=fn;return el;
}
function select(parent,title,entries){
 const label=node(parent,"label","pb-field",title),el=node(label,"select");
 for(const [key,text] of entries)el.add(new Option(text,key));
 return el;
}
function delta(a,b){return a?((b>a?"+":"")+((b-a)*100/a).toFixed(2)+"%"):"—"}
function bonus(stat,x){return stat==="speed"?"+"+x:"+"+Math.round(x*(stat==="critRate"?1:100))+"%"}
function stats(root,r,name){
 const table=node(root,"table","sa-stats");
 const line=node(table,"tr");
 for(const text of ["预估 DPS","当前","方案","变化"])node(line,"th","",text);
 for(const key of ["focus","team"]){
   const row=node(table,"tr"),a=r.baseline[key],b=r.after[key];
   node(row,"td","",key==="team"?"全队":name(r.focus));
   for(const v of [a,b])node(row,"td","",short(v)).title=Math.round(v).toLocaleString("en");
   node(row,"td",b<a?"sa-down":b>a?"sa-up":"",delta(a,b));
 }
}
function preview(root,r,original,units,name){
 stats(root,r,name);
 const before=pinUnitBonuses(original,r.focus),after=pinUnitBonuses(r.plan,r.focus);
 const changes=PIN_STATS.filter(k=>before[k]!==after[k]).map(k=>names[k]+" "+bonus(k,before[k])+" → "+bonus(k,after[k]));
 if(changes.length)node(root,"p","sa-note",name(r.focus)+" · "+changes.join("   /   "));
 node(root,"p","sa-note","已测试 "+r.tested+" 种布局 · 每种进行 "+r.samples+" 次 120 秒模拟。展开下方徽章板可查看具体变化。");
 const stack=node(root,"div","pb-plans");
 for(const board of r.boards){
   const a=counts(original,board),b=counts(r.plan,board);
   const detail=node(stack,"details","pb-plan");
   detail.style.setProperty("--accent",colors[board]);
   const summary=node(detail,"summary");
   node(summary,"b","",names[board]);
   for(const kind of ["pin","sticker"]){
     const x=boardPins(original,board,kind).length,y=boardPins(r.plan,board,kind).length;
     node(summary,"span","",x+" → "+y+" / "+kindCapacity(kind)+(kind==="sticker"?" 张贴纸":" 枚徽章"));
   }
   const map=node(detail,"div","pb-map");
   for(const x of r.plan.placed.filter(x=>x.board===board)){
     const image=node(map,"img",x.kind==="sticker"?"pb-map-sticker":"");
     image.loading="lazy";image.alt=image.title=name(x.unitId);
     image.src=(x.kind==="sticker"?stickerImageUrl:pinImageUrl)(units[x.unitId]||{id:x.unitId});
     image.style.left=(5+90*x.x)+"%";image.style.top=(8+84*x.y)+"%";
   }
   const ids=[...new Set([...a.keys(),...b.keys()])].filter(id=>String(a.get(id))!==String(b.get(id)));
   const item=id=>b.get(id)||[0,0];
   ids.sort((i,j)=>Number(j===r.focus)-Number(i===r.focus)||item(j)[0]+3*item(j)[1]-item(i)[0]-3*item(i)[1]);
   if(!ids.length)node(detail,"p","sa-note","分配没有变化。");
   for(const id of ids){
     const x=a.get(id)||[0,0],y=item(id),row=node(detail,"div","pb-diff");
     const img=node(row,"img");img.alt="";img.loading="lazy";img.src=pinImageUrl(units[id]||{id});
     node(row,"span","",name(id));
     for(let i=0;i<2;i++)node(row,"span",y[i]<x[i]?"sa-down":y[i]>x[i]?"sa-up":"",x[i]+" → "+y[i]+(i?" 张贴纸":" 枚徽章"));
   }
 }
}
// Same picker as the Formation Optimizer: a portrait button that opens a searchable list.
function characterPicker(parent,units,name,faces,selected){
 let value=units[selected]?selected:"";
 const roster=Object.keys(units).sort((a,b)=>name(a).localeCompare(name(b)));
 const field=node(parent,"div","pb-field","角色");
 const trigger=btn(field,"",open,"sa-pin-pick");
 trigger.setAttribute("aria-haspopup","dialog");
 trigger.setAttribute("aria-expanded","false");
 const menu=node(field,"div","sa-pin-menu");
 menu.popover="auto";
 menu.setAttribute("role","dialog");
 menu.setAttribute("aria-label","选择角色");
 const input=node(menu,"input");
 input.type="search";input.placeholder="搜索角色";
 input.setAttribute("aria-label",input.placeholder);
 const list=node(menu,"div","sa-pin-roster");
 function label(el,id){
   const face=node(el,"span","sa-face",id?"":"✦");
   face.setAttribute("aria-hidden","true");
   if(id)faces.dress(face,id);
   const copy=node(el,"span","sa-label");
   node(copy,"small","",id?"主力 · Lv "+units[id].constellation:"主力");
   node(copy,"strong","",id?name(id):"自动 · 最高 DPS");
 }
 function paint(){
   trigger.replaceChildren();
   label(trigger,value);
   node(trigger,"span","sa-pin-arrow","▾");
   trigger.setAttribute("aria-label","角色："+(value?name(value):"自动，最高 DPS"));
 }
 function hide(){menu.hidePopover();trigger.focus()}
 function filter(){
   list.replaceChildren();
   const q=input.value.trim().toLowerCase();
   for(const id of ["",...roster]){
     if(!(id?name(id):"自动 · 最高 DPS").toLowerCase().includes(q))continue;
     const item=btn(list,"",()=>{value=id;paint();hide()},"sa-pin-option");
     item.setAttribute("aria-pressed",String(id===value));
     label(item,id);
   }
   if(!list.children.length)node(list,"p","","没有匹配的角色");
 }
 function open(){
   if(menu.matches(":popover-open"))return menu.hidePopover();
   const rect=trigger.getBoundingClientRect(),below=innerHeight-rect.bottom-16,above=rect.top-16;
   const up=below<260&&above>below;
   menu.style.width=rect.width+"px";
   menu.style.left=rect.left+"px";
   menu.style.top=up?"auto":rect.bottom+5+"px";
   menu.style.bottom=up?innerHeight-rect.top+5+"px":"auto";
   menu.style.maxHeight=Math.min(460,Math.max(110,up?above:below))+"px";
   input.value="";filter();menu.showPopover();input.focus();
   list.querySelector('[aria-pressed="true"]')?.scrollIntoView({block:"nearest"});
 }
 input.oninput=filter;
 menu.ontoggle=()=>trigger.setAttribute("aria-expanded",String(menu.matches(":popover-open")));
 field.onkeydown=e=>{
   if(!menu.matches(":popover-open"))return;
   e.stopPropagation();
   if(e.key==="Escape"){e.preventDefault();hide()}
   if(e.key==="Enter"&&e.target===input){e.preventDefault();list.querySelector("button")?.click()}
   if(["ArrowDown","ArrowUp"].includes(e.key)){
     e.preventDefault();
     const rows=[input,...list.querySelectorAll("button")],i=rows.indexOf(e.target);
     rows[(i+(e.key==="ArrowDown"?1:-1)+rows.length)%rows.length].focus();
   }
 };
 paint();
 return {get value(){return value}};
}
export function mountPinBuilder(host){
 const faces=createFaceThumbs({cardOf:id=>({url:host.unit(id)?.fileUrl||""})});
 let undo=null,dialog=null;
 const entry=btn(host.parent,"✦ 构建器",open,"pb-btn sa-pin-start");
 function open(){
   if(dialog?.open)return;
   const dlg=dialog=node(document.body,"dialog","sa-report sa-pin");
   dlg.setAttribute("aria-label","徽章板构建器");
   const head=node(dlg,"div","sa-head");
   const title=node(head,"div","sa-label");
   node(title,"small","","收藏 · 徽章板");
   node(title,"strong","","徽章板构建器");
   const body=node(dlg,"div","sa-body"),actions=node(dlg,"div","sa-actions");
   let task=0;
   const close=()=>{task++;dlg.close()};
   dlg.onkeydown=e=>{e.stopPropagation();if(e.key==="Escape"){e.preventDefault();close()}};
   dlg.onclose=()=>{task++;dlg.remove();if(dialog===dlg)dialog=null;if(host.dialog.open)entry.focus()};
   function clear(){body.replaceChildren();actions.replaceChildren()}
   function message(text){
     clear();node(body,"p","sa-note",text);btn(actions,"关闭",close);
   }
   function refresh(){
     clear();
     const snap=host.snapshot();
     if(!snap)return message("请先结束实时验证，或回到普通徽章板。");
     const original=snap.state.pinboard, units=snap.state.units, stamp=inventoryKey(original);
     const name=id=>units[id]?.name||host.unit(id)?.name||id;
     const valid=()=>dlg.open&&host.dialog.open&&inventoryKey(host.data())===stamp;
     const current=host.current();
     const statsLine=node(body,"div","pb-totals");
     for(const [kind,field] of [["pin","pins"],["sticker","stickers"]]){
       const total=Object.values(original[field]||{}).reduce((a,b)=>a+b,0);
       const used=original.boards.reduce((a,b)=>a+boardPins(original,b,kind).length,0);
       node(statsLine,"span","",used+" / "+total+(kind==="pin"?" 枚徽章":" 张贴纸")+"已放置");
     }
     const fields=node(body,"div","pb-fields");
     const scope=select(fields,"徽章板",[["allBoards","全部已解锁徽章板"],...original.boards.map(k=>[k,(names[k]||host.boardName(k))+(k===current?" · 当前":"")])]);
     const strategy=select(fields,"放置方式",[["rebuild","重新分配所选徽章板"],["fill","仅填充空位"]]);
     const goal=select(fields,"目标",["Team DPS","Focus DPS","Balanced"].map(x=>[x,goalLabel[x]||x]));
     const preferred=host.selected()||localStorage.getItem("optimizerFocus");
     const carry=characterPicker(fields,units,name,faces,preferred);
     const hint=node(body,"p","sa-note");
     strategy.onchange=()=>hint.textContent=strategy.value==="fill"?"保留所有已放置的物品，只使用多余的徽章和贴纸。":"在所选徽章板上重新分配徽章和贴纸，其他徽章板保持不变。";
     strategy.onchange();
     node(body,"p","sa-note","只有已加入的角色会获得新的放置。1 张贴纸相当于 3 枚徽章的加成。");
     if(undo&&layoutKey(original)===undo.after)btn(actions,"撤销构建",()=>{
       if(!valid()||!host.snapshot()||!validPlan(host.data(),undo.before))return message("徽章板已变化，请重新打开构建器。");
       if(host.commit(undo.before)){undo=null;close()}
     });
     btn(actions,"取消",close);
     btn(actions,"预览构建",async()=>{
       if(!valid())return message("徽章盒已变化，请重新打开构建器。");
       const id=++task;
       const options={scope:scope.value,fill:strategy.value==="fill",focus:carry.value,mode:goal.value};
       clear();
       const status=node(body,"p","sa-note","正在准备…");node(body,"progress","sa-meter");
       btn(actions,"取消",close);
       const alive=()=>dialog===dlg&&dlg.open&&host.dialog.open&&task===id;
       try{
         const r=await buildPins(snap,options,alive,text=>status.textContent=text);
         if(!alive())return;
         if(!valid())return message("模拟期间库存发生变化，请重新打开构建器。");
         clear();preview(body,r,original,units,name);
         const lower=r.after.team<r.baseline.team||r.after.focus<r.baseline.focus;
         if(lower)node(body,"p","sa-down","全队或所选角色的预估 DPS 会下降，应用前请仔细确认。");
         btn(actions,"返回",refresh);btn(actions,"取消",close);
         if(layoutKey(r.plan)===layoutKey(original))node(body,"p","sa-note","当前选择下没有可用的改动。");
         else btn(actions,lower?"仍然应用":"应用构建",()=>{
           if(!valid()||!host.snapshot()||!validPlan(host.data(),r.plan))return message("徽章板已变化，请重新打开构建器。");
           if(!host.commit(r.plan))return message("请先完成正在进行的拖拽或放置。");
           undo={before:original,after:layoutKey(host.data())};
           close();
         },"sa-deep");
       }catch(e){if(alive())message(e.message)}
     },"sa-deep");
   }
   dlg.showModal();refresh();
 }
 host.dialog.addEventListener("close",()=>{if(dialog?.open)dialog.close()});
}
