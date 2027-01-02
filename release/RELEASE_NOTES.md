# v1.4.4 汉化增强版

基于 **Starlit QoL Toolkit v1.3.3** 的中文汉化 + 功能增强版，适配游戏 **1.3.1**。

## 下载选择

| 文件 | 用途 |
| --- | --- |
| `StarlitQoL-v1.4.4-Modloader-zh-CN.zip` | **推荐**：Starlit Archive Modloader 专用包，可与其它 Mod 共存 |
| `FormationOptimizer-zh-CN-Windows-x64.zip` | 独立启动器（`FormationOptimizer.exe` + 说明） |

## 本次更新（v1.4.4-zh.1）

- **深度优化 · 原版全盘爬坡 + 5×5 真实阵列跳跃**：全盘全局扫描与 5×5 整块移动合并进深度优化；5×5 探测同时参考草稿与存档现用编队，从空白开始也能发现已验证的强阵列并作为种子，不自动覆盖当前阵型。
- **修复打分致盲**：目标分改为「真实全队 + 去离群全队」混合，单核爆炸阵列的提升不再被去离群抹掉；保护仍按真实全队总伤。
- **真存档实测**：从空白开始跑到 `3.7564e37`，为现用编队的 1.50 倍，全部保护校验通过；原版同条件为 `1.64e29`。
- **无方案原因提示**（v1.4.3 保留）：弹窗说明伤害主要来源、保护拦下数与最强 5×5 孤立伤害。

v1.4.1-zh.1 的内容（多属性元素自动切换、升级建议纳入徽章板、FEVER 单独条件、后台变慢修复）与 v1.4.0 的全部功能均已包含在本包中。

## 安装

- **Modloader**：把 `StarlitQoL-v1.4.4-Modloader-zh-CN.zip` 拖进 Starlit Archive Modloader，确认启用后点 **Play with mods**。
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
