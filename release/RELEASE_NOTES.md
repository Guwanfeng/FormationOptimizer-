# v1.3.9 汉化增强版

基于 **Starlit QoL Toolkit v1.3.3** 的简体中文汉化 + 功能增强版，适配游戏 **1.3.1**。

## 下载选择

| 文件 | 用途 |
| --- | --- |
| `StarlitQoL-v1.3.9-Modloader-zh-CN.zip` | **推荐**：Starlit Archive Modloader 专用包，可与其它 Mod 共存 |
| `FormationOptimizer-zh-CN-Windows-x64.zip` | 独立启动器（`FormationOptimizer.exe` + 中文说明） |

## 本次更新（v1.3.9-zh.1）

- **从零构造 5×5 核心方阵，跳出当前编队的局部最优**：深度优化不再只以你当前摆好的编队为起点。每次运行先按终局固有强度取前 4 名主 C 候选，用游戏原生收益矩阵挑各自最强的 24 名辅助排成 5×5 核心（主 C 居中、周围乘区辅助、同属性共鸣行），再按零浪费合法性矩阵全盘扩展；快速初筛后把最优 2 套接入原有深度搜索。现有编队仍作为 DPS 下限保留，不会应用更差的方案，也没有新增开关。
- **修正终局编队桥接容量**：棋盘格数改为按角色表动态取值，修复第 286 位及以后角色被固定 285 格截断的问题。
- 其余功能（终局强度与终局全队最大伤害、自动主力前 3 候选、星球观测兜底按终局强度、灵药按终局编队全队收益分配、完整汉化与全部 QoL 自动化、允许浪费、自动 FEVER、幸运转轮默认开启等）保持不变。

## 安装

- **Modloader**：把 `StarlitQoL-v1.3.9-Modloader-zh-CN.zip` 拖进 Starlit Archive Modloader，确认启用后点 **Play with mods**。
- **独立启动器**：解压 `FormationOptimizer-zh-CN-Windows-x64.zip` 到 Steam 目录之外 → 运行 `FormationOptimizer.exe` → 复制启动选项 → 粘贴到 Steam 的 Starlit Archive 启动选项 → 通过 Steam 启动。**请取消勾选启动器的「自动更新」**，以免被上游英文版覆盖。

## 注意事项

- 使用前请备份存档。
- 灵药使用后永久生效、无法退回；「自动使用灵药」默认关闭，建议先手动「计算并分配」查看方案再应用。
- 非官方免费社区 Mod，不含任何游戏本体文件。

## 校验值（SHA-256）

独立启动器包内的 `FormationOptimizer.exe`：`ab82c1c62a376055873682b5893ae484bb3c4db2102dfced5774681319307e37`

完整校验值见 Release 附件 `SHA256SUMS.txt`。

## 链接

- 本仓库：https://github.com/Guwanfeng/FormationOptimizer-
- 原版 Mod：https://github.com/VincentPS/starlit-formation-optimizer
- Mod 加载器：https://github.com/xKittyNyaa/Starlit-Archive-Modloader
