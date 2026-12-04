import { z } from 'zod';
import { formatMoney, formatPercent, round2 } from '../../core/format';
import type { CalculatorModule, CalculationResult } from '../../core/types';

const schema = z.object({
  monthlySalary: z.number().min(0).max(10000000),
  months: z.number().int().min(1).max(24),
  bonus: z.number().min(0).max(100000000),
  monthlySocial: z.number().min(0).max(1000000),
  monthlySpecial: z.number().min(0).max(1000000),
  monthlyOther: z.number().min(0).max(1000000),
});

type Input = z.infer<typeof schema>;

const ANNUAL_BRACKETS = [
  { limit: 36000, rate: 0.03, quick: 0 },
  { limit: 144000, rate: 0.1, quick: 2520 },
  { limit: 300000, rate: 0.2, quick: 16920 },
  { limit: 420000, rate: 0.25, quick: 31920 },
  { limit: 660000, rate: 0.3, quick: 52920 },
  { limit: 960000, rate: 0.35, quick: 85920 },
  { limit: Infinity, rate: 0.45, quick: 181920 },
];

const BONUS_BRACKETS = [
  { limit: 3000, rate: 0.03, quick: 0 },
  { limit: 12000, rate: 0.1, quick: 210 },
  { limit: 25000, rate: 0.2, quick: 1410 },
  { limit: 35000, rate: 0.25, quick: 2660 },
  { limit: 55000, rate: 0.3, quick: 4410 },
  { limit: 80000, rate: 0.35, quick: 7160 },
  { limit: Infinity, rate: 0.45, quick: 15160 },
];

function bracketTax(taxable: number, brackets: typeof ANNUAL_BRACKETS): number {
  if (taxable <= 0) return 0;
  const bracket = brackets.find((item) => taxable <= item.limit) ?? brackets[brackets.length - 1];
  return Math.max(0, round2(taxable * bracket.rate - bracket.quick));
}

export function calculateIncomeTax(input: Input) {
  const annualSalary = input.monthlySalary * input.months;
  const annualSocial = input.monthlySocial * input.months;
  const annualSpecial = input.monthlySpecial * input.months;
  const annualOther = input.monthlyOther * input.months;
  const taxable = Math.max(0, annualSalary - 60000 - annualSocial - annualSpecial - annualOther);
  const salaryTax = bracketTax(taxable, ANNUAL_BRACKETS);
  const bonusMonthlyBase = input.bonus / 12;
  const bonusBracket = BONUS_BRACKETS.find((item) => bonusMonthlyBase <= item.limit) ?? BONUS_BRACKETS[BONUS_BRACKETS.length - 1];
  const bonusTax = input.bonus > 0
    ? Math.max(0, round2(input.bonus * bonusBracket.rate - bonusBracket.quick))
    : 0;
  const totalTax = round2(salaryTax + bonusTax);
  const grossIncome = annualSalary + input.bonus;
  const netIncome = round2(grossIncome - totalTax - annualSocial);

  return {
    annualSalary,
    taxable,
    salaryTax,
    bonusTax,
    totalTax,
    netIncome,
    effectiveRate: grossIncome > 0 ? round2((totalTax / grossIncome) * 100) : 0,
  };
}

function buildResult(input: Input): CalculationResult {
  const result = calculateIncomeTax(input);
  return {
    formula: '应纳税所得额 = 年收入 − 60000 − 专项扣除 − 专项附加扣除；应纳税额 = 应纳税所得额 × 税率 − 速算扣除数',
    substituted: `年收入 = ${input.monthlySalary}×${input.months} + 奖金 ${input.bonus}；月专项 ${input.monthlySocial + input.monthlySpecial + input.monthlyOther}`,
    steps: [
      { label: '计算年收入', expression: `${input.monthlySalary}×${input.months} + ${input.bonus}`, result: `${formatMoney(result.annualSalary)} 元` },
      { label: '计算应纳税所得额', expression: `年收入 − 60000 − 年专项扣除`, result: `${formatMoney(result.taxable)} 元` },
      { label: '计算个税合计', expression: '工资薪金税 + 年终奖税', result: `${formatMoney(result.totalTax)} 元` },
      { label: '税后收入', expression: `年收入 − 个税`, result: `${formatMoney(result.netIncome)} 元` },
    ],
    summary: [
      { label: '全年应纳税额', value: `${formatMoney(result.totalTax)} 元`, emphasis: true },
      { label: '综合所得税额', value: `${formatMoney(result.salaryTax)} 元` },
      { label: '年终奖税额', value: `${formatMoney(result.bonusTax)} 元`, hint: '按单独计税' },
      { label: '应纳税所得额', value: `${formatMoney(result.taxable)} 元` },
      { label: '税后到手收入', value: `${formatMoney(result.netIncome)} 元` },
      { label: '实际税负率', value: formatPercent(result.effectiveRate) },
    ],
    notes: [
      '综合所得按年计税：收入额 − 60000 元基本减除费用 − 三险一金 − 专项附加扣除 − 其他扣除。',
      '年终奖按「奖金 ÷ 12」查月度税率表单独计税；实际可选择并入综合所得，两种方式税负可能不同。',
      '专项附加扣除（子女教育、赡养老人、住房贷款利息等）请按实际情况填写。',
      '结果为估算值，未考虑地区差异与政策调整，以税务机关汇算清缴结果为准。',
    ],
  };
}

export const taxCalculator: CalculatorModule<Input> = {
  id: 'tax',
  name: '个人所得税计算器',
  category: 'finance',
  description: '综合所得与年终奖个税测算，含专项附加扣除与税负率',
  fields: [
    { key: 'monthlySalary', label: '月工资薪金', type: 'number', unit: '元', min: 0, max: 10000000, step: 100 },
    { key: 'months', label: '发薪月数', type: 'number', unit: '个月', min: 1, max: 24, step: 1, help: '通常 12，含第 13 薪可填 13' },
    { key: 'bonus', label: '全年一次性奖金', type: 'number', unit: '元', min: 0, max: 100000000, step: 1000 },
    { key: 'monthlySocial', label: '月度三险一金个人缴纳', type: 'number', unit: '元', min: 0, max: 1000000, step: 100 },
    { key: 'monthlySpecial', label: '月度专项附加扣除', type: 'number', unit: '元', min: 0, max: 1000000, step: 100 },
    { key: 'monthlyOther', label: '月度其他扣除', type: 'number', unit: '元', min: 0, max: 1000000, step: 100 },
  ],
  schema,
  defaults: {
    monthlySalary: 15000,
    months: 12,
    bonus: 30000,
    monthlySocial: 2000,
    monthlySpecial: 2000,
    monthlyOther: 0,
  },
  calculate: buildResult,
};
