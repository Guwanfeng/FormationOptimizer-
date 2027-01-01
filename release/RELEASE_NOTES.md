# v1.3.8 汉化增强版

基于 **Starlit QoL Toolkit v1.3.3** 的简体中文汉化 + 功能增强版，适配游戏 **1.3.1**。

## 下载选择

| 文件 | 用途 |
| --- | --- |
| `StarlitQoL-v1.3.8-Modloader-zh-CN.zip` | **推荐**：Starlit Archive Modloader 专用包，可与其它 Mod 共存 |
| `FormationOptimizer-zh-CN-Windows-x64.zip` | 独立启动器（`FormationOptimizer.exe` + 中文说明） |

## 本次更新（v1.3.8-zh.1）

- **星球观测兜底按终局固有强度**：此前按星数降序，会让星数最多的低稀有度角色一直占着观测位；现在改为按终局固有强度降序（星数仅作并列次级键），与面板说明一致。收集目标与最爱仍优先，且需拥有 ≥1 颗星。
- **灵药分配按终局最优编队算全队伤害**：计入「能力赋予类辅助把自身参考属性按能力倍率 × 覆盖率转交给目标格主 C」的收益（参考属性、装备强化、签名扩展格与覆盖率均用游戏原生公式），不再低估攻击 / 速度 / 暴击 / 全属性转交型辅助；按终局编队而非当前编队分配，不受练度影响。
- 其余功能（终局强度与终局全队最大伤害、自动主力前 3 候选、完整汉化与全部 QoL 自动化、允许浪费、自动 FEVER、幸运转轮默认开启等）保持不变。

## 安装

- **Modloader**：把 `StarlitQoL-v1.3.8-Modloader-zh-CN.zip` 拖进 Starlit Archive Modloader，确认启用后点 **Play with mods**。
- **独立启动器**：解压 `FormationOptimizer-zh-CN-Windows-x64.zip` 到 Steam 目录之外 → 运行 `FormationOptimizer.exe` → 复制启动选项 → 粘贴到 Steam 的 Starlit Archive 启动选项 → 通过 Steam 启动。**请取消勾选启动器的「自动更新」**，以免被上游英文版覆盖。

## 注意事项

- 使用前请备份存档。
- 灵药使用后永久生效、无法退回；「自动使用灵药」默认关闭，建议先手动「计算并分配」查看方案再应用。
- 非官方免费社区 Mod，不含任何游戏本体文件。

## 校验值（SHA-256）

独立启动器包内的 `FormationOptimizer.exe`：`fa4697444faeec6bf42a814a87c09da7b50604341a71107c72e8b1bdae53bfaa`

完整校验值见 Release 附件 `SHA256SUMS.txt`。

## 链接

- 本仓库：https://github.com/Guwanfeng/FormationOptimizer-
- 原版 Mod：https://github.com/VincentPS/starlit-formation-optimizer
- Mod 加载器：https://github.com/xKittyNyaa/Starlit-Archive-Modloader
