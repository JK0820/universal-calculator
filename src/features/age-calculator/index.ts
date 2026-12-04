import { z } from 'zod';
import type { CalculatorModule, CalculationResult } from '../../core/types';

const DAY_MS = 86400000;

const dateString = z.string().refine(
  (value) => /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(new Date(`${value}T00:00:00Z`).getTime()),
  '请输入 YYYY-MM-DD 格式的日期',
);

const schema = z.object({
  birth: dateString,
  ref: z.string().refine((value) => value === '' || (/^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(new Date(`${value}T00:00:00Z`).getTime())), '参考日期需为 YYYY-MM-DD 格式'),
});

type Input = z.infer<typeof schema>;

const ZODIAC = ['鼠', '牛', '虎', '兔', '龙', '蛇', '马', '羊', '猴', '鸡', '狗', '猪'];

const CONSTELLATIONS: { name: string; endMonth: number; endDay: number }[] = [
  { name: '摩羯座', endMonth: 1, endDay: 19 },
  { name: '水瓶座', endMonth: 2, endDay: 18 },
  { name: '双鱼座', endMonth: 3, endDay: 20 },
  { name: '白羊座', endMonth: 4, endDay: 19 },
  { name: '金牛座', endMonth: 5, endDay: 20 },
  { name: '双子座', endMonth: 6, endDay: 21 },
  { name: '巨蟹座', endMonth: 7, endDay: 22 },
  { name: '狮子座', endMonth: 8, endDay: 22 },
  { name: '处女座', endMonth: 9, endDay: 22 },
  { name: '天秤座', endMonth: 10, endDay: 23 },
  { name: '天蝎座', endMonth: 11, endDay: 22 },
  { name: '射手座', endMonth: 12, endDay: 21 },
  { name: '摩羯座', endMonth: 12, endDay: 31 },
];

export function constellationFor(month: number, day: number): string {
  for (const item of CONSTELLATIONS) {
    if (month < item.endMonth || (month === item.endMonth && day <= item.endDay)) return item.name;
  }
  return '摩羯座';
}

function addMonthsUTC(date: Date, count: number): Date {
  const y = date.getUTCFullYear();
  const m = date.getUTCMonth() + count;
  const lastDay = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  return new Date(Date.UTC(y, m, Math.min(date.getUTCDate(), lastDay)));
}

export function calculateAge(birth: string, ref: string) {
  const b = new Date(`${birth}T00:00:00Z`);
  const r = new Date(`${ref}T00:00:00Z`);
  if (r.getTime() < b.getTime()) throw new Error('参考日期需要晚于或等于出生日期');
  const totalDays = Math.round((r.getTime() - b.getTime()) / DAY_MS);

  let months = (r.getUTCFullYear() - b.getUTCFullYear()) * 12 + (r.getUTCMonth() - b.getUTCMonth());
  if (addMonthsUTC(b, months).getTime() > r.getTime()) months -= 1;
  const anchor = addMonthsUTC(b, months);
  const years = Math.floor(months / 12);
  const monthRest = months % 12;
  const days = Math.round((r.getTime() - anchor.getTime()) / DAY_MS);
  const zodiac = ZODIAC[((b.getUTCFullYear() - 4) % 12 + 12) % 12];
  const constellation = constellationFor(b.getUTCMonth() + 1, b.getUTCDate());

  let nextBirthday = new Date(Date.UTC(r.getUTCFullYear(), b.getUTCMonth(), b.getUTCDate()));
  if (nextBirthday.getTime() <= r.getTime()) {
    nextBirthday = new Date(Date.UTC(r.getUTCFullYear() + 1, b.getUTCMonth(), b.getUTCDate()));
  }
  const daysToBirthday = Math.round((nextBirthday.getTime() - r.getTime()) / DAY_MS);

  return { years, months: monthRest, days, totalDays, zodiac, constellation, daysToBirthday };
}

function buildResult(input: Input): CalculationResult {
  const ref = input.ref || new Date().toISOString().slice(0, 10);
  const r = calculateAge(input.birth, ref);
  return {
    formula: '年龄 = 参考日期 − 出生日期，按年/月/日分段借位计算；总天数 = 两日期相差天数',
    substituted: `${input.ref} − ${input.birth}`,
    steps: [
      { label: '计算总天数', expression: `${input.ref} − ${input.birth}`, result: '相差天数' },
      { label: '按年月日拆分', expression: '先算年，再算月，剩余为日（月末借位）', result: '年 / 月 / 日' },
      { label: '生肖与星座', expression: '按出生年份与月日推算', result: '见结果卡片' },
    ],
    summary: [
      { label: '精确年龄', value: `${r.years} 岁 ${r.months} 个月 ${r.days} 天`, hint: `截至 ${ref}`, emphasis: true },
      { label: '出生至今总天数', value: `${r.totalDays.toLocaleString('zh-CN')} 天` },
      { label: '生肖', value: r.zodiac, hint: '按出生公历年份推算，立春/春节交界可能有偏差' },
      { label: '星座', value: r.constellation },
      { label: '距离下一个生日', value: `${r.daysToBirthday} 天` },
    ],
    notes: [
      '年龄按「整年 − 整月 − 余下天数」逐级借位计算，与身份证周岁一致。',
      '未填参考日期时默认为今天（按设备日期）。',
    ],
  };
}

export const ageCalculator: CalculatorModule<Input> = {
  id: 'age-calculator',
  name: '年龄计算器',
  category: 'daily',
  description: '精确到年月日的年龄、总天数、生肖星座与生日倒计时',
  fields: [
    { key: 'birth', label: '出生日期', type: 'text', placeholder: 'YYYY-MM-DD' },
    { key: 'ref', label: '参考日期（可留空）', type: 'text', placeholder: '留空默认今天' },
  ],
  schema,
  defaults: { birth: '1995-06-15', ref: '' },
  calculate: buildResult,
};
