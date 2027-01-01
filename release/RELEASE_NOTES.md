# v1.4.1 汉化增强版

基于 **Starlit QoL Toolkit v1.3.3** 的中文汉化 + 功能增强版，适配游戏 **1.3.1**。

## 下载选择

| 文件 | 用途 |
| --- | --- |
| `StarlitQoL-v1.4.1-Modloader-zh-CN.zip` | **推荐**：Starlit Archive Modloader 专用包，可与其它 Mod 共存 |
| `FormationOptimizer-zh-CN-Windows-x64.zip` | 独立启动器（`FormationOptimizer.exe` + 说明） |

## 本次更新（v1.4.1-zh.1）

- **多属性角色自动切换元素**：深度优化在凑共鸣行时，多属性角色会自动切换到最合适的元素，结果摘要显示「元素自动切换 N」。
- **升级建议纳入徽章板**：量化把当前队伍的徽章与贴纸重排成更优徽章板组合能给全队带来的 DPS 增量。
- **对手搜索支持 FEVER 单独条件**：可为 FEVER 期间单独设置对手、稀有度与收藏 / 缺失条件。
- **修复后台变慢**：大量计算让出改用消息通道，游戏窗口切到后台时深度优化、升级建议、徽章板与终局计算不再明显变慢。

v1.4.0-zh.1 的内容（深度优化新搜索、升级建议与最佳主 C、阵型分享码、徽章板构建器修正、对手搜索增强、自动天使）均已包含在本包中。

## 安装

- **Modloader**：把 `StarlitQoL-v1.4.1-Modloader-zh-CN.zip` 拖进 Starlit Archive Modloader，确认启用后点 **Play with mods**。
- **独立启动器**：解压 `FormationOptimizer-zh-CN-Windows-x64.zip` 到 Steam 目录之外 → 运行 `FormationOptimizer.exe` → 复制启动选项 → 粘贴到 Steam 的 Starlit Archive 启动选项 → 通过 Steam 启动。**请取消勾选启动器的「自动更新」**，以免被上游英文版覆盖。

## 注意事项

- 使用前请备份存档。
- 灵药使用后永久生效、无法退回；「自动使用灵药」默认关闭，建议先手动「计算并分配」查看方案再应用。
- 非官方免费社区 Mod，不含任何游戏本体文件。

## 校验值（SHA-256）

独立启动器包内的 `FormationOptimizer.exe`：`9e8cfbacb0e8859178ae54472a824d25fe259cee96a4e08b2fb613454132be45`

完整校验值见 Release 附件 `SHA256SUMS.txt`。

## 链接

- 本仓库：https://github.com/Guwanfeng/FormationOptimizer-
- 原版 Mod：https://github.com/VincentPS/starlit-formation-optimizer
- Mod 加载器：https://github.com/xKittyNyaa/Starlit-Archive-Modloader
