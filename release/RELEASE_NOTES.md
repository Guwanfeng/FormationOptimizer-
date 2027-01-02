# v1.4.2 汉化增强版

基于 **Starlit QoL Toolkit v1.3.3** 的中文汉化 + 功能增强版，适配游戏 **1.3.1**。

## 下载选择

| 文件 | 用途 |
| --- | --- |
| `StarlitQoL-v1.4.2-Modloader-zh-CN.zip` | **推荐**：Starlit Archive Modloader 专用包，可与其它 Mod 共存 |
| `FormationOptimizer-zh-CN-Windows-x64.zip` | 独立启动器（`FormationOptimizer.exe` + 说明） |

## 本次更新（v1.4.2-zh.1）

- **重写「升级建议」与「最佳主 C」**：改用与上游 v1.4.7 相同的实现口径，解决此前点开等几十分钟都没有结果的问题。
  - **升级建议**：针对当前棋盘上的编队，对最核心的角色与为她们提供增益的辅助逐个试算单项升级（等级按最强角色 25 级所需法力预算、专属装备、Q7、天顶之露并尝试挪到主 C 旁边）；先用 40 秒模拟初筛，再对每类靠前的项目用 120 秒 × 5 采样复核，按全队 DPS 增量列出，可按类型筛选。实测本机存档（286 角色）约 1 分钟出结果，过程中有进度提示。
  - **最佳主 C**：在统一条件（Lv 1、平均 Q6 专属装备、每种灵药 3000、强队增益）下横向比较所有角色，可切换「当前（只计入已开放天顶的稀有度）」与「终局（假设全员可升至天顶）」；实测约 10 秒出榜，前 50 名。
  - 移除了旧的按角色选择 + 徽章板重排的「升级建议」口径（徽章板构建器仍在原位）。
- **深度优化**：重新安排每轮搜索的时间切片，设定的轮数会尽量跑满；连续两轮提升都不足 2% 才提前结束；只跑 1 轮时不再受多轮预算影响。
- **修复**：现用编队很强而草稿较弱时，「以现用编队作为保底」会让新方案全部被拒并显示「没有任何改动」。现在始终以草稿为基准搜索，最后只用校验把现用编队作为保护条件，被保护条件拦下时会给出原因而不是「无改动」。

v1.4.1-zh.1 的内容（多属性元素自动切换、升级建议纳入徽章板、FEVER 单独条件、后台变慢修复）与 v1.4.0 的全部功能均已包含在本包中。

## 安装

- **Modloader**：把 `StarlitQoL-v1.4.2-Modloader-zh-CN.zip` 拖进 Starlit Archive Modloader，确认启用后点 **Play with mods**。
- **独立启动器**：解压 `FormationOptimizer-zh-CN-Windows-x64.zip` 到 Steam 目录之外 → 运行 `FormationOptimizer.exe` → 复制启动选项 → 粘贴到 Steam 的 Starlit Archive 启动选项 → 通过 Steam 启动。**请取消勾选启动器的「自动更新」**，以免被上游英文版覆盖。

## 注意事项

- 使用前请备份存档。
- 灵药使用后永久生效、无法退回；「自动使用灵药」默认关闭，建议先手动「计算并分配」查看方案再应用。
- 非官方免费社区 Mod，不含任何游戏本体文件。升级建议与最佳主 C 的算法口径参考上游 v1.4.7（作者 VincentPS），并按本仓库的本地化与界面体系适配。

## 校验值（SHA-256）

独立启动器包内的 `FormationOptimizer.exe`：`b71515d48a287149d483eca57e74ab50cbd5dc979142ef13ed3c84edf8d3ca97`

完整校验值见 Release 附件 `SHA256SUMS.txt`。

## 链接

- 本仓库：https://github.com/Guwanfeng/FormationOptimizer-
- 上游原版：https://github.com/VincentPS/starlit-formation-optimizer
