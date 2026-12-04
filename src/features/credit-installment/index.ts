import { z } from 'zod';
import { formatMoney, formatPercent, round2 } from '../../core/format';
import type { CalculatorModule, CalculationResult } from '../../core/types';

const schema = z.object({
  amount: z.number().min(100).max(5e6),
  months: z.number().int().min(3).max(36),
  feeRate: z.number().min(0.01).max(2),
});

type Input = z.infer<typeof schema>;

export function installmentValues(input: Input) {
  const monthlyFee = round2((input.amount * input.feeRate) / 100);
  const monthlyPrincipal = round2(input.amount / input.months);
  const monthlyPayment = round2(monthlyPrincipal + monthlyFee);
  const totalFee = round2(monthlyFee * input.months);

  // 求真实月利率（IRR）：每期等额还款的现值等于分期本金
  const pv = (i: number) => (monthlyPayment * (1 - (1 + i) ** -input.months)) / i;
  let lo = 1e-9;
  let hi = 0.2;
  for (let k = 0; k < 100; k += 1) {
    const mid = (lo + hi) / 2;
    if (pv(mid) > input.amount) lo = mid;
    else hi = mid;
  }
  const realMonthly = (lo + hi) / 2;
  const realApr = realMonthly * 12 * 100;
  const nominalApr = round2(input.feeRate * 12);

  return { monthlyFee, monthlyPrincipal, monthlyPayment, totalFee, realApr, nominalApr };
}

function buildResult(input: Input): CalculationResult {
  const v = installmentValues(input);
  return {
    formula: '每期还款 = 本金 ÷ 期数 + 本金 × 手续费率；真实年化由 IRR 解方程 Σ 每期还款 ÷ (1+r)^t = 本金',
    substituted: `每期 = ${input.amount} ÷ ${input.months} + ${input.amount} × ${input.feeRate}%`,
    steps: [
      { label: '每期手续费', expression: `${input.amount} × ${input.feeRate}%`, result: `${formatMoney(v.monthlyFee)} 元` },
      { label: '每期应还', expression: `${input.amount} ÷ ${input.months} + ${formatMoney(v.monthlyFee)}`, result: `${formatMoney(v.monthlyPayment)} 元` },
      { label: '手续费总额', expression: `${formatMoney(v.monthlyFee)} × ${input.months}`, result: `${formatMoney(v.totalFee)} 元` },
      { label: '名义年化', expression: `${input.feeRate}% × 12`, result: formatPercent(v.nominalApr) },
      { label: '真实年化（IRR）', expression: '解 r：Σ 每期还款÷(1+r)^t = 本金', result: formatPercent(v.realApr) },
    ],
    summary: [
      { label: '每期应还总额', value: `${formatMoney(v.monthlyPayment)} 元`, hint: '本金 + 手续费', emphasis: true },
      { label: '每期手续费', value: `${formatMoney(v.monthlyFee)} 元` },
      { label: '手续费总额', value: `${formatMoney(v.totalFee)} 元` },
      { label: '真实年化利率（IRR）', value: formatPercent(v.realApr), hint: '按资金实际占用时间折算' },
      { label: '名义年化（手续费率 × 12）', value: formatPercent(v.nominalApr) },
    ],
    notes: [
      '分期手续费按每期全额本金收取，已还清的部分仍要付手续费，所以真实利率远高于名义费率。',
      '真实年化利率按等额还款现金流的内部收益率（IRR）计算，可与贷款利率直接比较。',
      '各银行分期手续费率不同，请以账单展示的实际费率为准。',
    ],
  };
}

export const creditInstallmentCalculator: CalculatorModule<Input> = {
  id: 'credit-installment',
  name: '信用卡分期计算器',
  category: 'finance',
  description: '分期手续费、每期还款与真实年化利率（IRR）测算',
  fields: [
    { key: 'amount', label: '分期金额', type: 'number', unit: '元', min: 100, max: 5e6, step: 100, placeholder: '例如 12000' },
    { key: 'months', label: '分期期数', type: 'number', unit: '期', min: 3, max: 36, step: 1, placeholder: '常见为 3 / 6 / 12 / 24' },
    { key: 'feeRate', label: '每期手续费率', type: 'number', unit: '%', min: 0.01, max: 2, step: 0.01, placeholder: '例如 0.6', help: '账单上的每期费率，通常 0.5%–0.9%' },
  ],
  schema,
  defaults: { amount: 12000, months: 12, feeRate: 0.6 },
  calculate: buildResult,
};
