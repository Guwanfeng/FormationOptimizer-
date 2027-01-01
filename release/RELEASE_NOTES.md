# v1.4.0 汉化增强版

基于 **Starlit QoL Toolkit v1.3.3** 的中文汉化 + 功能增强版，适配游戏 **1.3.1**。

## 下载选择

| 文件 | 用途 |
| --- | --- |
| `StarlitQoL-v1.4.0-Modloader-zh-CN.zip` | **推荐**：Starlit Archive Modloader 专用包，可与其它 Mod 共存 |
| `FormationOptimizer-zh-CN-Windows-x64.zip` | 独立启动器（`FormationOptimizer.exe` + 说明） |

## 本次更新（v1.4.0-zh.1）

- **深度优化新搜索**：常用目标改为围绕主 C 从零组建新小组，用游戏真实模拟器反复改进（Turbo 约 2 分钟、关闭约 10 分钟，增益不足 2% 提前结束）；当前编队仅作 DPS 下限与对比，空棋盘也可用。
- **升级建议 / 最佳主 C**：编队界面量化等级 999、专属装备、Q7 模板、天顶之露对全队 DPS 的增量，并给出把辅助挪到主 C 旁的建议；最佳主 C 在统一条件下横向比较所有角色（当前可用天顶 / 终局全员天顶两种口径）。
- **阵型分享码**：编队界面「分享码」按钮复制 `SQT1-…` 短码，或粘贴他人短码预览载入；只含角色、位置与元素，带校验，缺角色自动留空，载入可撤销。
- **徽章板构建器修正**：同时评估强化增益者的支援价值（Ability / All stats 板不再给出远差方案）；战斗中掉落 pin 不再中断构建。
- **对手搜索增强**：稀有度多选（C/UC/R/SR/LR，支持重复 / 幸运转轮）、动态跟随「收藏目标」、「缺失物品」跳过已集齐角色、特殊角色灰显并提示先设为收藏目标。
- **自动天使**：新增「谁最接近？」显示最接近击败全部 10 位天使的角色及所差伤害；能击败全部天使的角色按最强者优先出战。
- **签名宝石隐藏覆盖（1.4.3）** 与 **百分比 / 大数格式修复**。
- 全量回归测试全部通过。

## 安装

- **Modloader**：把 `StarlitQoL-v1.4.0-Modloader-zh-CN.zip` 拖进 Starlit Archive Modloader，确认启用后点 **Play with mods**。
- **独立启动器**：解压 `FormationOptimizer-zh-CN-Windows-x64.zip` 到 Steam 目录之外 → 运行 `FormationOptimizer.exe` → 复制启动选项 → 粘贴到 Steam 的 Starlit Archive 启动选项 → 通过 Steam 启动。**请取消勾选启动器的「自动更新」**，以免被上游英文版覆盖。

## 注意事项

- 使用前请备份存档。
- 灵药使用后永久生效、无法退回；「自动使用灵药」默认关闭，建议先手动「计算并分配」查看方案再应用。
- 非官方免费社区 Mod，不含任何游戏本体文件。

## 校验值（SHA-256）

独立启动器包内的 `FormationOptimizer.exe`：`f98c8bf3ec59483674e0f6fb2ec40006da51c6e564c822cf7e57b77b32006e1e`

完整校验值见 Release 附件 `SHA256SUMS.txt`。

## 链接

- 本仓库：https://github.com/Guwanfeng/FormationOptimizer-
- 原版 Mod：https://github.com/VincentPS/starlit-formation-optimizer
- Mod 加载器：https://github.com/xKittyNyaa/Starlit-Archive-Modloader
