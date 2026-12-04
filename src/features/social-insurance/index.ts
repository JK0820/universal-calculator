import { z } from 'zod';
import { formatMoney, round2 } from '../../core/format';
import type { CalculatorModule, CalculationResult } from '../../core/types';

const schema = z.object({
  base: z.number().min(0).max(1000000),
  pensionPersonal: z.number().min(0).max(30),
  medicalPersonal: z.number().min(0).max(30),
  unemploymentPersonal: z.number().min(0).max(30),
  housingPersonal: z.number().min(0).max(30),
  pensionCompany: z.number().min(0).max(30),
  medicalCompany: z.number().min(0).max(30),
  unemploymentCompany: z.number().min(0).max(30),
  injuryCompany: z.number().min(0).max(30),
  maternityCompany: z.number().min(0).max(30),
  housingCompany: z.number().min(0).max(30),
});

type Input = z.infer<typeof schema>;

function calculateSocial(input: Input) {
  const personal = {
    '养老保险': (input.base * input.pensionPersonal) / 100,
    '医疗保险': (input.base * input.medicalPersonal) / 100,
    '失业保险': (input.base * input.unemploymentPersonal) / 100,
    '住房公积金': (input.base * input.housingPersonal) / 100,
  };
  const company = {
    '养老保险': (input.base * input.pensionCompany) / 100,
    '医疗保险': (input.base * input.medicalCompany) / 100,
    '失业保险': (input.base * input.unemploymentCompany) / 100,
    '工伤保险': (input.base * input.injuryCompany) / 100,
    '生育保险': (input.base * input.maternityCompany) / 100,
    '住房公积金': (input.base * input.housingCompany) / 100,
  };
  const personalTotal = round2(Object.values(personal).reduce((sum, value) => sum + value, 0));
  const companyTotal = round2(Object.values(company).reduce((sum, value) => sum + value, 0));
  return {
    personal,
    company,
    personalTotal,
    companyTotal,
    total: round2(personalTotal + companyTotal),
  };
}

function buildResult(input: Input): CalculationResult {
  const result = calculateSocial(input);
  const rows: (string | number)[][] = [];
  const keys = Array.from(new Set([...Object.keys(result.personal), ...Object.keys(result.company)]));
  keys.forEach((key) => {
    const personal = result.personal[key as keyof typeof result.personal] ?? 0;
    const company = result.company[key as keyof typeof result.company] ?? 0;
    rows.push([key, formatMoney(personal), formatMoney(company), formatMoney(round2(personal + company))]);
  });
  rows.push(['合计', formatMoney(result.personalTotal), formatMoney(result.companyTotal), formatMoney(result.total)]);

  return {
    formula: '个人缴纳 = 缴费基数 × (养老% + 医疗% + 失业%)；单位缴纳 = 缴费基数 × (养老% + 医疗% + 失业% + 工伤% + 生育%)',
    substituted: `个人 = ${input.base} × (8% + 2% + 0.5%)；单位按各险种比例合计`,
    steps: [
      { label: '确定缴费基数', expression: `按输入基数计算`, result: `${formatMoney(input.base)} 元/月` },
      { label: '个人每月合计', expression: '各险种个人部分累加', result: `${formatMoney(result.personalTotal)} 元` },
      { label: '单位每月合计', expression: '各险种单位部分累加', result: `${formatMoney(result.companyTotal)} 元` },
      { label: '每月五险一金总额', expression: '个人 + 单位', result: `${formatMoney(result.total)} 元` },
    ],
    summary: [
      { label: '个人每月缴纳', value: `${formatMoney(result.personalTotal)} 元`, emphasis: true },
      { label: '单位每月缴纳', value: `${formatMoney(result.companyTotal)} 元` },
      { label: '每月合计', value: `${formatMoney(result.total)} 元` },
      { label: '个人全年缴纳', value: `${formatMoney(result.personalTotal * 12)} 元` },
      { label: '单位全年缴纳', value: `${formatMoney(result.companyTotal * 12)} 元` },
    ],
    table: {
      title: '五险一金缴纳明细（元/月）',
      columns: ['项目', '个人', '单位', '合计'],
      rows,
    },
    notes: [
      '缴费比例默认为常见参考值，各地社保与公积金政策差异较大，请按当地规定调整。',
      '缴费基数存在当地上下限（通常为社平工资的 60%–300%），本工具未做限制。',
      '生育保险已与职工基本医疗保险合并的地区，可将生育比例填 0。',
    ],
  };
}

const percentField = (key: string, label: string) => ({
  key,
  label,
  type: 'number' as const,
  unit: '%',
  min: 0,
  max: 30,
  step: 0.1,
});

const fields = [
  { key: 'base', label: '缴费基数', type: 'number' as const, unit: '元/月', min: 0, max: 1000000, step: 100 },
  percentField('pensionPersonal', '养老 · 个人'),
  percentField('medicalPersonal', '医疗 · 个人'),
  percentField('unemploymentPersonal', '失业 · 个人'),
  percentField('housingPersonal', '公积金 · 个人'),
  percentField('pensionCompany', '养老 · 单位'),
  percentField('medicalCompany', '医疗 · 单位'),
  percentField('unemploymentCompany', '失业 · 单位'),
  percentField('injuryCompany', '工伤 · 单位'),
  percentField('maternityCompany', '生育 · 单位'),
  percentField('housingCompany', '公积金 · 单位'),
];

export const socialInsuranceCalculator: CalculatorModule<Input> = {
  id: 'social-insurance',
  name: '社保公积金计算器',
  category: 'finance',
  description: '五险一金个人与单位缴纳明细，比例可调',
  fields,
  schema,
  defaults: {
    base: 10000,
    pensionPersonal: 8,
    medicalPersonal: 2,
    unemploymentPersonal: 0.5,
    housingPersonal: 12,
    pensionCompany: 16,
    medicalCompany: 10,
    unemploymentCompany: 0.5,
    injuryCompany: 0.2,
    maternityCompany: 0.8,
    housingCompany: 12,
  },
  calculate: buildResult,
};
