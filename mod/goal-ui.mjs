import {short} from "./numbers.mjs";
import {goals,goalLabel,goalDesc,groupLabel,labels,metricsFor,defaultWeights,safeguards,objective} from "./goals.mjs";
const sheet=document.createElement("link");
sheet.rel="stylesheet";sheet.href=new URL("goals.css",import.meta.url).href;document.head.append(sheet);
const marks={
 pairs:"M3 8H21L16 3M21 16H3L8 21",
 focus:"M12 2V6M12 18V22M2 12H6M18 12H22M20 12A8 8 0 1 1 4 12A8 8 0 1 1 20 12M14 12A2 2 0 1 1 10 12A2 2 0 1 1 14 12",
 team:"M4 20V12H8V20ZM10 20V5H14V20ZM16 20V9H20V20Z",
 balance:"M12 3V20M4 6H20M8 21H16M5 6L1 15Q5 19 9 15ZM19 6L15 15Q19 19 23 15Z",
 crown:"M2 6L7 11L12 3L17 11L22 6L19 18H5ZM6 21H18",
 burst:"M14 2L4 14H11L10 22L20 10H13Z",
 steady:"M2 14H6L9 6L13 18L16 10L18 14H22",
 attack:"M20 3L19 9L9 19L5 15L15 5ZM3 12L12 21M3 21L7 17",
 speed:"M3 6L9 12L3 18M10 6L16 12L10 18M17 6L23 12L17 18",
 crit:"M5 19L19 5M9 6A3 3 0 1 1 3 6A3 3 0 1 1 9 6M21 18A3 3 0 1 1 15 18A3 3 0 1 1 21 18",
 critHit:"M12 2L15 9L22 12L15 15L12 22L9 15L2 12L9 9ZM18 3V7M16 5H20",
 peak:"M2 20L10 4L15 14L18 9L23 20ZM7 10L10 13L13 10",
 uptime:"M21 12A9 9 0 1 1 3 12A9 9 0 1 1 21 12M12 6V12L16 14",
 stacks:"M2 8L12 3L22 8L12 13ZM2 12L12 17L22 12M2 16L12 21L22 16",
 potency:"M12 21V4M5 11L12 4L19 11M5 17L12 10L19 17",
 network:"M12 3L3 19H21ZM12 3V14M3 19L12 14L21 19",
 rows:"M3 4H21V8H3ZM3 12H21M3 17H21M3 21H21",
 repair:"M3 12L9 18L21 5M3 18L7 22M14 18L21 11",
 weak:"M9 16L6 19A4 4 0 0 1 1 13L6 8M15 8L18 5A4 4 0 0 1 23 11L18 16M8 16L16 8",
 signature:"M3 21L9 19L21 7L17 3L5 15ZM13 7L17 11M3 21H21",
 dual:"M7 3L12 12L7 21L2 12ZM17 3L22 12L17 21L12 12Z",
 custom:"M2 6H6M10 6H22M6 4H10V8H6ZM2 12H14M18 12H22M14 10H18V14H14ZM2 18H7M11 18H22M7 16H11V20H7Z"
};
const tones={Damage:"#ffbca8",Stats:"#ffde8a",Support:"#93e7da",Advanced:"#cfb4ff"};
const fmt=(k,v)=>["crit","potency","uptime"].includes(k)?v.toFixed(2)+"%":k==="critMult"?v.toFixed(2)+"×":short(v);
export function createGoals({node,button,host,bar}){
 const storage="sa16Settings";
 let saved={};
 try{saved=JSON.parse(localStorage.getItem(storage))||{}}catch{}
 const settings={share:70,keepTeam:true,keepFocus:true,capCrit:false,keepRows:false,...saved,
   weights:{...defaultWeights,...saved.weights}};
 const store=()=>localStorage.setItem(storage,JSON.stringify(settings));
 const find=name=>goals.find(g=>g[1]===name);
 let value=find(localStorage.getItem("optimizerMode"))?.[1]||"Balanced";
 const trigger=button(bar,"sa-mode","",show);
 trigger.setAttribute("aria-haspopup","dialog");
 const popup=node(host.dialog,"div","sa-picker goal-menu");
 popup.popover="auto";popup.setAttribute("aria-label","优化目标");popup.setAttribute("role","dialog");
 const search=node(popup,"input","sa-search");search.placeholder="搜索目标";search.type="search";
 search.setAttribute("aria-label","搜索优化目标");
 const list=node(popup,"div","sa-roster");
 let controls,second,summary,customDialog;
 function icon(parent,g){
   const el=node(parent,"span","goal-mark");el.style.color=tones[g[0]];
   const path=g[1]==="Pure Hypercarry"?"crown":g[1]==="Sustained DPS"?"uptime":g[2];
   el.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+marks[path]+'"/></svg>';
 }
 function refresh(){
   const g=find(value);trigger.replaceChildren();icon(trigger,g);
   const desc=node(trigger,"span","sa-label");
   node(desc,"small","",groupLabel[g[0]]||g[0]);node(desc,"strong","",goalLabel[value]||value);node(trigger,"span","sa-arrow","▾");
   trigger.title=goalDesc[value]||g[3];
   if(controls){
    controls.hidden=!["Dual Carry","Custom","Pure Hypercarry"].includes(value);
    for(const child of controls.children)child.hidden=child.dataset.mode!==value;
    summary.textContent=Object.values(settings.weights).filter(w=>w>0).length+" 项权重 · "+protection(config());
   }
 }
 function filter(){
   list.replaceChildren();let last="";
   for(const g of goals){
     if(!g.join(" ").toLowerCase().includes(search.value.trim().toLowerCase()))continue;
     if(g[0]!==last){last=g[0];node(list,"div","goal-group",groupLabel[last]||last).style.color=tones[last]}
     const b=button(list,"sa-option goal-option","",()=>{
       value=g[1];localStorage.setItem("optimizerMode",value);refresh();popup.hidePopover();trigger.focus();
       if(value==="Custom")custom();
     });
     b.setAttribute("aria-pressed",String(g[1]===value));icon(b,g);
     const desc=node(b,"span","sa-label");
     node(desc,"strong","",goalLabel[g[1]]||g[1]);node(desc,"small","",goalDesc[g[1]]||g[3]);
   }
   if(!list.children.length)node(list,"p","","没有匹配的目标");
 }
 function show(){
   if(popup.matches(":popover-open"))return popup.hidePopover();
   const r=trigger.getBoundingClientRect();
   popup.style.left=Math.max(6,Math.min(innerWidth-430,r.left))+"px";
   popup.style.top=r.bottom+5+"px";popup.style.maxHeight=Math.max(125,innerHeight-r.bottom-14)+"px";
   search.value="";filter();popup.showPopover();search.focus();
   list.querySelector('[aria-pressed="true"]')?.scrollIntoView({block:"nearest"});
 }
 popup.ontoggle=()=>trigger.setAttribute("aria-expanded",String(popup.matches(":popover-open")));
 search.oninput=filter;
 popup.onkeydown=e=>{
  e.stopPropagation();
  if(e.key==="Escape"){e.preventDefault();popup.hidePopover();trigger.focus()}
  if(e.key==="Enter"&&e.target===search){e.preventDefault();list.querySelector("button")?.click()}
  if(["ArrowDown","ArrowUp"].includes(e.key)){
    e.preventDefault();const rows=[search,...list.querySelectorAll("button")],i=rows.indexOf(e.target);
    rows[(i+(e.key==="ArrowDown"?1:-1)+rows.length)%rows.length].focus();
  }
 };
 function config(){return {...settings,weights:{...settings.weights},mode:value}}
 function protection(b){
   const guards=safeguards(b);
   const who={focus:"主力",team:"全队"};return guards.length===2?"主力与全队均受保护":guards.length?(who[guards[0]]||guards[0])+"受保护":"DPS 可能下降";
 }
 function custom(){
   if(customDialog?.open)return;
   const dlg=customDialog=node(document.body,"dialog","sa-report goal-custom");
   dlg.setAttribute("aria-label","自定义优化");
   const head=node(dlg,"div","sa-head");icon(head,find("Custom"));node(head,"strong","","自定义模式");
   const body=node(dlg,"div","sa-body");
   node(body,"p","sa-note","权重越高，该目标的影响越大；设为 0 则忽略。");
   const draft=config(),grid=node(body,"div","goal-grid");
   const inputs=[];
   for(const key of Object.keys(defaultWeights)){
     const row=node(grid,"label","goal-slider");
     node(row,"span","",labels[key]);
     const range=node(row,"input","");range.type="range";range.max="100";range.step="1";
     const out=node(row,"output","");
     range.oninput=()=>{draft.weights[key]=+range.value;out.textContent=range.value;save.disabled=!Object.values(draft.weights).some(Boolean)};
     inputs.push([range,key]);range.value=draft.weights[key];out.textContent=range.value;
   }
   node(body,"p","sa-lock",localStorage.getItem("optimizerWaste")==="true"?"✓  允许浪费对象":"✓  必须零浪费对象");
   const flags=node(body,"div","goal-flags");
   for(const [key,text] of [["keepTeam","保护全队 DPS"],["keepFocus","保护主力 DPS"],["capCrit","要求平均暴击率达到 100%"],["keepRows","保持共鸣行数不减少"]]){
     const row=node(flags,"label","");const box=node(row,"input","");box.type="checkbox";box.checked=draft[key];box.onchange=()=>draft[key]=box.checked;row.append(text);
   }
   const actions=node(dlg,"div","sa-actions");
   button(actions,"","重置权重",()=>{for(const [range,key] of inputs){range.value=defaultWeights[key];range.oninput()}});
   button(actions,"","取消",()=>dlg.close());
   const save=button(actions,"sa-deep","保存设置",()=>{
    if(!Object.values(draft.weights).some(Boolean))return;
    const {mode,...data}=draft;Object.assign(settings,data);store();refresh();dlg.close();
   });
   dlg.onkeydown=e=>e.stopPropagation();
   dlg.onclose=()=>{dlg.remove();customDialog=null};dlg.showModal();
 }
 function attach(openSecond){
   controls=node(bar,"div","goal-controls");
   second=button(controls,"sa-focus","",openSecond);
   const split=node(controls,"label","goal-split");
   const slider=node(split,"input","");slider.type="range";slider.min="1";slider.max="99";slider.value=settings.share;
   slider.setAttribute("aria-label","主力权重");
   const output=node(split,"output","");
   function update(){output.textContent="主力 "+settings.share+"% · 副主力 "+(100-settings.share)+"%"}
   slider.oninput=()=>{settings.share=+slider.value;update()};slider.onchange=store;update();
   second.dataset.mode=split.dataset.mode="Dual Carry";
   button(controls,"sa-quick","编辑权重",custom).dataset.mode="Custom";
   summary=node(controls,"span","");summary.dataset.mode="Custom";
   node(controls,"span","goal-warning","全队 DPS 可能下降，仅保护主力角色。").dataset.mode="Pure Hypercarry";
   refresh();return second;
 }
 function close(){if(popup.matches(":popover-open"))popup.hidePopover();customDialog?.close()}
 refresh();
 return {get value(){return value},config,attach,close,protection};
}

export function showMetrics(node,parent,board,t,base,name){
 const keys=metricsFor(board);
 if(!keys.length)return;
 const table=node(parent,"table","sa-stats goal-metrics");
 const h=node(table,"tr","");
 for(const x of ["目标 · 最终 15 次","当前","候选","变化"])node(h,"th","",x);
 for(const k of keys){
  const a=base[k],b=t.stats[k];
  if(a==null||b==null)continue;
  const row=node(table,"tr","");
  node(row,"td","",k==="second"?name(board.secondary)+" DPS":labels[k]);
  node(row,"td","",fmt(k,a));node(row,"td","",fmt(k,b));
  node(row,"td",b>a?"sa-up":b<a?"sa-down":"",a?(b>a?"+":"")+((b-a)/Math.abs(a)*100).toFixed(2)+"%":b?"new":"—");
 }
 if(["Dual Carry","Custom"].includes(board.mode)){
   const v=(objective(board,t.stats,base)-1)*100;
   node(parent,"p","sa-note","加权得分 "+(v>=0?"+":"")+v.toFixed(2)+"%");
 }
}
