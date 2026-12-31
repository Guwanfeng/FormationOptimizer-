# v1.3.3 汉化增强版

基于 **Starlit QoL Toolkit v1.3.3** 的简体中文汉化 + 功能增强版首个发布。

## 下载选择

| 文件 | 用途 |
| --- | --- |
| `StarlitQoL-v1.3.3-Modloader-zh-CN.zip` | **推荐**：Starlit Archive Modloader 专用包，可与其它 Mod 共存 |
| `FormationOptimizer-zh-CN-Windows-x64.zip` | 独立启动器（`FormationOptimizer.exe` + 中文说明） |

## 本次内容

- **完整汉化**：启动器 + 游戏内全部 Mod 界面与提示，术语对齐官方简中。
- **新开关**：允许浪费（默认关）、自动 FEVER（默认开）、终局面板（默认关）、保留收藏（默认关）。
- **终局面板**：在「当前属性 ⇄ 终局状态」之间切换。终局状态按等级 999、「迈向天顶」等升星后的基础面板、以及每个角色各自的最佳 Q7 装备模板（专属 + 3 条满额特效，无专属 4 条满额特效，词缀全满）评估；默认清空灵药与收藏类加成，打开「保留收藏」则保留你当前的收藏品、星球、房间、徽章、成就和卫星加成。
- **QoL 自动化面板**：抽取伙伴、设置最爱、收集目标（缺专属优先，该部位已有 Q6 装备则不再算缺专属；其次低稀有度优先；自动修复游戏把目标重置为「仅收集装备」的问题）、布置房间、观测星球、全员推荐装备、分解装备、自动使用灵药（默认关，三种评估模式：当前 / Lv 999 / Lv 999 + 最佳装备）。排序与灵药评估统一改用升星面板 + 最佳 Q7 装备模板（终局模板战力）。

## 安装

- **Modloader**：把 `StarlitQoL-v1.3.3-Modloader-zh-CN.zip` 拖进 Starlit Archive Modloader，确认启用后点 **Play with mods**。
- **独立启动器**：解压 `FormationOptimizer-zh-CN-Windows-x64.zip` 到 Steam 目录之外 → 运行 `FormationOptimizer.exe` → 复制启动选项 → 粘贴到 Steam 的 Starlit Archive 启动选项 → 通过 Steam 启动。**请取消勾选启动器的「自动更新」**，以免被上游英文版覆盖。

## 注意事项

- 使用前请备份存档。
- 灵药使用后永久生效、无法退回；「自动使用灵药」默认关闭，建议先手动「计算并分配」查看方案再应用。
- 非官方免费社区 Mod，不含任何游戏本体文件。

## 校验值（SHA-256）

独立启动器包内的 `FormationOptimizer.exe`：`8694c39f392471754d668ad916ba31296883862c68c364bf833ecdc262369c32`

完整校验值见 Release 附件 `SHA256SUMS.txt`。

## 链接

- 本仓库：https://github.com/Guwanfeng/FormationOptimizer-
- 原版 Mod：https://github.com/VincentPS/starlit-formation-optimizer
- Mod 加载器：https://github.com/xKittyNyaa/Starlit-Archive-Modloader
