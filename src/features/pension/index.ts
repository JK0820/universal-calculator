import { z } from 'zod';
import { formatMoney, formatPercent, round2 } from '../../core/format';
import type { CalculatorModule, CalculationResult } from '../../core/types';

const schema = z.object({
  currentAge: z.number().int().min(18).max(100),
  retireAge: z.enum(['50', '55', '60', '65']),
  monthlyBase: z.number().min(0).max(1000000),
  paidYears: z.number().min(0).max(60),
  totalYears: z.number().min(1).max(60),
  socialAverageWage: z.number().min(0).max(1000000),
  accountBalance: z.number().min(0).max(100000000),
  contributionIndex: z.number().min(0.1).max(5),
  accountRate: z.number().min(0).max(20),
});

type Input = z.infer<typeof schema>;

const DIVISOR: Record<string, number> = { '50': 195, '55': 170, '60': 139, '65': 101 };

interface Breakdown {
  basic: number;
  account: number;
  total: number;
  projectedAccount: number;
  divisor: number;
  replacement: number;
}

function calculateCore(input: Input): Breakdown {
  const remainingYears = Math.max(0, Number(input.retireAge) - input.currentAge);
  const rate = input.accountRate / 100;
  const growth = Math.pow(1 + rate, remainingYears);
  const annualContribution = input.monthlyBase * 0.08 * 12;
  const projectedAccount =
    input.accountBalance * growth
    + (rate === 0
      ? annualContribution * remainingYears
      : annualContribution * ((growth - 1) / rate));

  const indexedWage = input.socialAverageWage * input.contributionIndex;
  const basic = ((input.socialAverageWage + indexedWage) / 2) * input.totalYears * 0.01;
  const divisor = DIVISOR[input.retireAge];
  const account = projectedAccount / divisor;
  const total = basic + account;

  return {
    basic: round2(basic),
    account: round2(account),
    total: round2(total),
    projectedAccount: round2(projectedAccount),
    divisor,
    replacement: input.monthlyBase > 0 ? round2((total / input.monthlyBase) * 100) : 0,
  };
}

function buildResult(input: Input): CalculationResult {
  if (Number(input.retireAge) <= input.currentAge && input.paidYears <= 0) {
    throw new Error('请检查当前年龄与退休年龄，或填写已缴费年限');
  }
  if (input.totalYears < input.paidYears) {
    throw new Error('预计累计缴费年限不能小于已缴费年限');
  }

  const result = calculateCore(input);
  const comparisons = (['50', '55', '60', '65'] as const).map((age) => ({
    age,
    value: calculateCore({ ...input, retireAge: age }),
  }));

  return {
    formula: '月养老金 = 基础养老金 + 个人账户养老金；基础 = (社平工资 + 本人指数化月均工资) ÷ 2 × 缴费年限 × 1%；个人账户 = 账户累计额 ÷ 计发月数',
    substituted: `月养老金 = 基础(${formatMoney(result.basic)}) + 个人账户(${formatMoney(result.account)})`,
    steps: [
      { label: '基础养老金', expression: `(社平工资 + 本人指数化月均) ÷ 2 × ${input.paidYears} 年 × 1%`, result: `${formatMoney(result.basic)} 元/月` },
      { label: '个人账户养老金', expression: `账户累计 ${formatMoney(result.projectedAccount)} ÷ 计发月数 ${result.divisor}`, result: `${formatMoney(result.account)} 元/月` },
      { label: '合计月养老金', expression: '两部分相加', result: `${formatMoney(result.total)} 元/月` },
      { label: '养老金替代率', expression: `月养老金 ÷ 退休前月收入`, result: formatPercent(result.replacement) },
    ],
    summary: [
      { label: '预计月养老金', value: `${formatMoney(result.total)} 元`, emphasis: true },
      { label: '基础养老金', value: `${formatMoney(result.basic)} 元` },
      { label: '个人账户养老金', value: `${formatMoney(result.account)} 元` },
      { label: '退休时个人账户累计', value: `${formatMoney(result.projectedAccount)} 元` },
      { label: '养老金替代率', value: formatPercent(result.replacement) },
      { label: '计发月数', value: `${result.divisor} 个月` },
    ],
    table: {
      title: '不同退休年龄测算对比',
      columns: ['退休年龄', '计发月数', '基础养老金（元）', '个人账户养老金（元）', '月养老金（元）'],
      rows: comparisons.map(({ age, value }) => [
        `${age} 岁`,
        value.divisor,
        formatMoney(value.basic),
        formatMoney(value.account),
        formatMoney(value.total),
      ]),
    },
    chart: {
      title: '退休年龄与月养老金（元）',
      points: comparisons.map(({ age, value }) => ({ label: `${age}岁`, value: value.total })),
      yUnit: '元',
    },
    notes: [
      '基础养老金 =（退休时社平工资 + 指数化月平均缴费工资）÷ 2 × 缴费年限 × 1%',
      '个人账户养老金 = 退休时个人账户累计储存额 ÷ 计发月数',
      '个人账户按 8% 缴费比例与设定记账利率复利测算；计发月数取 50 岁 195、55 岁 170、60 岁 139、65 岁 101。',
      '测算未考虑过渡性养老金与政策调整，实际待遇以当地社保部门核算为准。',
    ],
  };
}

export const pensionCalculator: CalculatorModule<Input> = {
  id: 'pension',
  name: '退休金测算器',
  category: 'finance',
  description: '按缴费基数、缴费年限与社平工资估算企业职工基本养老金',
  fields: [
    { key: 'currentAge', label: '当前年龄', type: 'number', unit: '岁', min: 18, max: 100, step: 1 },
    {
      key: 'retireAge',
      label: '退休年龄',
      type: 'select',
      options: [
        { label: '50 岁', value: '50' },
        { label: '55 岁', value: '55' },
        { label: '60 岁', value: '60' },
        { label: '65 岁', value: '65' },
      ],
    },
    { key: 'monthlyBase', label: '月缴费基数', type: 'number', unit: '元', min: 0, max: 1000000, step: 100, placeholder: '例如 8000' },
    { key: 'paidYears', label: '已缴费年限', type: 'number', unit: '年', min: 0, max: 60, step: 1 },
    { key: 'totalYears', label: '累计缴费年限', type: 'number', unit: '年', min: 1, max: 60, step: 1, help: '含已缴费与未来缴费' },
    { key: 'socialAverageWage', label: '退休时社平工资', type: 'number', unit: '元/月', min: 0, max: 1000000, step: 100, placeholder: '例如 10000' },
    { key: 'accountBalance', label: '当前个人账户余额', type: 'number', unit: '元', min: 0, max: 100000000, step: 1000 },
    { key: 'contributionIndex', label: '平均缴费指数', type: 'number', min: 0.1, max: 5, step: 0.1, help: '缴费基数 ÷ 社平工资' },
    { key: 'accountRate', label: '个人账户记账利率', type: 'number', unit: '%', min: 0, max: 20, step: 0.1 },
  ],
  schema,
  defaults: {
    currentAge: 35,
    retireAge: '60',
    monthlyBase: 8000,
    paidYears: 10,
    totalYears: 35,
    socialAverageWage: 10000,
    accountBalance: 80000,
    contributionIndex: 0.8,
    accountRate: 3,
  },
  calculate: buildResult,
};
