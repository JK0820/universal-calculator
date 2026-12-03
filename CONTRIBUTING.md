# 参与贡献

欢迎新增计算器、修正计算口径、完善文档或改进界面。

## 开发环境

需要 Node.js 20 或更高版本。

```bash
npm install
npm run dev
```

提交前请确认：

```bash
npm run typecheck
npm test
npm run build
```

## 新增一个计算器

假设要新增「税率计算器」，放到实用工具类目。

### 1. 建立目录与文件

```
src/features/utility/tax/index.ts
```

### 2. 定义 schema、字段与计算函数

```ts
import { z } from 'zod';
import type { CalculatorModule, CalculationResult } from '../../../core/types';

const schema = z.object({
  income: z.number().min(0),
});

type Input = z.infer<typeof schema>;

function buildResult(input: Input): CalculationResult {
  return {
    summary: [{ label: '应纳税额', value: '... 元', emphasis: true }],
    notes: ['计算口径说明'],
  };
}

export const taxCalculator: CalculatorModule<Input> = {
  id: 'tax',
  name: '税率计算器',
  category: 'utility',
  description: '一句话说明用途',
  fields: [
    { key: 'income', label: '收入', type: 'number', unit: '元', min: 0 },
  ],
  schema,
  defaults: { income: 10000 },
  calculate: buildResult,
};
```

字段 `type` 支持 `number | select | text`。`select` 需要提供 `options`。若单位选项依赖其他字段，可把 `fields` 写成函数：`(values) => FieldDef[]`。

计算函数必须是**纯函数**：不读取 DOM、不访问全局状态、不产生副作用，方便单元测试。

### 3. 注册模块

在 `src/features/index.ts` 的数组中加入新模块，并在顶部 import。

### 4. 编写测试

在同级目录新建 `tax.test.ts`，至少覆盖：典型值、边界值、非法输入。

### 5. 补充说明与免责声明

涉及金融、税务、健康的计算器，务必在 `notes` 中写明计算口径与参考依据。

## 计算精度约定

- 金额一律转换为「分」为单位的整数后再运算，展示时再转回元。
- 不要在计算函数里使用 `parseFloat` 处理表单输入，输入校验由 Zod 负责。

## 代码风格

- TypeScript 严格模式，不使用 `any`（注册中心泛型除外）。
- 组件与函数使用具名导出，`App` 默认导出。
- 界面层不写业务公式，公式放在 `features/*/index.ts` 或 `core/` 的纯函数中。

## 提交流程

1. Fork 仓库并创建分支
2. 完成改动与测试
3. 提交 Pull Request，说明改动内容与验证方式
4. CI 检查通过后等待合并
