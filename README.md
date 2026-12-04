# 万用计算器

一个聚合型计算器合集：房贷、通用贷款、退休金、单位换算、BMI 等工具按类目组织，支持搜索与快速切换。所有计算都在浏览器本地完成，账本类数据只存本地，不上传服务器。

## 已实现功能

| 类目 | 计算器 | 说明 |
| --- | --- | --- |
| 金融财务 | 房贷计算器 | 商业贷款 / 公积金 / 组合贷，等额本息与等额本金，年度还款明细与利息曲线 |
| 金融财务 | 通用贷款计算器 | 车贷、消费贷、经营贷，支持等额本息 / 等额本金 / 先息后本 |
| 金融财务 | 退休金测算器 | 按缴费基数、缴费指数、社平工资与记账利率估算基本养老金，含退休年龄敏感性对比 |
| 金融财务 | 个人所得税计算器 | 综合所得年度汇算 + 年终奖单独计税，含专项附加扣除与税负率 |
| 金融财务 | 社保公积金计算器 | 五险一金个人与单位缴纳明细，各项比例可调 |
| 金融财务 | 复利定投计算器 | 初始本金 + 每月定投，按月复利测算资产增长与年度明细 |
| 金融财务 | FIRE 退休规划 | 按安全提取率测算财务自由目标资产与预计达成年龄 |
| 金融财务 | 通货膨胀计算器 | 名义金额、实际购买力与现值折算，含逐年明细 |
| 金融财务 | 投资回报率 ROI | 总收益率、年化收益率与投资倍率 |
| 金融财务 | 存款利息计算器 | 按单利或按年/月复利估算定期存款到期本息 |
| 金融财务 | 信用卡分期计算器 | 分期手续费、每期还款与真实年化利率（IRR） |
| 金融财务 | 增值税计算器 | 含税价与不含税价互转，拆分增值税额 |
| 学科公式 | 一元二次方程 | 求解 ax² + bx + c = 0，支持实根、重根与共轭复根 |
| 学科公式 | 面积与体积 | 人教版常见平面图形面积、立体图形体积与表面积 |
| 学科公式 | 三角函数 | 角度或弧度求六个三角函数，附常用特殊角对照表 |
| 学科公式 | 椭圆计算 | 面积、周长（拉马努金近似）、焦距、离心率，兼容圆 |
| 学科公式 | 等差与等比数列 | 通项、前 n 项和与逐项明细 |
| 学科公式 | 中学物理公式 | 运动学、力学、能量、电学、热学 14 个常用公式 |
| 学科公式 | 统计计算器 | 平均数、中位数、众数、样本/总体方差与标准差 |
| 学科公式 | 排列组合 | 排列数 P(n,r)、组合数 C(n,r) 与阶乘的精确计算 |
| 学科公式 | 因数与倍数 | 多个正整数的最大公约数、最小公倍数与质因数分解 |
| 学科公式 | 解三角形 | 正弦/余弦定理：SSS、SAS、ASA 求全部边角与面积 |
| 学科公式 | 圆与扇形 | 弧长、弦长、扇形面积与弓形面积 |
| 日常生活 | 汇率换算 | 常见币种汇率换算，内置参考汇率且支持手动更新 |
| 日常生活 | 人民币大写金额 | 数字金额转中文大写，支持角分与「整」，含票据规范说明 |
| 日常生活 | 人物关系称呼 | 输入「爸爸的爸爸」推理中文亲属称呼，支持别名与多级关系链 |
| 健康生活 | BMI 与基础代谢 | BMI 分级与 Mifflin-St Jeor 基础代谢率估算 |
| 健康生活 | 体脂率计算器 | Navy 围度法估算体脂率、脂肪重量与瘦体重 |
| 健康生活 | 每日热量需求 | BMR × 活动系数算 TDEE，减脂/维持/增肌建议与营养素分配 |
| 健康生活 | 理想体重 | Devine、Robinson、Miller 三公式 + 健康 BMI 体重范围 |
| 健康生活 | 预产期 | Naegele 法则推算预产期、孕周与孕程阶段 |
| 健康生活 | 生理期 | 下次月经、排卵日与易孕窗，附周期时间轴 |
| 健康生活 | 卡路里消耗 | MET 代谢当量估算跑步、游泳等 14 种运动热量消耗 |
| 健康生活 | 睡眠周期 | 按 90 分钟周期反推最佳入睡/起床时刻 |
| 健康生活 | 每日饮水量 | 体重与活动量估算建议饮水量，折合杯数并计算缺口 |
| 健康生活 | 血压分类 | 中国高血压防治指南分级，脉压与平均动脉压 |
| 日常生活 | 年龄计算器 | 精确到年月日的年龄、总天数、生肖星座与生日倒计时 |
| 日常生活 | 油耗计算器 | 百公里油耗、每公里油费与油耗水平评估 |
| 日常生活 | 打折计算器 | 折扣、满减与叠加方案对比，找出最优到手价 |
| 实用工具 | 单位换算器 | 长度、重量、面积、体积、温度互转，切换类型自动更新单位 |
| 实用工具 | 日期计算器 | 日期间隔、折算周月年，日期加减天数 |
| 实用工具 | 进制转换器 | 二进制、八进制、十进制与十六进制互转 |
| 实用工具 | 百分比计算器 | 求百分之几、占比与增减百分比变化三种模式 |

规划中：函数绘图、科学计算、生活账本（本地存储）、信用卡还款、年龄计算、百分比计算。

功能选取参考了 GitHub 上的同类项目（toourtools、CalcTool、ComprehensiveTools、life-calculators、rehanguha/calculator、CalcHub、fincalculator、finzen），按出现频率与互补性筛选。

## 技术栈

- Vite 6 + React 19 + TypeScript
- Tailwind CSS 4
- Zod（边界校验）
- Vitest（单元测试）
- 纯前端静态站点，可部署到 GitHub Pages

## 快速开始

```bash
npm install
npm run dev
```

浏览器打开终端显示的地址（默认 `http://localhost:5173`）。

其他命令：

```bash
npm test          # 运行单元测试
npm run typecheck # 类型检查
npm run build     # 生产构建，输出 dist/
npm run preview   # 预览生产构建
```

## 项目结构

```
src/
├── core/                  # 与框架无关的核心
│   ├── types.ts           # CalculatorModule 接口、类目定义、结果结构
│   ├── registry.ts        # 插件注册中心
│   ├── loan.ts            # 摊还计算纯函数（等额本息 / 等额本金）
│   └── format.ts          # 金额、百分比格式化
├── components/            # 通用 UI 组件
│   ├── FieldRenderer.tsx  # 数据驱动表单字段
│   └── ResultRenderer.tsx # 结果卡片 / 折线图 / 表格
├── features/              # 按功能组织的计算器插件
│   ├── mortgage/
│   ├── loan/
│   ├── pension/
│   ├── health/bmi/
│   └── utility/unit-converter/
├── App.tsx
└── main.tsx
capacitor.config.ts         # Capacitor 配置（应用 ID、启动屏、webDir）
android/                    # Capacitor 生成的 Android 原生工程
scripts/generate_assets.py  # 生成应用图标与启动屏资源
```

## 架构约定

每个计算器实现 `CalculatorModule` 接口并注册到注册中心，界面通过统一的数据驱动渲染器展示表单和结果，因此新增计算器不需要修改任何界面代码。

```ts
interface CalculatorModule<TInput> {
  id: string;
  name: string;
  category: CategoryId;
  description: string;
  fields: FieldDef[] | FieldResolver;   // 表单描述，可为动态函数
  schema: z.ZodType<TInput>;            // 输入校验
  defaults: TInput;
  calculate: (input: TInput) => CalculationResult;
}
```

`CalculationResult` 由 `summary`（摘要卡片）、可选 `table`（明细表）、可选 `chart`（折线图）、可选 `notes`（说明与免责声明）组成。

## 新增计算器

参见 [CONTRIBUTING.md](./CONTRIBUTING.md)，核心步骤：

1. 在 `src/features/<类目>/<名称>/` 新建目录
2. 定义 Zod schema 与字段描述，实现纯计算函数
3. 导出 `CalculatorModule` 实例
4. 在 `src/features/index.ts` 注册
5. 补充单元测试

## 精度与免责声明

- 金额计算以「分」为单位的整数进行，规避浮点误差。
- 住房公积金贷款、养老金政策存在地区差异，本工具结果为理论测算，仅供估算参考，不构成任何财务或法律建议，实际以银行、社保机构核算为准。

## Android APK

项目已集成 Capacitor，可将 Web 页面原样打包为 Android 应用，无需重写界面。

### 通过 GitHub Actions 构建（推荐）

推送到 `main` 分支后，`.github/workflows/apk.yml` 会自动构建 Debug APK。构建完成后，在该 Actions 运行页面右侧的 Artifacts 区域下载 `universal-calculator-debug-apk`。本机无需安装 Android SDK。

### 本地构建

需要 Node.js 20+、JDK 21（Capacitor 9 要求，17 会报「无效的源发行版 21」）与 Android SDK Platform 36 / Build-Tools 36。也可直接安装 Android Studio。

```bash
npm install
npm run cap:sync      # 构建 Web 资源并同步到 android/
npm run cap:open      # 用 Android Studio 打开 android/ 工程
```

在 Android Studio 中点击 Run，或在终端执行：

```bash
cd android
./gradlew assembleDebug      # macOS / Linux
gradlew.bat assembleDebug    # Windows
```

APK 输出位置：`android/app/build/outputs/apk/debug/app-debug.apk`

应用 ID 为 `com.universalcalculator.app`，名称为「万用计算器」。可在 `capacitor.config.ts` 修改，然后重新执行 `npx cap sync android`。

### 移动端适配

界面按屏幕宽度自动切换两套布局，`lg`（1024px）以下启用移动布局：

- **首页**：问候语 + 品牌头像、玻璃质感搜索栏、常用工具宫格、按类目浏览入口
- **底部导航**：首页 / 金融 / 学科 / 日常 / 健康 / 工具 六格，类目直达，无需抽屉
- **结果独立成页**：手机上摘要、图表、明细表不再和表单挤在一起，避免大幅滚动
- **自定义图标与启动屏**：薄荷绿渐变计算器图标 + 浅色启动屏（显示 1.2 秒，无转圈动画）

桌面端仍保留侧边栏 + 双栏布局。两端共用同一套 `CalculatorModule`、表单渲染器与结果渲染器，计算逻辑零重复。

### 公式展示与数形结合

每个计算器的结果页按「公式 → 代入 → 过程 → 结果 → 图」分层展示：

- **计算公式**：符号形式的公式（如 `BMI = 体重(kg) ÷ 身高(m)²`）
- **代入数值**：输入后实时代入（表单区同步预览，随输入更新）
- **计算过程**：分步推导，每步给出表达式与中间结果
- **数形结合图**：结果下方生成示意图
  - 几何图形：正方形/圆/三角形/椭圆/圆柱等轮廓 + 尺寸标注（面积与体积、解三角形、扇形）
  - 区间仪表：BMI、体脂率、血压、孕周的半环分级刻度 + 指针
  - 对比条形：TDEE 热量分配、折扣方案对比、理想体重对照

数形图由 `src/components/DiagramRenderer.tsx` 渲染，数据结构见 `core/types.ts` 的 `ResultDiagram`。

### 设计系统

界面采用「小清新 + 液态玻璃」风格，设计语言取自 i旅GO 项目：

- **配色**：薄荷绿 `#4fb3a4` → 渐变蓝 `#7fa9e0`，背景为薄荷绿到淡紫的柔和渐变
- **玻璃卡片**：半透明白底 `rgba(255,255,255,0.62)` + `backdrop-filter: blur(20px)` + 大圆角 + 柔和阴影
- **强调元素**：渐变主按钮、渐变强调结果卡、薄荷绿折线图（带渐变填充）
- **文字层级**：深墨绿标题 `#1d3a35`、柔和灰绿正文 `#7d8f8b`

全局样式集中在 `src/index.css`，组件通过 `glass`、`glass-hover`、`gradient-brand`、`btn-solid` 等工具类复用。

图标和启动屏资源由 `scripts/generate_assets.py` 生成，修改配色后运行 `python scripts/generate_assets.py` 即可重新生成：

```bash
python scripts/generate_assets.py
npx cap sync android
```

## 部署

推送到 `main` 分支后，GitHub Actions 会自动运行检查并部署到 GitHub Pages。也可 fork 后按自己的仓库设置启用 Pages（Source 选择 GitHub Actions）。

## License

[MIT](./LICENSE)
