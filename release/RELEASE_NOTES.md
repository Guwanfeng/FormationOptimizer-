# v1.3.7 汉化增强版

基于 **Starlit QoL Toolkit v1.3.3** 的简体中文汉化 + 功能增强版，适配游戏 **1.3.1**。

## 下载选择

| 文件 | 用途 |
| --- | --- |
| `StarlitQoL-v1.3.7-Modloader-zh-CN.zip` | **推荐**：Starlit Archive Modloader 专用包，可与其它 Mod 共存 |
| `FormationOptimizer-zh-CN-Windows-x64.zip` | 独立启动器（`FormationOptimizer.exe` + 中文说明） |

## 本次更新（v1.3.7-zh.1）

- **终局强度补回「自身能力 + 最佳共鸣」**：角色「终局固有强度」= Lv 999 + 天顶升星面板 + 各自最优 Q7 装备模板 + **自身能力（Q7 放大 + 实际覆盖率）** + **最佳可用元素共鸣**（属性切换按最优、光可通配任意共鸣行）；队友支援、徽章板、星图、房间、灵药、最爱、收藏、成就、卫星与当前站位仍全部不计入。自身 ATK ×2.6 的卡尔米妮娅（天顶 ×4.2）现在稳居终局主 C，不再被裸面板更高的芙尔吉娅盖过。
- **终局全队最大伤害（含编队，真实模拟）**：不再只用单人解析估算报数——首次进入游戏后由游戏真实模拟器在「终局卡池」（全员 Lv 999 天顶面板 + 最佳 Q7 模板、清空收藏与练度）上搜索最优编队（主 C / 副 C、站位、属性切换与共鸣），面板显示终局全队最大伤害与终局主 C，编队本身不展示，结果按角色与天顶面板缓存，重开游戏秒出。
- **当前卡池自动主力扩容**：自动主力候选从固有强度前 2 名扩到前 3 名，覆盖主 C 与副 C；编队优化仍包含元素切换、共鸣行与真实模拟双 DPS 校验。
- **灵药规划加速**：按终局固有强度的真实边际增量贪心分配，不再反复模拟全队战斗，也不再受练度影响。
- **完整汉化**与其余功能（允许浪费、自动 FEVER、幸运转轮默认开启、自动刷房间访客、自动主力、资源按终局强度培养、QoL 自动化面板等）保持不变。

## 安装

- **Modloader**：把 `StarlitQoL-v1.3.7-Modloader-zh-CN.zip` 拖进 Starlit Archive Modloader，确认启用后点 **Play with mods**。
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
