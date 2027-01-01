# v1.3.6 汉化增强版

基于 **Starlit QoL Toolkit v1.3.3** 的简体中文汉化 + 功能增强版，适配游戏 **1.3.1**。

## 下载选择

| 文件 | 用途 |
| --- | --- |
| `StarlitQoL-v1.3.6-Modloader-zh-CN.zip` | **推荐**：Starlit Archive Modloader 专用包，可与其它 Mod 共存 |
| `FormationOptimizer-zh-CN-Windows-x64.zip` | 独立启动器（`FormationOptimizer.exe` + 中文说明） |

## 本次更新（v1.3.6-zh.1）

- **终局主 C / 自动主力不再受练度影响**：角色「终局固有强度」= Lv 999 + 天顶升星面板 + 各自最优 Q7 装备模板，使用游戏自带的无支援单体估算；**徽章板、星图、房间、灵药、最爱、收藏、成就、卫星、队友支援与站位全部不计入**。真实存档下前 10 名恰好是讨伐队的 10 位天使，换徽章板或收藏不会再让主 C 在莉拉 / 罗莎之间跳变。
- **编队优化更稳定**：自动主力改为按终局固有强度取前 2 名搜索并验证；搜索噪声按轮数确定性生成，重复搜索可复现；严格的 15 次采样 + 追加 10 次留样双 DPS 保护继续保留，防止大幅掉伤害。
- **灵药规划加速**：按终局固有强度的真实边际增量贪心分配，不再反复模拟全队战斗，也不再受练度影响。
- **完整汉化**与其余功能（允许浪费、自动 FEVER、幸运转轮默认开启、自动刷房间访客、自动主力、资源按终局强度培养、QoL 自动化面板等）保持不变。

## 安装

- **Modloader**：把 `StarlitQoL-v1.3.6-Modloader-zh-CN.zip` 拖进 Starlit Archive Modloader，确认启用后点 **Play with mods**。
- **独立启动器**：解压 `FormationOptimizer-zh-CN-Windows-x64.zip` 到 Steam 目录之外 → 运行 `FormationOptimizer.exe` → 复制启动选项 → 粘贴到 Steam 的 Starlit Archive 启动选项 → 通过 Steam 启动。**请取消勾选启动器的「自动更新」**，以免被上游英文版覆盖。

## 注意事项

- 使用前请备份存档。
- 灵药使用后永久生效、无法退回；「自动使用灵药」默认关闭，建议先手动「计算并分配」查看方案再应用。
- 非官方免费社区 Mod，不含任何游戏本体文件。

## 校验值（SHA-256）

独立启动器包内的 `FormationOptimizer.exe`：`982fd9f828a09bae918a5e68a032528a7f4ee407312d231d34b08c4453a045a6`

完整校验值见 Release 附件 `SHA256SUMS.txt`。

## 链接

- 本仓库：https://github.com/Guwanfeng/FormationOptimizer-
- 原版 Mod：https://github.com/VincentPS/starlit-formation-optimizer
- Mod 加载器：https://github.com/xKittyNyaa/Starlit-Archive-Modloader
