import { z } from 'zod';
import { buildLoanPlan, type RepaymentRow, type LoanPlan } from '../../core/loan';
import { formatMoney, round2 } from '../../core/format';
import type { CalculatorModule, CalculationResult } from '../../core/types';

const schema = z.object({
  principal: z.number().min(0).max(100000000),
  annualRate: z.number().min(0).max(100),
  years: z.number().int().min(1).max(50),
  method: z.enum(['equal-payment', 'equal-principal', 'interest-only']),
});

type Input = z.infer<typeof schema>;

function buildInterestOnlyPlan(input: Input): LoanPlan {
  const periods = input.years * 12;
  const monthlyRate = input.annualRate / 100 / 12;
  const principalCents = Math.round(input.principal * 100);
  const interestCents = Math.round(principalCents * monthlyRate);
  const rows: RepaymentRow[] = [];

  for (let i = 1; i <= periods; i += 1) {
    const isLast = i === periods;
    rows.push({
      period: i,
      payment: (interestCents + (isLast ? principalCents : 0)) / 100,
      principal: (isLast ? principalCents : 0) / 100,
      interest: interestCents / 100,
      remaining: isLast ? 0 : input.principal,
    });
  }

  const totalInterest = round2((interestCents * periods) / 100);
  return {
    rows,
    totalInterest,
    totalPayment: round2(input.principal + totalInterest),
    firstPayment: rows[0].payment,
    lastPayment: rows[rows.length - 1].payment,
  };
}

function buildResult(input: Input): CalculationResult {
  if (input.principal <= 0) {
    throw new Error('贷款本金必须大于 0');
  }

  const plan = input.method === 'interest-only'
    ? buildInterestOnlyPlan(input)
    : buildLoanPlan({
        principal: input.principal,
        annualRate: input.annualRate,
        years: input.years,
        method: input.method,
      });

  const yearlyRows: (string | number)[][] = [];
  for (let year = 0; year < input.years; year += 1) {
    const slice = plan.rows.slice(year * 12, (year + 1) * 12);
    yearlyRows.push([
      `第 ${year + 1} 年`,
      formatMoney(round2(slice.reduce((sum, row) => sum + row.payment, 0))),
      formatMoney(round2(slice.reduce((sum, row) => sum + row.principal, 0))),
      formatMoney(round2(slice.reduce((sum, row) => sum + row.interest, 0))),
      formatMoney(slice[slice.length - 1].remaining),
    ]);
  }

  const labels: Record<string, string> = {
    'equal-payment': '等额本息',
    'equal-principal': '等额本金',
    'interest-only': '先息后本',
  };

  return {
    formula: input.method === 'equal-payment'
      ? '等额本息：每期还款 M = P×r×(1+r)^n ÷ ((1+r)^n − 1)'
      : input.method === 'equal-principal'
        ? '等额本金：每期还款 = 本金÷n + 剩余本金×月利率'
        : '先息后本：每期利息 = 本金×月利率，期末还本',
    substituted: input.method === 'equal-payment'
      ? `M = ${input.principal}×${round2(input.annualRate / 12)}%×(1+${round2(input.annualRate / 12)}%)^${input.years * 12} ÷ ((1+${round2(input.annualRate / 12)}%)^${input.years * 12} − 1)`
      : input.method === 'equal-principal'
        ? `每期本金 = ${input.principal} ÷ ${input.years * 12}，逐月递减计息`
        : `月利息 = ${input.principal} × ${round2(input.annualRate / 12)}%`,
    steps: [
      { label: '换算月利率', expression: `${input.annualRate}% ÷ 12`, result: `${round2(input.annualRate / 12)}%` },
      { label: '计算期数', expression: `${input.years} 年 × 12`, result: `${input.years * 12} 期` },
      { label: '首期还款', expression: '按所选还款方式计算', result: `${formatMoney(plan.firstPayment)} 元` },
      { label: '利息合计', expression: '各期利息累加', result: `${formatMoney(plan.totalInterest)} 元` },
      { label: '还款总额', expression: `${input.principal} + ${formatMoney(plan.totalInterest)}`, result: `${formatMoney(plan.totalPayment)} 元` },
    ],
    summary: [
      { label: '首期还款', value: `${formatMoney(plan.firstPayment)} 元`, emphasis: true },
      { label: '末期还款', value: `${formatMoney(plan.lastPayment)} 元` },
      { label: '贷款本金', value: `${formatMoney(input.principal)} 元` },
      { label: '支付利息', value: `${formatMoney(plan.totalInterest)} 元` },
      { label: '本息合计', value: `${formatMoney(plan.totalPayment)} 元` },
    ],
    table: {
      title: '年度还款明细',
      columns: ['年份', '年还款额（元）', '偿还本金（元）', '支付利息（元）', '剩余本金（元）'],
      rows: yearlyRows,
    },
    chart: {
      title: '年度本金偿还（元）',
      points: Array.from({ length: input.years }, (_, year) => ({
        label: `第${year + 1}年`,
        value: round2(
          plan.rows.slice(year * 12, (year + 1) * 12).reduce((sum, row) => sum + row.principal, 0),
        ),
      })),
      yUnit: '元',
    },
    notes: [
      `当前还款方式：${labels[input.method]}。`,
      '先息后本每月只还利息，到期一次性归还本金，总利息最高。',
      '年利率按名义利率换算月利率（年利率 ÷ 12），未计复利。',
      '结果为理论测算值，实际以贷款机构核算为准。',
    ],
  };
}

export const loanCalculator: CalculatorModule<Input> = {
  id: 'loan',
  name: '通用贷款计算器',
  category: 'finance',
  description: '车贷、消费贷、经营贷通用测算，支持三种还款方式',
  fields: [
    { key: 'principal', label: '贷款本金', type: 'number', unit: '元', min: 0, max: 100000000, step: 1000, placeholder: '例如 200000' },
    { key: 'annualRate', label: '年利率', type: 'number', unit: '%', min: 0, max: 100, step: 0.01, placeholder: '例如 4.35' },
    { key: 'years', label: '贷款期限', type: 'number', unit: '年', min: 1, max: 50, step: 1 },
    {
      key: 'method',
      label: '还款方式',
      type: 'select',
      options: [
        { label: '等额本息', value: 'equal-payment' },
        { label: '等额本金', value: 'equal-principal' },
        { label: '先息后本', value: 'interest-only' },
      ],
    },
  ],
  schema,
  defaults: { principal: 200000, annualRate: 4.35, years: 5, method: 'equal-payment' },
  calculate: buildResult,
};
