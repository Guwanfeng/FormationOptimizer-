<div align="center">

# Starlit QoL Toolkit · 汉化增强版

**《Starlit Archive: Idle Collector》免费中文社区 Mod**  
完整简体中文 · 深度编队优化 · 一键自动化

[![Version](https://img.shields.io/github/v/release/Guwanfeng/FormationOptimizer-?label=version&color=d9a441)](https://github.com/Guwanfeng/FormationOptimizer-/releases/latest)
[![Downloads](https://img.shields.io/github/downloads/Guwanfeng/FormationOptimizer-/total?label=downloads&color=8b7fd6)](https://github.com/Guwanfeng/FormationOptimizer-/releases/latest)
![Game version](https://img.shields.io/badge/game-1.3.0-4aa37c)
![Platform](https://img.shields.io/badge/platform-Windows%20x64-4c9fd8)
[![Based on](https://img.shields.io/badge/based_on-Starlit%20QoL%20Toolkit%20v1.3.3-d9a441)](https://github.com/VincentPS/starlit-formation-optimizer)

[**下载与安装**](#下载与安装) · [**新增功能**](#与上游原版相比) · [**QoL 自动化**](#qol-自动化) · [**常见问题**](#常见问题) · [**致谢**](#致谢与声明)

</div>

---

## 这是什么

这是 [Starlit QoL Toolkit](https://github.com/VincentPS/starlit-formation-optimizer)（原 Formation Optimizer）v1.3.3 的 **简体中文汉化 + 功能增强版**。它保留原版全部功能，并额外加入一组可开关的小功能（含 **终局面板**）和一个 **QoL 自动化** 面板。

> [!IMPORTANT]
> **使用前请先备份存档。** 本 Mod 是免费、非官方的社区作品，不受游戏开发者支持；游戏更新可能导致 Mod 暂时失效。  
> 自动化全部可以逐项关闭，也可以只用汉化、不使用任何自动化。

提供两种安装方式（**二选一**，两者使用同一份游戏存档）：

| 方式 | 适合谁 | 说明 |
| --- | --- | --- |
| **Starlit Archive Modloader** | 想同时用其他 Mod（如 Reforge Plus） | 解压/拖入即可，不改 Steam 启动选项 |
| **独立启动器（FormationOptimizer.exe）** | 只用这一个 Mod | 通过 Steam 启动选项挂载，无需安装 Modloader |

---

## 与上游原版相比

| 项目 | 说明 |
| --- | --- |
| **完整简体中文** | 启动器窗口、游戏内全部 Mod 界面与提示均已汉化；术语与游戏官方简体中文保持一致（灵药、铭牌、秘宝、秘迹、徽章、贴纸、CD 等） |
| **允许浪费**（开关，默认关） | 编队界面「深度优化」工具条新增。开启后接受带「浪费的对象」的站位并显示「浪费 N」，在少浪费与更高 DPS 之间取舍；关闭时仍只接受零浪费方案 |
| **自动 FEVER**（开关，默认开） | 普通战斗界面 FEVER 计量条上方新增。计量条充满且游戏允许发动时自动按下，效果与手动点击完全相同（6 场掉落 ×100、伤害 ×3）；FEVER 未解锁、挑战模式或演出中不会触发 |
| **终局面板**（开关，默认关） | 「深度优化」工具条新增。开启后按每名角色的 **终局状态**评估编队：等级 999，使用游戏「迈向天顶」等升星后的基础面板，并穿上各自 **最佳 Q7 装备模板**（专属 + 3 条满额特效，无专属为 4 条满额特效，词缀全满）；清空灵药与临时增益，默认不计收藏品、星球、徽章、成就、卫星、铭牌与房间加成，只保留角色技能、站位与行共鸣。旁边的 **保留收藏** 开关（默认关）可改为保留当前收藏类加成 |
| **QoL 自动化面板** | 游戏主界面顶部命令区新增「自动化」按钮，包含 9 项可开关自动功能，详见下一节 |

原版所有功能（深度优化、自定义目标、徽章板构建器、自动天使、封印连破、对手搜索、实时 DPS 等）全部保留，说明见 [docs/使用说明.md](docs/使用说明.md)。

---

## 下载与安装

### 下载

| 安装包 | 用途 |
| --- | --- |
| [`StarlitQoL-v1.3.3-Modloader-zh-CN.zip`](https://github.com/Guwanfeng/FormationOptimizer-/releases/latest/download/StarlitQoL-v1.3.3-Modloader-zh-CN.zip) | **推荐** · Starlit Archive Modloader 专用（可与其它 Mod 共存） |
| [`FormationOptimizer-zh-CN-Windows-x64.zip`](https://github.com/Guwanfeng/FormationOptimizer-/releases/latest/download/FormationOptimizer-zh-CN-Windows-x64.zip) | 独立启动器（`FormationOptimizer.exe` + 中文说明） |

全部版本见 [Releases](https://github.com/Guwanfeng/FormationOptimizer-/releases)，文件校验值见 [SHA-256 校验值](#sha-256-校验值)。

### 方式 A · 使用 Starlit Archive Modloader（推荐）

需要先安装 [Starlit Archive Modloader](https://github.com/xKittyNyaa/Starlit-Archive-Modloader)（作者 [xKittyNyaa](https://github.com/xKittyNyaa)，免费开源）。

1. 完全关闭游戏。
2. 把 `StarlitQoL-v1.3.3-Modloader-zh-CN.zip` **直接拖进 Modloader 窗口**；  
   或者解压后，把 `starlit-qol-toolkit` 文件夹复制到  
   `文档\Starlit Archive Modloader\Mods\`。
3. 在 Mods 页面确认 **Starlit QoL Toolkit 编队优化器（汉化增强）** 已启用。
4. 点击 **Play with mods** 启动游戏。

> 该方式不需要也不应该再设置 Steam 启动选项；Modloader 会在启动游戏时注入 Mod，且不会修改你的游戏本体文件。
>
> 如果同时使用其他 Mod 并且文件有冲突，请在 Modloader 的加载顺序中调整位置。

### 方式 B · 使用独立启动器

1. 关闭游戏，将 `FormationOptimizer-zh-CN-Windows-x64.zip` 解压到 Steam 目录之外的任意位置（例如 `C:\Games`）。
2. 打开 `FormationOptimizer.exe`，点击 **复制启动选项**。
3. 在 Steam 中右键 **Starlit Archive → 属性 → 通用 → 启动选项**，先另存原有内容，再粘贴复制好的那一行，形如：

   ```text
   "C:\Games\FormationOptimizer\FormationOptimizer.exe" %command%
   ```

4. 关闭启动器窗口，在 Steam 中点击 **开始游戏**。首次启动会在 `%LOCALAPPDATA%` 生成约 350 MB 的本地副本（美术与音乐仍从 Steam 文件夹读取，不会改动游戏本体）。
5. 进入游戏打开 **编队**，能看到「深度优化」工具条和顶部的「自动化」按钮即安装成功。

> [!WARNING]
> **请取消勾选启动器里的「自动更新」。** 启动器内置的更新源是上游英文原版，若保持勾选，上游发布新版本时会自动下载并覆盖为英文原版。  
> 更新汉化增强版时，只需下载本仓库的新包，用新的 `FormationOptimizer.exe` 覆盖旧文件（可先关闭游戏）。

#### 备份存档

按 `Win + R` 打开 `%APPDATA%`，把以下任意存在的文件夹复制到安全位置：  
`idle-encyclopedia-game`、`starlit-archive-idle-collector`、`Starlit Archive - Idle Collector`。  
Modloader 用户还可以在 `文档\Starlit Archive Modloader\Save Backups` 中找到自动备份。

---

## QoL 自动化

游戏主界面顶部命令区新增 **自动化** 按钮，点开即可逐项开关。所有设置保存在本机浏览器存储中（`localStorage`），更新 Mod 后仍会保留。

弹窗、抽卡演出或离线结算期间，自动化会自动暂停，不会替你操作界面。

| 功能 | 默认 | 行为 |
| --- | --- | --- |
| **总开关** | 开 | 以下所有自动化的总开关 |
| **抽取伙伴** | 开 | 用掉所有可用邀请函，从候选中选择 **终局模板战力** 最高的伙伴 |
| **设置最爱** | 开 | 把终局模板战力最高的伙伴设为最爱（先于房间、星图、收集目标执行） |
| **收集目标** | 开 | 仍缺专属装备（且该部位还没有 Q6 装备）或藏品的伙伴优先；同一组内 **低稀有度优先**，再按终局模板战力排序；藏品固定顺序 **星球 → 秘宝 → 秘迹 → 徽章 → 贴纸 → 铭牌 → CD → 灯**，缺什么选什么。每 2 秒复查，**若游戏把目标重置成「仅收集装备」，会自动重新设置** |
| **布置房间** | 开 | 最爱放入中央画框（2 倍收藏速度），收集目标其次，其余按终局模板战力挂铭牌；收集目标的 CD 放入播放机并排在播放列表首位，其余 CD 填满 CD 架 |
| **观测星球** | 开 | 优先观测收集目标（需拥有其星球），否则观测最爱，再否则选星数最多且战力最高者 |
| **全员推荐装备** | 开 | 每 60 秒运行一次，与游戏内「全员推荐装备」相同的估算，逐人换上更优的武器与宝石；**不会把专属装备换成普通装备** |
| **分解装备** | 开 | 每 30 秒分解所选品质（默认 ≤Q3）及以下、未受保护的装备；已装备、已锁定、重铸中、专属与 Q7 装备不会被动；可勾选是否包含未读（NEW），默认包含。分解所得法力按角色结算 |
| **自动使用灵药** | **关** | 每 60 秒领取灵药井的灵药，库存变化或超过 10 分钟时按「模拟全队伤害最高」自动分配；也可在面板中选模式后点 **计算并分配**，查看方案再决定 **应用分配** 或 **放弃** |

### 灵药模式

| 模式 | 评估口径 |
| --- | --- |
| 当前 | 按当前等级、装备与收藏状态评估全队伤害 |
| **Lv 999**（默认） | 所有角色视为满级（999 级），并使用「迈向天顶」等升星后的基础面板，装备保持现状 |
| Lv 999 + 最佳装备 | 满级 + 升星后基础面板，并让每个角色穿上各自的最佳 Q7 装备模板（专属 + 满额特效、词缀全满）后评估 |

面板中的 **终局保留收藏加成** 开关（默认关，与终局面板共用同一设置）：开启后终局评估保留你当前的收藏品、星球、房间、徽章、成就和卫星加成；关闭则清空，只按角色自身面板和最佳装备计算。

分配方式：以游戏自带的离线战斗模拟（函数 `estimateDpsByUnit`，35 秒 × 1 次采样）为打分。对 4 种灵药（攻击、速度、暴击率、暴击倍率）依次逐轮贪心：每轮从「边际收益 × 当前 DPS」前 3 名、全队 DPS 前 2 名与能力分享型角色中最多取 6 名候选，逐一试分配全部可用数量并重新模拟全队伤害，取总伤害最高者；每种灵药最多 3 轮。

> [!CAUTION]
> **灵药使用后永久生效，无法退回。** 因此「自动使用灵药」默认关闭；手动点「计算并分配」时只会先显示方案，确认后才会真正消耗。  
> 一次完整评估需要进行多次 35 秒战斗模拟，角色较多时可能要等待数秒到十几秒，期间其他自动化会暂时暂停。

### 小提示

- **收集目标**：若你不想让它自动改动目标，关闭「收集目标」即可；关闭后不会再重设，但游戏本身「收集目标变回仅收集装备」的问题仍可能复现（需要手动重新点选）。
- **全队推荐装备 / 分解装备**：两者都在后台估算，首次运行可能要等一两秒；期间界面不阻塞。
- **自动化不会在战斗过程中**点任何按钮；所有操作只在普通主界面空闲时进行。

---

## 其他新增开关

### 终局面板（当前状态 ⇄ 终局状态）

在编队界面「深度优化」工具条上点击 **终局面板 · 开/关**（默认关），即可在「当前实际属性」与「终局状态」之间切换。开启后，优化器与模拟会把每名角色换算成终局形态：

- **等级 999**；
- **升星面板**：使用游戏「迈向天顶」等卡片升星后的基础属性与能力（即游戏里升星后的面板，而不是 Lv1 白板）；
- **最佳 Q7 装备模板**：按角色各自搜索最优 Q7 模板（游戏自带评分器打分并缓存）：
  - 有专属的角色：专属武器 / 宝石 + 3 条满额特效（共 4 条效果，遵守游戏「最多 4 条效果、专属占 1 条」的规则）
  - 无专属的装备：4 条满额特效
  - 词缀全部满值；专属件同时带满值专属加成
- 清空灵药与临时增益；
- 默认 **清空** 收藏品、星球、徽章、成就、卫星、铭牌与房间加成，只保留角色自身技能（trait）、站位与行共鸣。

工具条上的 **保留收藏 · 开/关**（默认关）与终局面板共用同一设置：如果你希望按「当前收藏 + 终局练度」评估，就把它打开，收藏品 / 星球 / 房间 / 徽章 / 成就 / 卫星加成会被保留。开启终局面板期间不显示「实战验证」（因为终局状态与当前实战必然不一致）。首次开启会在后台为每个角色计算模板，通常一两秒即可完成，结果会缓存在本机。

这样评估的是「这个角色全部拉满之后有多强」，练度和运气因素不再掩盖角色本身与阵容搭配的真实潜力。

### 终局模板战力

QoL 自动化中与排序有关的功能（抽取伙伴、设置最爱、收集目标、布置房间、观测星球）统一使用 **终局模板战力**：即按角色的升星面板 + 最佳 Q7 装备模板估算出的输出。没有专属的角色也按 4 条满额特效的无专属模板计算。进入游戏后会在后台为已拥有的角色补齐模板缓存；模板尚未就绪时会暂时回退到 Lv1 基础战力，就绪后自动切换为终局模板战力。

### 允许浪费

在「深度优化」工具条上点击 **允许浪费 · 开/关**（默认关）。开启后深度优化会接受带有「浪费的对象」的站位，并在结果中显示「浪费 N」，便于在少量浪费与更高 DPS 之间取舍；「零浪费」模式始终只接受零浪费方案。

### 自动 FEVER

在普通战斗界面 FEVER 计量条上方点击 **自动 FEVER**（默认开）。计量条充满且游戏允许发动时自动按下，效果与手动点击一致：6 场掉落 ×100、伤害 ×3。FEVER 未解锁、挑战模式计量条隐藏或正在播放演出时不会触发。

---

## 原版功能一览

保留上游 v1.3.3 的全部工具，详细说明见 **[docs/使用说明.md](docs/使用说明.md)**：

- **深度优化**：在编队界面为指定主力搜索更优站位，支持 Turbo 快速近似与多轮精细模拟；结果先进入草稿，「使用此编队」才会保存。
- **多种优化目标**：极限单核、双主力、自定义权重、互助链接、筛选、零浪费，以及爆发 / 持续 / 稳定伤害 / 最弱一环 / 签名铭牌协同等指标。
- **徽章板构建器**：对一块或全部已解锁徽章板进行「仅填充空位」或「重新分配」，支持预览、对比、应用与撤销。
- **自动天使（个人战）**：角色依次单挑卫星天使，按游戏自带预估从打得最远者开始。
- **封印连破**：挑战模式自动连续突破封印，遇到无法突破的封印时停止。
- **对手搜索**：在「跳过」旁最多选择 3 个目标对手反复匹配，支持「重复」「幸运转轮」与恶魔之门处理。
- **实时 DPS / 实时验证**：在游戏内叠层显示主力与全队 DPS，用于验证优化结果。
- **存档保护**：启动前与正常退出后自动检查存档变化并保留本地备份，支持恢复备份。
- **Steam 成就核对**：在编队界面只读对照本地成就与 Steam 客户端。

---

## 常见问题

<details>
<summary><b>安装 / 更新后没有看到新功能？</b></summary>

- **Modloader**：确认已完全退出 Modloader 后重新打开，并在 Mods 页面看到 `starlit-qol-toolkit` 已启用；再点 **Play with mods**。
- **独立启动器**：确认游戏已关闭；确认 Steam 启动选项里的路径指向新的 `FormationOptimizer.exe`；并在启动器里取消勾选「自动更新」，避免被上游英文版覆盖。
- 游戏内按 `Ctrl + F5` 或重启游戏以刷新界面缓存。

</details>

<details>
<summary><b>收集目标为什么老是变回「仅收集装备」？</b></summary>

这是游戏自身的问题。开启「收集目标」自动化后，Mod 每 2 秒复查一次，如果目标被重置或变成「仅收集装备」，会自动重新设置回来。若你手动改过目标，也会在 2 秒内被自动化改回（按本 Mod 的规则）；不想这样就在面板里关闭「收集目标」。

</details>

<details>
<summary><b>灵药分配会消耗我的库存吗？能不应用吗？</b></summary>

自动使用灵药默认**关闭**。手动点「计算并分配」只生成方案，不会立刻消耗；点「应用分配」才会真正使用，点「放弃」则不改动任何东西。灵药一旦使用无法退回，请确认方案后再应用。

</details>

<details>
<summary><b>自动分解装备会分解掉好东西吗？</b></summary>

默认只分解品质 **≤Q3** 且未受保护的装备（可在面板改为 Q1–Q6）；已装备、已锁定、重铸中、专属装备与 Q7 装备永远不会被自动分解。默认包含未读（NEW）的低品质装备，可在面板取消「含未读（NEW）」。

</details>

<details>
<summary><b>会不会封号 / 影响 Steam 成就 / 改动游戏文件？</b></summary>

本 Mod 是本地侧载工具，与上游原版机制相同：不改动 Steam 安装目录里的游戏文件，也不修改 Steam 账号数据。它只在本机加载修改后的界面与逻辑。是否使用、以及是否用于公开社区分享，请自行判断并遵守游戏社区规则。

</details>

<details>
<summary><b>Modloader 方式和独立启动器可以同时用吗？</b></summary>

不推荐同时用。两者使用同一份游戏存档，同时启用可能重复加载。请二选一；切换时关闭另一个，并清理/调整 Steam 启动选项（用 Modloader 时不要在 Steam 启动选项里保留启动器那一行）。

</details>

<details>
<summary><b>游戏更新后 Mod 失效了怎么办？</b></summary>

等待本仓库更新；若原版 Mod 更新了新版本，也可以关注 [上游仓库](https://github.com/VincentPS/starlit-formation-optimizer)。遇到 Bug 欢迎在本仓库 [Issues](https://github.com/Guwanfeng/FormationOptimizer-/issues) 反馈，并附上游戏版本、Modloader 方式和复现步骤。

</details>

---

## SHA-256 校验值

下载完成后可核对以下校验值（对应 v1.3.3-zh.1 发布包）：

| 文件 | SHA-256 |
| --- | --- |
| `FormationOptimizer-zh-CN-Windows-x64.zip` | `0a392eb587e789720284ea16084f0b46773af485f7aea42f7956df56852eb84d` |
| `StarlitQoL-v1.3.3-Modloader-zh-CN.zip` | `7b77a88a2726c66f4075ec4108e06f63a0a6f8850fcfc1b4db45fd911208a09e` |

其中独立启动器包内的 `FormationOptimizer.exe` 校验值为 `8694c39f392471754d668ad916ba31296883862c68c364bf833ecdc262369c32`。

---

## 仓库结构

```text
mod/                 游戏内 Mod 源文件（简体中文版，最终内嵌进 exe / Modloader 包）
patches/             资源注入规则（integration.json）与遥测补丁（telemetry.json）
launcher/            独立启动器 C# 源码（上游 v1.3.3）
docs/使用说明.md      完整使用说明（原版功能 + 汉化增强说明）
release/             发布包（base64 存放，由 GitHub Actions 解码并发布到 Releases）
```

> 本仓库以文本形式存放了两个发布包（`release/*.b64`），每次推送后由工作流自动解码并发布为 GitHub Release 附件，方便直接下载。

---

## 致谢与声明

- **原版 Mod**：[VincentPS/starlit-formation-optimizer](https://github.com/VincentPS/starlit-formation-optimizer)（Starlit QoL Toolkit v1.3.3，原作者 VincentPS）
- **Mod 加载器**：[xKittyNyaa/Starlit-Archive-Modloader](https://github.com/xKittyNyaa/Starlit-Archive-Modloader)（作者 xKittyNyaa）
- **游戏**：[Starlit Archive: Idle Collector](https://store.steampowered.com/app/4433840/)（Steam 商店页）
- **汉化与增强**：Guwanfeng 及本仓库贡献者

声明：

- 本 Mod 为免费、非官方的社区作品，不受游戏开发者认可、维护或支持；
- 不包含任何游戏本体文件、美术、音频或存档数据；游戏名称、美术与音乐等权利归其各自权利人所有；
- 保持免费、不含成人内容，并遵守原作者 [NOTICE](NOTICE.md) 中列出的分享条件；
- 请先备份存档后再使用，使用风险自负。

---

<div align="center">
<sub>如果觉得好用，欢迎在 Steam 评论区推荐给其他玩家 · 有问题请提 Issue</sub>
</div>
