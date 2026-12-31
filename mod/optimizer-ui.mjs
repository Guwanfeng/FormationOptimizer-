import {short} from "./numbers.mjs";
import {createGoals,showMetrics} from "./goal-ui.mjs";
import {goalLabel} from "./goals.mjs";
import {attachLive} from "./live-ui.mjs";
import {inspectAchievements} from "./achievements.mjs";
import {runOptimizer,parseRuns} from "./optimizer.mjs";
import {endgameSnapshot,prepareTemplates,keepCollectionSetting,setKeepCollection} from "./endgame.mjs";

const css=document.createElement("link");
css.rel="stylesheet";
css.href=new URL("./optimizer.css",import.meta.url).href;
document.head.append(css);

function node(parent,tag,cls,text){
  const n=document.createElement(tag);
  n.className=cls;
  if(text!==undefined)n.textContent=text;
  parent.append(n);
  return n;
}
function button(parent,cls,text,fn){
  const b=node(parent,"button",cls,text);
  b.type="button";b.onclick=fn;
  return b;
}
export function mountOptimizer(host){
  const {left,apply,faces}=host;
  const bar=node(left,"div","sa-bar");
  const picker=button(bar,"sa-focus","",openPicker);
  picker.setAttribute("aria-haspopup","dialog");
  picker.setAttribute("aria-expanded","false");
  const mode=createGoals({node,button,host,bar});
  const runLabel=node(bar,"label","sa-runs");
  node(runLabel,"span","","次数");
  const repetitions=node(runLabel,"input","sa-count");
  repetitions.type="number";
  repetitions.inputMode="numeric";
  repetitions.min="1";
  repetitions.step="1";
  repetitions.required=true;
  repetitions.value=String(parseRuns(localStorage.getItem("optimizerRuns"))??1);
  repetitions.addEventListener("input",()=>{
    repetitions.setCustomValidity("");
    const n=parseRuns(repetitions.value);
    if(n)localStorage.setItem("optimizerRuns",String(n));
  });
  repetitions.addEventListener("keydown",event=>{
    if(event.key==="Enter"){event.preventDefault();start()}
  });
  const deep=button(bar,"sa-deep","✦ 深度优化",()=>start());
  deep.title="按所选次数开始深度优化";
  const turbo=button(host.tools,"fb-button sa-turbo","",()=>{
    localStorage.setItem("optimizerTurbo",String(!useTurbo()));
    refreshTurbo();
  });
  const useTurbo=()=>localStorage.getItem("optimizerTurbo")!=="false";
  function refreshTurbo(){
    turbo.textContent=useTurbo()?"Turbo · 开":"Turbo · 关";
    turbo.setAttribute("aria-pressed",String(useTurbo()));
    turbo.title="Turbo 会筛查所有合法的换位和主力站位，并始终执行严格的 DPS 校验。";
  }
  refreshTurbo();
  const waste=button(host.tools,"fb-button sa-waste","",()=>{
    localStorage.setItem("optimizerWaste",String(!useWaste()));
    refreshWaste();
  });
  const useWaste=()=>localStorage.getItem("optimizerWaste")==="true";
  function refreshWaste(){
    waste.textContent=useWaste()?"允许浪费 · 开":"允许浪费 · 关";
    waste.setAttribute("aria-pressed",String(useWaste()));
    waste.title="开启后，深度优化会接受带「浪费的对象」的编队；关闭时保持原规则：所有方案必须零浪费。";
  }
  refreshWaste();
  const useEndgame=()=>localStorage.getItem("optimizerEndgame")==="true";
  let templateJob=null;
  const templateListeners=[];
  const endgameUnits=()=>{const s=host.snapshot().state;return [...Object.values(s.units||{}),...Object.values(s.lodgers||{})]};
  function ensureTemplates(onProgress){
    if(onProgress)templateListeners.push(onProgress);
    if(!templateJob){
      templateJob=prepareTemplates(endgameUnits(),{onProgress:(done,total)=>{
        if(useEndgame()&&templateJob)endgame.textContent="终局面板 · "+done+" / "+total;
        for(const fn of templateListeners)try{fn(done,total)}catch{}
      }}).catch(()=>null).finally(()=>{templateJob=null;templateListeners.length=0;refreshEndgame()});
    }
    return templateJob;
  }
  function refreshEndgame(){
    const on=useEndgame(),keep=keepCollectionSetting(localStorage);
    endgame.textContent=on?(templateJob?"终局面板 · 准备中…":"终局面板 · 开"):"终局面板 · 关";
    endgame.setAttribute("aria-pressed",String(on));
    endgame.title="开启后按终局状态评估编队：Lv 999、全部角色按「迈向天顶」升星后的面板，并穿上各自的最佳 Q7 装备模板（专属 + 满 roll 特效与词缀）。灵药以及收藏、星球、徽章、成就、房间等加成默认清空（开启「保留收藏」后保留）。关闭则使用当前完整属性。";
    keepButton.textContent=keep?"保留收藏 · 开":"保留收藏 · 关";
    keepButton.setAttribute("aria-pressed",String(keep));
    keepButton.title="开启后，终局面板保留你当前的收藏品、星球、房间、铭牌、成就和卫星加成。关闭则清空，只按角色自身面板与最佳装备计算。";
  }
  const endgame=button(host.tools,"fb-button sa-lv1","",()=>{
    const on=!useEndgame();
    localStorage.setItem("optimizerEndgame",String(on));
    if(on)void ensureTemplates();
    refreshEndgame();
  });
  const keepButton=button(host.tools,"fb-button sa-keep","",()=>{
    setKeepCollection(!keepCollectionSetting(localStorage),localStorage);
    refreshEndgame();
  });
  refreshEndgame();
  const verify=button(host.tools,"fb-button","Steam 成就",async()=>{
    verify.disabled=true;
    const session=host.session();
    let text;
    try{text=await inspectAchievements(window.gameApi,host.achievementIds())}
    catch{text="无法获取 Steam 成就。"}
    finally{verify.disabled=false}
    if(session!==host.session()||!host.dialog.open||job)return;
    const report=node(document.body,"dialog","sa-report");
    report.setAttribute("aria-label","Steam 成就");
    node(report,"div","sa-head","Steam 成就");
    const content=node(report,"div","sa-body");
    node(content,"p","",text);
    node(content,"p","sa-note","此检查仅针对当前 Steam 客户端。新解锁的成就请到 Steam 个人资料中确认。");
    button(node(report,"div","sa-actions"),"sa-deep","关闭",()=>report.close());
    report.onclose=()=>report.remove();
    report.showModal();
  });
  const second=mode.attach(()=>openPicker(true));
  second.setAttribute("aria-haspopup","dialog");
  let secondary="",choosingSecond=false;
  const live=attachLive(host,bar,node,button);
  const menu=node(host.dialog,"div","sa-picker");
  menu.popover="auto";
  menu.setAttribute("role","dialog");
  menu.setAttribute("aria-label","选择主力");
  const input=node(menu,"input","sa-search");
  input.type="search";input.placeholder="搜索角色";
  input.setAttribute("aria-label",input.placeholder);
  const list=node(menu,"div","sa-roster");
  let selected="", roster=[], job=null;
  function face(p,id){
    const pic=node(p,"span","sa-face",id?"":"✦");
    if(id)faces.dress(pic,id);
    pic.setAttribute("aria-hidden","true");
  }
  const roleText=role=>role==="Second"?"副主力":"主力";
  function label(p,r,role="Focus"){
    face(p,r?.id);
    const copy=node(p,"span","sa-label");
    node(copy,"small","",r?roleText(role)+" · Lv "+r.level:roleText(role));
    node(copy,"strong","",r?.name||(role==="Second"?"选择副主力":"自动 · 最高 DPS"));
  }
  function paint(){
    second.replaceChildren();
    label(second,roster.find(r=>r.id===secondary),"Second");
    node(second,"span","sa-arrow","▾");
    picker.replaceChildren();
    label(picker,roster.find(r=>r.id===selected));
    node(picker,"span","sa-arrow","▾");
  }
  function filter(){
    list.replaceChildren();
    const q=input.value.trim().toLowerCase();
    const pair=mode.value==="Dual Carry";
    for(const r of choosingSecond?roster:[null,...roster]){
      if(pair&&r&&r.id===(choosingSecond?selected:secondary))continue;
      const id=r?.id||"";
      if(!(r?.name||"自动 · 最高 DPS").toLowerCase().includes(q))continue;
      const item=button(list,"sa-option","",()=>{
        if(choosingSecond){secondary=id;localStorage.setItem("optimizerSecond",id)}
        else{
          selected=id;localStorage.setItem("optimizerFocus",id);
          if(selected===secondary){secondary="";localStorage.removeItem("optimizerSecond")}
        }
        paint();menu.hidePopover();(choosingSecond?second:picker).focus();
      });
      item.setAttribute("aria-pressed",String(id===(choosingSecond?secondary:selected)));
      label(item,r,choosingSecond?"Second":"Focus");
    }
    if(!list.children.length)node(list,"p","","没有匹配的角色");
  }
  input.oninput=filter;
  menu.onkeydown=e=>{
    e.stopPropagation();
    if(e.key==="Escape"){e.preventDefault();menu.hidePopover();(choosingSecond?second:picker).focus()}
    if(e.key==="Enter"&&e.target===input){e.preventDefault();list.querySelector("button")?.click()}
    if(["ArrowDown","ArrowUp"].includes(e.key)){
      e.preventDefault();
      const next=e.key==="ArrowDown"?e.target.nextElementSibling:e.target.previousElementSibling;
      (e.target===input?list.querySelector("button"):next||input)?.focus();
    }
  };
  menu.ontoggle=()=>{picker.setAttribute("aria-expanded",String(!choosingSecond&&menu.matches(":popover-open")));second.setAttribute("aria-expanded",String(choosingSecond&&menu.matches(":popover-open")))};
  function openPicker(secondaryPicker=false){
    if(menu.matches(":popover-open"))return menu.hidePopover();
    choosingSecond=secondaryPicker===true;
    menu.setAttribute("aria-label",choosingSecond?"副主力":"主力");
    const rect=(choosingSecond?second:picker).getBoundingClientRect();
    menu.style.left=Math.max(6,Math.min(rect.left,innerWidth-360))+"px";
    menu.style.top=rect.bottom+5+"px";
    menu.style.maxHeight=Math.max(110,innerHeight-rect.bottom-16)+"px";
    input.value="";filter();menu.showPopover();input.focus();
    list.scrollTop=0;
  }
  function close(){
    mode.close();live.close();
    if(menu.matches(":popover-open"))menu.hidePopover();
    if(job)job.finish("");
  }
  async function start(){
    if(job)return;
    const config={...mode.config(),secondary};
    const allowWaste=useWaste()&&config.mode!=="Zero Waste";
    if(config.mode==="Dual Carry"&&(!secondary||selected===secondary||roster.length<2)){
      host.say("请选择不同的副主力");openPicker(true);return;
    }
    const runs=config.mode==="Zero Waste"?1:parseRuns(repetitions.value);
    if(config.mode==="Zero Waste")repetitions.value=String(parseRuns(repetitions.value)||1);
    repetitions.setCustomValidity(runs?"":"请输入正整数，例如 50。");
    if(!repetitions.reportValidity())return;
    if(config.mode!=="Zero Waste"){
      repetitions.value=String(runs);
      localStorage.setItem("optimizerRuns",String(runs));
    }
    const session=host.session();
    const dialog=node(document.body,"dialog","sa-report");
    const fast=useTurbo()||config.mode==="Zero Waste";
    const title=config.mode==="Zero Waste"?"零浪费":fast?"深度优化 · Turbo":"深度优化";
    dialog.setAttribute("aria-label",title);
    let resolve;
    const active={finish(choice){
      if(active!==job)return;
      job=null;
      dialog.close();dialog.remove();resolve?.(choice);
    }};
    job=active;
    const cancel=()=>active.finish("");
    dialog.oncancel=e=>{e.preventDefault();cancel()};
    dialog.onkeydown=e=>{
      e.stopPropagation();
      if(e.key==="Escape"){e.preventDefault();cancel()}
    };
    const name=id=>roster.find(r=>r.id===id)?.name||id;
    const isOpen=()=>job===active&&host.dialog.open&&host.session()===session;
    const head=node(dialog,"div","sa-head");
    face(head,selected);
    const heading=node(head,"div","sa-label");
    node(heading,"small","",mode.value);
    node(heading,"strong","",title);
    const body=node(dialog,"div","sa-body");
    const line=node(body,"p","sa-note","正在准备编队…");
    const meter=node(body,"progress","sa-meter");
    const counts=fast&&config.mode!=="Zero Waste"?node(body,"p","sa-note",allowWaste?"正在准备扫描…":"正在准备零浪费扫描…"):null;
    let summary="";
    function coverage({swaps,positions,screened,pairs}){
      if(pairs!==undefined){
        summary=pairs+" 对互助 · 已检查 "+swaps.toLocaleString("en")+" 次换位 · "+screened+" 个进入模拟";
        if(counts)counts.textContent=summary;
        return;
      }
      summary=swaps.toLocaleString("en")+" 个合法换位 · "+positions+" 个主力站位 · "+screened+" 个进入模拟";
      if(counts)counts.textContent=summary;
    }
    const actions=node(dialog,"div","sa-actions");
    const stop=button(actions,"","取消",cancel);
    dialog.showModal();
    const progress=(text,i,n)=>{
      line.textContent=n?text+"  ·  "+i+" / "+n:text;
      if(n){meter.max=n;meter.value=i}else meter.removeAttribute("value");
    };
    let completed=0,early=false;
    const finish=runs>1?button(actions,"","本轮结束后完成",()=>{
      early=true;
      finish.disabled=true;
      finish.textContent="正在完成本轮…";
    }):null;
    const verifying=()=>finish?.remove();
    const detail=runs>1?node(body,"p","sa-note",allowWaste?"正在寻找更好的编队…":"正在寻找零浪费方案…"):null;
    function passDone(pass,best){
      completed=pass;
      if(detail)detail.textContent="已完成 "+pass+" / "+runs+" · "+(best?
        (config.mode==="Mutual Links"?"互助 "+best.stats.pairs+" 对 · 已链接 "+best.stats.covered+" 人 · 主力 ":"初步结果（5 次采样）· 主力 ")+short(best.stats.focus)+" · 全队 "+short(best.stats.team)+" · "+(allowWaste?"浪费 "+(best.wasted??0):"浪费 0"):
        "暂无提升");
    }
    const wait=preview=>new Promise(done=>{
      resolve=done;
      stop.textContent=preview?"取消":"关闭";
      if(preview)button(actions,"sa-deep","预览编队",()=>done("preview"));
    });
    function compare({focus,before,start,base,baseline,holdout,best,repair,minimum,candidate,unused}){
      verifying();
      head.replaceChildren();face(head,focus);head.append(heading);
      heading.lastChild.textContent=name(focus)+(config.mode==="Dual Carry"?" + "+name(secondary):"");
      heading.firstChild.textContent=mode.value==="Zero Waste"?"零浪费 · 最少步数":title+" · "+(goalLabel[mode.value]||mode.value)+" · 第 "+completed+" / "+runs+" 轮";
      body.replaceChildren();
      dialog.classList.add("sa-review");
      if(fast&&summary)node(body,"p","sa-note","最近一次扫描 · "+summary);
      node(body,"p","sa-note",mode.protection(config)+(config.mode==="Dual Carry"?" · "+config.share+"% / "+(100-config.share)+"%":"")+" · "+(allowWaste?"允许浪费对象":"必须零浪费"));
      const rejected=Boolean(candidate?.reasons.length);
      const choices=[];
      if(best)choices.push(["preview",best,"最佳已验证"]);
      if(repair&&repair!==best)choices.push(["repair",repair,"最少步数"]);
      if(candidate&&candidate!==best&&candidate!==repair)
        choices.push([rejected?"experimental":"candidate",candidate,config.mode==="Mutual Links"?"最多互助链接":"初步优胜"]);
      if(!choices.length){
        node(body,"p","sa-note",allowWaste?"未找到不同的方案，当前草稿保持不变。":config.mode==="Zero Waste"&&!before?"当前已是零浪费，无需移动。":"未找到不同的零浪费方案，当前草稿保持不变。");
        showMetrics(node,body,config,{stats:base},base,name);
        return wait(false);
      }
      const controls=node(body,"div","sa-controls");
      let policy=null;
      const locked=candidate?.reasons.includes("未满足自定义要求");
      if(rejected&&!locked&&!fast){
        policy=node(controls,"select","sa-proposal");
        policy.setAttribute("aria-label","DPS 保护");
        policy.add(new Option("严格模式","strict"));
        policy.add(new Option("实验模式","experimental"));
      }
      const selector=node(controls,"select","sa-proposal");
      selector.setAttribute("aria-label","要比较的编队");
      for(const [id,t,label] of choices)
        selector.add(new Option(label+" · 移动 "+t.moved+" 人",id));
      const result=node(body,"div","");
      return new Promise(done=>{
        resolve=done;
        function render(){
          const [id,t]=choices[selector.selectedIndex];
          const failed=id==="experimental";
          const override=failed&&policy?.value==="experimental";
          const allowed=!failed||override;
          actions.replaceChildren(stop);
          stop.textContent=allowed||failed&&!locked?"取消":"关闭";
          result.replaceChildren();
          if(failed){
            const alert=node(result,"div","sa-risk");
            node(alert,"strong","",locked?"未满足自定义要求":"DPS 警告 · 不建议使用");
            for(const reason of t.reasons)node(alert,"div","",reason);
            node(alert,"div","",locked?"请修改自定义设置后重新搜索。":"“仍然使用”会将该编队作为草稿打开，DPS 可能下降，可用撤销还原。");
          }else if(candidate&&candidate!==t){
            node(result,"p","sa-note","初步优胜 · 主力 DPS "+short(candidate.preliminary.focus)+"。请在上方选择它以查看最终校验。");
          }
          showMetrics(node,result,config,t,base,name);
          const table=node(result,"table","sa-stats");
          const header=node(table,"tr","");
          for(const x of ["预估 DPS","当前","候选","变化"])node(header,"th","",x);
          for(const [key,text] of [["focus",name(focus)],["team","全队"]]){
            const group=node(table,"tr","sa-group");
            node(group,"th","",text).colSpan=4;
            for(const [label,a,b] of [["前 5 次",baseline,t.preliminary],["追加 10 次",holdout,t.fresh],["最终 · 15 次",base,t.stats]]){
              const row=node(table,"tr",a===base?"sa-final":"");
              node(row,"td","",label);
              for(const x of [a[key],b[key]]){
                const cell=node(row,"td","",short(x));
                cell.title=Math.round(x).toLocaleString("en");
              }
              const diff=b[key]-a[key];
              node(row,"td",diff>0?"sa-up":diff<0?"sa-down":"",
                a[key]?(diff>0?"+":"")+(100*diff/a[key]).toFixed(2)+"%":"—");
            }
          }
          const foot=node(result,"div","sa-summary");
          node(foot,"span","","浪费  "+before+" → "+(t.wasted??0));
          if(unused||t.unused){
            const line=node(foot,"span","","未利用的能力效果量  "+unused+" → "+t.unused);
            line.title="当角色自身的能力也会提供能力效果量时，能力效果量对其无效。";
          }
          node(foot,"span","","共鸣  "+start.rows+" → "+t.rows);
          node(foot,"span","","移动 "+t.moved+" 人"+(before?" · 最少 "+minimum:""));
          node(result,"p","sa-note","每次采样覆盖 "+(config.mode==="Sustained DPS"?240:120)+" 战斗秒。预览只会修改草稿，不会保存。");
          if(allowed){
            if(!useEndgame())live.offer(actions,{start,base,best:t,focus,name:name(focus),mode:(override?"实验 · ":"")+(goalLabel[mode.value]||mode.value)},done);
            if(!failed)button(actions,"sa-deep",id==="repair"?"预览修复方案":"预览编队",()=>done(id));
          }
          if(failed&&!locked){
            const use=button(actions,"sa-deep","仍然使用",()=>done("use-anyway"));
            use.title="忽略 DPS 警告预览此候选方案，此时尚未保存任何内容。";
          }
        }
        if(policy)policy.onchange=()=>{
          selector.value=policy.value==="experimental"?"experimental":choices[0][0];
          render();
        };
        selector.onchange=render;
        render();
      }).then(choice=>{
        if(choice==="validate"){
          cancel();
          if(host.dialog.open)live.open();
        }
        return choice;
      });
    }
    try{
      await new Promise(done=>setTimeout(done,25));
      if(!isOpen())return;
      const startingIds=host.liveUnits().map(u=>u.id).sort().join(",");
      const getSnapshot=()=>useEndgame()?endgameSnapshot(host.snapshot(),{keepCollection:keepCollectionSetting(localStorage)}):host.snapshot();
      if(useEndgame())await ensureTemplates((done,total)=>{if(isOpen())progress("正在准备终局模板…",done,total)});
      await runOptimizer({...host,...config,allowWaste,turbo:fast,coverage,runs,passDone,stopAfterRun:()=>early,verifying,snapshot:getSnapshot,
        rosterOk:()=>startingIds===host.liveUnits().map(u=>u.id).sort().join(","),mode:mode.value,focus:selected,
        isOpen,name,progress,compare,question:(_,msg)=>{verifying();body.replaceChildren();node(body,"p","sa-note",msg);return wait(false)}});
    }finally{cancel()}
  }
  return {close,sync(){
    live.sync();
    roster=host.records().slice().sort((a,b)=>a.name.localeCompare(b.name));
    const previous=localStorage.getItem("optimizerFocus");
    selected=roster.some(r=>r.id===previous)?previous:"";
    const previousSecond=localStorage.getItem("optimizerSecond");
    secondary=roster.some(r=>r.id===previousSecond&&r.id!==selected)?previousSecond:"";
    paint();
  }};
}
