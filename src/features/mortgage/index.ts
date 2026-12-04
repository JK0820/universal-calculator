import { z } from 'zod';
import { buildLoanPlan, type RepaymentMethod } from '../../core/loan';
import { formatMoney, round2 } from '../../core/format';
import type { CalculatorModule, CalculationResult } from '../../core/types';

const schema = z.object({
  commercialAmount: z.number().min(0).max(100000),
  fundAmount: z.number().min(0).max(100000),
  commercialRate: z.number().min(0).max(30),
  fundRate: z.number().min(0).max(30),
  years: z.number().int().min(1).max(40),
  method: z.enum(['equal-payment', 'equal-principal']),
});

type Input = z.infer<typeof schema>;

function buildResult(input: Input): CalculationResult {
  if (input.commercialAmount + input.fundAmount <= 0) {
    throw new Error('商业贷款与公积金贷款至少填写一项且大于 0');
  }

  const method = input.method as RepaymentMethod;
  const commercial = buildLoanPlan({
    principal: input.commercialAmount * 10000,
    annualRate: input.commercialRate,
    years: input.years,
    method,
  });
  const fund = buildLoanPlan({
    principal: input.fundAmount * 10000,
    annualRate: input.fundRate,
    years: input.years,
    method,
  });

  const rows = commercial.rows.map((row, index) => {
    const other = fund.rows[index];
    return {
      period: row.period,
      payment: round2(row.payment + other.payment),
      principal: round2(row.principal + other.principal),
      interest: round2(row.interest + other.interest),
      remaining: round2(row.remaining + other.remaining),
    };
  });

  const yearlyRows: (string | number)[][] = [];
  for (let year = 0; year < input.years; year += 1) {
    const slice = rows.slice(year * 12, (year + 1) * 12);
    yearlyRows.push([
      `第 ${year + 1} 年`,
      formatMoney(round2(slice.reduce((sum, row) => sum + row.payment, 0))),
      formatMoney(round2(slice.reduce((sum, row) => sum + row.principal, 0))),
      formatMoney(round2(slice.reduce((sum, row) => sum + row.interest, 0))),
      formatMoney(slice[slice.length - 1].remaining),
    ]);
  }

  const totalPayment = round2(commercial.totalPayment + fund.totalPayment);
  const totalInterest = round2(commercial.totalInterest + fund.totalInterest);
  const isEqualPayment = input.method === 'equal-payment';

  return {
    formula: isEqualPayment
      ? '等额本息：月供 M = P×r×(1+r)^n ÷ ((1+r)^n − 1)，组合贷分别计算后合并'
      : '等额本金：月供 = 本金÷n + 剩余本金×月利率，组合贷分别计算后合并',
    substituted: `商贷 ${input.commercialAmount} 万 @${input.commercialRate}% + 公积金 ${input.fundAmount} 万 @${input.fundRate}% × ${input.years} 年`,
    steps: [
      { label: '换算月利率与期数', expression: `商贷月利率 ${round2(input.commercialRate / 12)}%，期数 ${input.years * 12}`, result: `${input.method}` },
      { label: '首月月供', expression: '按还款方式计算（商贷 + 公积金）', result: `${formatMoney(rows[0].payment)} 元` },
      { label: '利息合计', expression: '各期利息累加', result: `${formatMoney(totalInterest)} 元` },
      { label: '本息合计', expression: `贷款 ${formatMoney(input.commercialAmount + input.fundAmount)} 万 + 利息`, result: `${formatMoney(totalPayment)} 元` },
    ],
    summary: [
      {
        label: isEqualPayment ? '每月月供' : '首月月供',
        value: `${formatMoney(rows[0].payment)} 元`,
        emphasis: true,
      },
      ...(isEqualPayment
        ? []
        : [{ label: '末月月供', value: `${formatMoney(rows[rows.length - 1].payment)} 元` }]),
      { label: '贷款总额', value: `${formatMoney(input.commercialAmount + input.fundAmount)} 万元` },
      { label: '支付利息', value: `${formatMoney(totalInterest)} 元` },
      { label: '本息合计', value: `${formatMoney(totalPayment)} 元` },
    ],
    table: {
      title: '年度还款明细',
      columns: ['年份', '年还款额（元）', '偿还本金（元）', '支付利息（元）', '剩余本金（元）'],
      rows: yearlyRows,
    },
    chart: {
      title: '年度利息支出（元）',
      points: Array.from({ length: input.years }, (_, year) => ({
        label: `第${year + 1}年`,
        value: round2(
          rows.slice(year * 12, (year + 1) * 12).reduce((sum, row) => sum + row.interest, 0),
        ),
      })),
      yUnit: '元',
    },
    notes: [
      '等额本息：每月还款额固定，前期利息占比高，总利息较多。',
      '等额本金：每月本金固定，月供逐月递减，总利息更低但前期压力大。',
      '组合贷按商业贷款与公积金贷款分别计算后合并还款计划。',
      '结果为理论测算值，实际还款以贷款银行核算为准。',
    ],
  };
}

export const mortgageCalculator: CalculatorModule<Input> = {
  id: 'mortgage',
  name: '房贷计算器',
  category: 'finance',
  description: '支持商业贷款、公积金贷款与组合贷，等额本息 / 等额本金对比',
  fields: [
    { key: 'commercialAmount', label: '商业贷款', type: 'number', unit: '万元', min: 0, max: 100000, step: 1, placeholder: '例如 80' },
    { key: 'fundAmount', label: '公积金贷款', type: 'number', unit: '万元', min: 0, max: 100000, step: 1, placeholder: '例如 50' },
    { key: 'commercialRate', label: '商贷年利率', type: 'number', unit: '%', min: 0, max: 30, step: 0.01, placeholder: '例如 3.5' },
    { key: 'fundRate', label: '公积金年利率', type: 'number', unit: '%', min: 0, max: 30, step: 0.01, placeholder: '例如 2.85' },
    { key: 'years', label: '贷款年限', type: 'number', unit: '年', min: 1, max: 40, step: 1 },
    {
      key: 'method',
      label: '还款方式',
      type: 'select',
      options: [
        { label: '等额本息', value: 'equal-payment' },
        { label: '等额本金', value: 'equal-principal' },
      ],
    },
  ],
  schema,
  defaults: {
    commercialAmount: 80,
    fundAmount: 50,
    commercialRate: 3.5,
    fundRate: 2.85,
    years: 30,
    method: 'equal-payment',
  },
  calculate: buildResult,
};
