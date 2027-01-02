# v1.4.5 汉化增强版

基于 **Starlit QoL Toolkit v1.3.3** 的中文汉化 + 功能增强版，适配游戏 **1.3.1**。

## 下载选择

| 文件 | 用途 |
| --- | --- |
| `StarlitQoL-v1.4.5-Modloader-zh-CN.zip` | **推荐**：Starlit Archive Modloader 专用包，可与其它 Mod 共存 |
| `FormationOptimizer-zh-CN-Windows-x64.zip` | 独立启动器（`FormationOptimizer.exe` + 说明） |

## 本次更新（v1.4.5-zh.1）

- **自动奥义**：突破第 45 封印解锁「奥義」计量条后，计量条上方会出现「自动奥义」开关（默认开、记住选择）。充满时自动按下并按转轮默认顺位（上次使用 → 使用最多 → 初始伙伴）安排释放；挑战 / FEVER / 演出 / 弹窗期间不会触发，手动打开转轮时不抢选。战斗、掉落与存档仍全部走游戏自带流程。

v1.4.4-zh.1 的全部内容（原版全盘爬坡 + 5×5 真实阵列跳跃、混合打分、真存档实测 `3.7564e37` 为现用编队 1.50 倍、无方案原因提示）均已包含在本包中。

## 安装

- **Modloader**：把 `StarlitQoL-v1.4.5-Modloader-zh-CN.zip` 拖进 Starlit Archive Modloader，确认启用后点 **Play with mods**。
- **独立启动器**：解压 `FormationOptimizer-zh-CN-Windows-x64.zip` 到 Steam 目录之外 → 运行 `FormationOptimizer.exe` → 复制启动选项 → 粘贴到 Steam 的 Starlit Archive 启动选项 → 通过 Steam 启动。**请取消勾选启动器的「自动更新」**，以免被上游英文版覆盖。

## 注意事项

- 使用前请备份存档。
- 灵药使用后永久生效、无法退回；「自动使用灵药」默认关闭，建议先手动「计算并分配」查看方案再应用。
- 非官方免费社区 Mod，不含任何游戏本体文件。

## 校验值（SHA-256）

独立启动器包内的 `FormationOptimizer.exe`：`dbf5c0e21b888f8d347aa342c4b28dea34bc31056bffc8362102785ec64b3cfe`

完整校验值见 Release 附件 `SHA256SUMS.txt`。

## 链接

- 本仓库：https://github.com/Guwanfeng/FormationOptimizer-
- 上游原版：https://github.com/VincentPS/starlit-formation-optimizer
