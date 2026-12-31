# v1.3.4 汉化增强版

基于 **Starlit QoL Toolkit v1.3.3** 的简体中文汉化 + 功能增强版，适配游戏 **1.3.1**。

## 下载选择

| 文件 | 用途 |
| --- | --- |
| `StarlitQoL-v1.3.4-Modloader-zh-CN.zip` | **推荐**：Starlit Archive Modloader 专用包，可与其它 Mod 共存 |
| `FormationOptimizer-zh-CN-Windows-x64.zip` | 独立启动器（`FormationOptimizer.exe` + 中文说明） |

## 本次适配（v1.3.4-zh.1）

- 适配游戏 **1.3.1**（`gameVersion: 1.3.1`）：游戏 1.3.1 更新了 `runtime.js`、`equipment-combat.js` 等文件，Modloader 包内的覆盖文件已基于 1.3.1 重新生成并重新应用注入规则，通过加载测试。
- 功能无改动（与 v1.3.3-zh.1 同日更新 2 相同）；独立启动器 `FormationOptimizer.exe` 未变（04d572974870…），可直接用于 1.3.1。

## 本次内容

- **完整汉化**：启动器 + 游戏内全部 Mod 界面与提示，术语对齐官方简中。
- **新开关**：允许浪费（默认关）、自动 FEVER（默认开）、幸运转轮默认开启（选择会被记住）。
- **资源按终局伤害培养**：编队优化器不再评估「终局编队」，始终按当前实际阵容与属性（含当前收藏加成）计算；QoL 自动化改为按终局培养状态（Lv 999 + 升星面板 + 各自最佳 Q7 装备模板 + 当前灵药 / 最爱时间 / 收藏）模拟出的全队伤害，统一分配灵药、最爱、房间（铭牌 / CD）、星球观测、收集目标与抽取伙伴。
- **QoL 自动化面板**：抽取伙伴、设置最爱、收集目标（缺专属优先，该部位已有 Q6 装备则不再算缺专属；其次低稀有度优先；自动修复游戏把目标重置为「仅收集装备」的问题）、布置房间、观测星球、自动刷房间访客（默认开：整轮只打开一次房间，依次记录缺失的访客画面后关闭）、全员推荐装备、分解装备、自动使用灵药（默认关；按终局培养口径模拟全队伤害分配）。

## 本次修复（同日更新）

- **QoL 自动化面板**：修复顶部一直显示「正在计算终局伤害…」（最爱时间每秒变化导致反复重算）；面板可直接关闭（再点「自动化」、点标题右侧「关闭」、点面板外或按 Esc），关闭不影响后台自动化。
- **幸运转轮**：默认开启后，直接点「幸运转轮」按钮仍会立刻开始幸运转轮搜索（已选对手则同时要求对手与幸运转轮匹配）；搜索中点击才是开关。

## 本次修复（同日更新 2）

- **幸运转轮开关**：改为纯模式开关——只切换模式（默认开、会记住），不会自己开始搜索；按「搜索」开始，搜索中切换立即生效；开关显示始终与实际状态一致。

## 安装

- **Modloader**：把 `StarlitQoL-v1.3.4-Modloader-zh-CN.zip` 拖进 Starlit Archive Modloader，确认启用后点 **Play with mods**。
- **独立启动器**：解压 `FormationOptimizer-zh-CN-Windows-x64.zip` 到 Steam 目录之外 → 运行 `FormationOptimizer.exe` → 复制启动选项 → 粘贴到 Steam 的 Starlit Archive 启动选项 → 通过 Steam 启动。**请取消勾选启动器的「自动更新」**，以免被上游英文版覆盖。

## 注意事项

- 使用前请备份存档。
- 灵药使用后永久生效、无法退回；「自动使用灵药」默认关闭，建议先手动「计算并分配」查看方案再应用。
- 非官方免费社区 Mod，不含任何游戏本体文件。

## 校验值（SHA-256）

独立启动器包内的 `FormationOptimizer.exe`：`04d5729748702493ea6e53a84601cfcd79266757428d8d30a449ef2954f4c183`

完整校验值见 Release 附件 `SHA256SUMS.txt`。

## 链接

- 本仓库：https://github.com/Guwanfeng/FormationOptimizer-
- 原版 Mod：https://github.com/VincentPS/starlit-formation-optimizer
- Mod 加载器：https://github.com/xKittyNyaa/Starlit-Archive-Modloader
