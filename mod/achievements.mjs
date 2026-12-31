// Compare existing records only. Never activate achievements or request a stats write.
export async function inspectAchievements(api,local){
  const status=await api.steamAchievementStatus();
  if(status?.profileMismatch)return "Steam 账号不匹配，请检查当前使用的档案。";
  if(!status?.ready||!status.steamId)return "Steam 离线或不可用。";
  const remote=await api.steamReadAchievements(status.steamId);
  if(!remote?.ok||remote.steamId!==status.steamId||!Array.isArray(remote.ids))
    return "无法读取 Steam 成就，请稍后再试。";
  const ids=new Set(remote.ids), missing=local.filter(x=>!ids.has(x));
  return "本地 "+local.length+" 个成就中，Steam 已记录 "+(local.length-missing.length)+" 个；Steam 成就总数 "+ids.size+" 个。"+
    (missing.length?" 缺失："+missing.slice(0,4).join(", "):"");
}
