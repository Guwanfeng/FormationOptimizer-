export const goals=[
 ["Damage","Focus DPS","focus","Maximize the selected character’s DPS.","主力 DPS","最大化所选角色的 DPS。"],
 ["Damage","Team DPS","team","Maximize damage across the roster.","全队 DPS","最大化全队造成的总伤害。"],
 ["Damage","Balanced","balance","Equal weight for focus and team gains.","均衡","主力与全队的提升同等重要。"],
 ["Damage","Pure Hypercarry","focus","Prioritize the carry. Team DPS may drop.","极限单核","优先强化主力，全队 DPS 可能下降。"],
 ["Damage","Burst DPS","burst","Focus DPS in the first 10 seconds from a cold start.","爆发 DPS","冷启动后最初 10 秒内主力的 DPS。"],
 ["Damage","Sustained DPS","focus","Focus DPS over 240 seconds after warm-up.","持续 DPS","预热后 240 秒内主力的 DPS。"],
 ["Damage","Consistent Damage","steady","Improve the weakest quarter of 10-second windows.","稳定伤害","提升 10 秒窗口中表现最差的四分之一。"],
 ["Stats","Focus Attack","attack","Average attack during combat.","主力攻击","战斗中的平均攻击力。"],
 ["Stats","Focus Speed","speed","Average attacks per second.","主力速度","平均每秒攻击次数。"],
 ["Stats","Focus Crit Rate","crit","Average critical chance, capped at 100%.","主力暴击率","平均暴击率，上限 100%。"],
 ["Stats","Focus Crit Damage","critHit","Average damage per critical strike.","主力暴击伤害","每次暴击的平均伤害。"],
 ["Stats","Max Single Hit","peak","Average largest direct strike per simulation.","最高单次伤害","每次模拟中最大单次直接攻击的平均值。"],
 ["Support","Buff Uptime","uptime","Time with at least one active allied buff.","增益覆盖率","至少有一个友方增益生效的时间占比。"],
 ["Support","Buff Stacking","stacks","Average active allied effects on the focus.","增益层数","主力身上生效的友方效果平均数量。"],
 ["Support","Ability Potency","potency","Average trait potency bonus on the focus.","能力效果量","主力获得的能力效果量加成平均值。"],
 ["Support","Mutual Links","pairs","Reward reciprocal pairs and their benefit to each ally.","互助链接","奖励互相加成的角色对及其对双方的收益。"],
 ["Support","Support Network","network","Active two-step support paths to the focus.","支援网络","通向主力的生效两步支援路径。"],
 ["Support","Elemental Resonance","rows","Maximize the number of resonant rows.","属性共鸣","最大化产生共鸣的行数。"],
 ["Support","Zero Waste","repair","Repair missed targets with the fewest moves.","零浪费","用最少的移动修复落空的目标。"],
 ["Advanced","Weakest Link","weak","Raise the lowest individual DPS on the team.","最弱一环","提高全队中个人 DPS 最低的角色。"],
 ["Advanced","Signature Synergy","signature","Extra team DPS compared with signatures disabled.","签名铭牌协同","与卸下签名铭牌相比多出的全队 DPS。"],
 ["Advanced","Dual Carry","dual","Balance the relative gains of two characters.","双主力","平衡两名角色的相对提升。"],
 ["Advanced","Custom","custom","Set weights and protection rules for your build.","自定义","为你的阵容自行设定权重和保护规则。"]
];
export const goalLabel=Object.fromEntries(goals.map(([,m,,,zh])=>[m,zh]));
export const goalDesc=Object.fromEntries(goals.map(([,m,,,_,zh])=>[m,zh]));
export const groupLabel={Damage:"伤害",Stats:"属性",Support:"支援",Advanced:"高级"};
export const keys=Object.fromEntries(goals.map(([,m,k])=>[m,k]));
export const labels={points:"链接分",pairs:"互助对数",covered:"已链接角色",arrows:"成对箭头",attack:"攻击",speed:"每秒攻击",crit:"暴击率",critMult:"暴击倍率",critHit:"暴击伤害",peak:"最高单次伤害",uptime:"增益覆盖率",stacks:"增益层数",potency:"能力效果量",rows:"共鸣行数",network:"支援路径",weak:"最低 DPS",burst:"开场 DPS",steady:"低谷窗口 DPS",signature:"签名铭牌 DPS 增益",focus:"主力 DPS",team:"全队 DPS"};
export const defaultWeights={attack:50,speed:30,crit:30,critMult:30,uptime:20,potency:10,rows:10,focus:50,team:20};
export const requiresProbe=mode=>["attack","speed","crit","critHit","peak","uptime","stacks","potency","network","burst","steady","custom"].includes(keys[mode]);
export function ratio(x,y){
  if(x===y)return 1;
  return 1+(x-y)/Math.max(1,Math.abs(y));
}
export function objective(board,x,y){
  const k=keys[board.mode]||"balance";
  if(k==="pairs")return ratio(x.points+x.covered/(x.roster+1),y.points+y.covered/(y.roster+1));
  if(k==="repair")return 1;
  if(k==="balance")return (ratio(x.focus,y.focus)+ratio(x.team,y.team))/2;
  if(k==="dual"){
    const share=(board.share??70)/100;
    return share*ratio(x.focus,y.focus)+(1-share)*ratio(x.second,y.second);
  }
  if(k==="custom"){
    let score=0,total=0;
    for(const [key,w] of Object.entries(board.weights||defaultWeights)){
      if(!(w>0))continue;
      score+=w*(x[key]-y[key])/Math.max(key==="rows"?1:Math.max(1,Math.abs(y[key])),["crit","uptime","potency"].includes(key)?10:1);
      total+=w;
    }
    return total?1+score/total:1;
  }
  return ratio(x[k],y[k]);
}
export function safeguards(board){
  if(board.mode==="Pure Hypercarry")return ["focus"];
  if(board.mode==="Custom")return [...(board.keepFocus!==false?["focus"]:[]),...(board.keepTeam!==false?["team"]:[])];
  if(board.mode==="Dual Carry")return ["team"];
  return ["focus","team"];
}
export function validBuild(board,x,y){
  return (board.mode!=="Custom"||(!board.keepRows||x.rows>=y.rows)&&(!board.capCrit||x.crit>=99.999999));
}
export function metricsFor(board){
  const k=keys[board.mode];
  if(k==="pairs")return ["points","pairs","arrows","covered"];
  if(k==="dual")return ["second"];
  if(k==="custom")return Object.keys(defaultWeights).filter(x=>!["team","focus"].includes(x)&&((board.weights||defaultWeights)[x]>0||x==="crit"&&board.capCrit||x==="rows"&&board.keepRows));
  if(k==="critHit"||k==="crit")return ["crit","critMult","critHit"];
  if(k==="peak")return ["peak","critHit","critMult"];
  return k&&labels[k]&&!["team","focus"].includes(k)?[k]:[];
}
export function turboBias(board,type){
  const k=keys[board.mode];
  const stat=type?.startsWith("crit_mult")?"critMult":type?.startsWith("crit")?"crit":type?.startsWith("speed")?"speed":type?.startsWith("attack")?"attack":type==="trait_potency_add"?"potency":"all";
  if(k==="custom")return .25+((board.weights||defaultWeights)[stat]??25)/25;
  if(["critHit","peak"].includes(k))return ["attack","critMult"].includes(stat)?4:.4;
  if(["attack","speed","crit","potency"].includes(k))return k===stat?6:stat==="all"?2:.25;
  return 1;
}
export function makeProbe(id,seconds,network){
  let map,warm,values;
  const samples=[];
  function reset(){
    values={attack:0,speed:0,crit:0,critMult:0,uptime:0,stacks:0,potency:0,network:0,
      burst:0,critical:0,crits:0,peak:0,windows:Array(Math.floor(seconds/10)).fill(0)};
  }
  reset();
  function allies(u,ms){return (u?.activeBuffs||[]).filter(b=>b.sourceId&&b.sourceId!==u.id&&b.expiresAt>ms)}
  return {
    id,
    attach(units,delay){map=new Map(units.map(u=>[u.id,u]));warm=delay},
    observe(u,ms){
      if(ms<=warm*1000)return;
      const v=values,b=allies(u,ms);
      v.attack+=u.currentAttack;v.speed+=u.currentSpeed/1000;v.crit+=u.currentCritRate;
      v.critMult+=u.currentCritMult;v.potency+=u.traitPotencyBonus||0;
      v.uptime+=b.length?100:0;v.stacks+=b.length;
      if(network)for(const source of new Set(b.map(x=>x.sourceId))){
        v.network+=new Set(allies(map.get(source),ms).map(x=>x.sourceId).filter(x=>x!==id)).size;
      }
    },
    damage(amount,ms){
      if(ms<=10000)values.burst+=amount/10;
      const index=Math.floor((ms/1000-warm-1)/10);
      if(index>=0&&index<values.windows.length)values.windows[index]+=amount/10;
    },
    hit(ms,trace,one,plain,critical,follow){
      if(ms<=warm*1000)return;
      for(const [normal,crit,more,extra,weight] of trace){
        values.peak=Math.max(values.peak,one*weight*Math.max(normal?plain:0,crit?critical:0,more?plain*follow:0,extra?critical*follow:0));
        values.critical+=one*weight*critical*(crit+extra*follow);
        values.crits+=crit+extra;
      }
    },
    finish(){
      const v=values,stats={};
      for(const k of ["attack","speed","crit","critMult","uptime","stacks","potency","network"])stats[k]=v[k]/seconds;
      const low=v.windows.sort((a,b)=>a-b).slice(0,Math.ceil(v.windows.length/4));
      samples.push({...stats,peak:v.peak,burst:v.burst,critHit:v.crits?v.critical/v.crits:0,
        steady:low.reduce((a,b)=>a+b,0)/low.length});
      reset();
    },
    read(n){
      if(samples.length!==n)throw Error("Simulation metrics unavailable");
      return Object.fromEntries(Object.keys(samples[0]).map(k=>[k,samples.reduce((a,x)=>a+x[k],0)/n]));
    }
  };
}
