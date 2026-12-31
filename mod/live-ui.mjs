import {short} from "./numbers.mjs";
import {validation as live, WARMUP, WINDOW, dps, matches} from "./live-dps.mjs";

const fmt=short;
const pct=(x,y)=>x==null||y==null||!x?"—":(y>x?"+":"")+((y/x-1)*100).toFixed(1)+"%";
const phaseLabel={before:"变更前",ready:"基准已就绪",after:"变更后",done:"结果",invalid:"已停止"};

function status(r){
  const s=r[r.phase];
  if(!s)return phaseLabel[r.phase];
  const warm=s.warm<WARMUP;
  return phaseLabel[r.phase]+" · "+(warm?"预热 ":"")+Math.floor(warm?s.warm:s.seconds)+" / "+(warm?WARMUP:WINDOW)+" 秒";
}
export function attachLive(host,bar,node,button){
  let panel=null,timer;
  const strip=button(bar,"sa-live","",()=>open());
  strip.hidden=true;
  function paint(){
    const r=live.current;
    strip.hidden=!r;
    if(r)strip.textContent="实时 DPS · "+r.name+" · "+status(r)+"   ›";
  }
  function close(){
    clearInterval(timer);
    if(panel){panel.close();panel.remove();panel=null}
  }
  function sync(){
    clearInterval(timer);
    paint();
    timer=setInterval(paint,400);
  }
  function open(){
    const r=live.current;
    if(!r||panel)return;
    const dialog=panel=node(document.body,"dialog","sa-report sa-validation");
    dialog.setAttribute("aria-label","实时 DPS 验证");
    const dismiss=()=>{close();sync()};
    dialog.oncancel=e=>{e.preventDefault();dismiss()};
    dialog.onkeydown=e=>{
      e.stopPropagation();
      if(e.key==="Escape"){e.preventDefault();dismiss()}
    };
    const head=node(dialog,"div","sa-head");
    host.faces.dress(node(head,"span","sa-face"),r.focus);
    const heading=node(head,"div","sa-label");
    node(heading,"small","",r.mode+" · "+r.name);
    node(heading,"strong","","实时 DPS 验证");
    const body=node(dialog,"div","sa-body");
    const note=node(body,"p","sa-note");
    const meter=node(body,"progress","sa-meter");
    const target=node(body,"div","");
    const warning=node(body,"p","sa-note");
    const actions=node(dialog,"div","sa-actions");
    const reset=button(actions,"","结束测试",()=>{live.reset();dismiss()});
    const preview=button(actions,"sa-deep","预览编队",()=>{
      live.check(host.liveUnits());
      if(r.phase!=="ready")return;
      if(host.analyse(r.next.cells,r.next.elements).misses.length){live.fail();return}
      host.unpick();
      host.commit(Object.freeze({cells:Object.freeze(r.next.cells.slice()),elements:Object.freeze({...r.next.elements})}));
      dismiss();
      host.say("点击“使用此编队”开始变更后测试");
    });
    button(actions,"","关闭",dismiss);
    let last="";
    function update(){
      if(!panel||r!==live.current)return;
      live.check(host.liveUnits());
      const mark=status(r)+r.phase+r.note;
      if(mark===last)return;
      last=mark;
      reset.textContent=["invalid","done"].includes(r.phase)?"清除":"结束测试";
      preview.hidden=r.phase!=="ready";
      const s=r[r.phase];
      meter.hidden=!s;
      if(s){
        meter.max=s.warm<WARMUP?WARMUP:WINDOW;
        meter.value=s.warm<WARMUP?s.warm:s.seconds;
      }
      const instructions={
        before:"保持当前编队。关闭此面板，让普通战斗正常进行。",
        ready:"先预览已保存的方案，再点击“使用此编队”开始第二次测量。",
        after:"保持此编队生效，直到变更后测试完成。",
        done:"两次测量均已完成。差距用于比较实时 DPS 与预估值。",
        invalid:""
      };
      note.textContent=status(r)+" · "+(r.note||instructions[r.phase]);
      target.replaceChildren();
      for(const [key,label] of [["focus",r.name],["team","全队"]]){
        const table=node(target,"table","sa-stats");
        const header=node(table,"tr","");
        for(const x of [label,"变更前","变更后","变化"])node(header,"th","",x);
        const a=r.estimate.before[key], b=r.estimate.after[key];
        const x=dps(r.before,key),y=dps(r.after,key);
        for(const row of [["预估",fmt(a),fmt(b),pct(a,b)],["实测",fmt(x),fmt(y),pct(x,y)],["差距",pct(a,x),pct(b,y),""]]){
          const tr=node(table,"tr","");
          row.forEach((value,i)=>node(tr,"td",i===3&&value.endsWith("%")?(value.startsWith("-")?"sa-down":"sa-up"):"",value));
        }
      }
      warning.textContent=(r.changed?"等级或装备发生了变化，请将对比结果视为近似值。 ":"")+
        "每侧包含 15 秒预热和 120 秒普通战斗。FEVER、个人战和挑战不计入。结果保留至退出游戏。";
    }
    clearInterval(timer);
    update();
    timer=setInterval(()=>{paint();update()},400);
    dialog.showModal();
  }
  function offer(actions,proposal,finish){
    const existing=live.current;
    if(existing&&!["invalid","done"].includes(existing.phase)){
      node(actions,"small","","实时测试进行中");return;
    }
    const btn=button(actions,"","实时验证",()=>{
      if(host.analyse(proposal.best.cells,proposal.best.elements).misses.length){
        btn.textContent="编队已变化，请重新优化。";
        btn.disabled=true;return;
      }
      if(!host.startLive(proposal)){
        btn.textContent="请先使用当前编队";
        btn.disabled=true;return;
      }
      finish("validate");
      paint();
    });
    btn.title="用普通战斗对比变更前后的 DPS";
    if(!matches(proposal.start,host.liveUnits())){
      btn.disabled=true;
      btn.textContent="实时验证需要当前编队处于使用状态";
      btn.title="请选择“从当前编队开始”，然后重新优化";
    }
  }
  return {sync,close,open,offer};
}
