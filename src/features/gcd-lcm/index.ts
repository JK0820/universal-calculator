import { z } from 'zod';
import type { CalculatorModule, CalculationResult } from '../../core/types';

const schema = z.object({
  data: z.string().min(1),
});

type Input = z.infer<typeof schema>;

export function gcdTwo(a: number, b: number): number {
  let x = a;
  let y = b;
  while (y !== 0) {
    [x, y] = [y, x % y];
  }
  return x;
}

export function gcd(values: number[]): number {
  return values.reduce((acc, v) => gcdTwo(acc, v));
}

export function lcm(values: number[]): bigint {
  return values.reduce<bigint>((acc, v) => {
    const g = BigInt(gcdTwo(Number(acc), v));
    return (acc / g) * BigInt(v);
  }, 1n);
}

export function primeFactorize(value: number): string {
  let remaining = value;
  const parts: string[] = [];
  for (const prime of [2, 3, 5]) {
    let count = 0;
    while (remaining % prime === 0) {
      remaining /= prime;
      count += 1;
    }
    if (count > 0) parts.push(count > 1 ? `${prime}^${count}` : `${prime}`);
  }
  for (let factor = 7; factor * factor <= remaining; factor += 2) {
    let count = 0;
    while (remaining % factor === 0) {
      remaining /= factor;
      count += 1;
    }
    if (count > 0) parts.push(count > 1 ? `${factor}^${count}` : `${factor}`);
  }
  if (remaining > 1) parts.push(`${remaining}`);
  return parts.join(' × ') || '1';
}

export function parseIntegers(text: string): number[] {
  const tokens = text.split(/[\s,，、;；]+/).filter(Boolean);
  const values = tokens.filter((t) => /^\d+$/.test(t)).map(Number).filter((v) => v >= 1 && v <= 1e12);
  if (values.length < 2) {
    throw new Error('请输入至少 2 个正整数（用逗号或空格分隔），最大支持 1 万亿');
  }
  return values;
}

function buildResult(input: Input): CalculationResult {
  const values = parseIntegers(input.data);
  const g = gcd(values);
  const l = lcm(values);
  return {
    formula: 'GCD 为最大公约数（辗转相除法）；LCM = (a × b) ÷ GCD(a,b)（可两两迭代）',
    substituted: `求 ${values.join('、')} 的 GCD 与 LCM`,
    steps: [
      { label: '质因数分解', expression: values.slice(0, 5).map((v) => `${v}=${primeFactorize(v)}`).join('，'), result: '见下方分解表' },
      { label: '计算最大公约数', expression: '各质因数最小幂次相乘', result: String(g) },
      { label: '计算最小公倍数', expression: '各质因数最大幂次相乘', result: l.toString() },
    ],
    summary: [
      { label: '最大公约数 GCD', value: String(g), emphasis: true },
      { label: '最小公倍数 LCM', value: l.toString() },
      { label: '输入个数', value: `${values.length} 个（最小 ${Math.min(...values)}，最大 ${Math.max(...values)}）` },
    ],
    table: {
      title: '质因数分解',
      columns: ['数字', '分解结果'],
      rows: values.slice(0, 10).map((v) => [v, primeFactorize(v)]),
    },
    notes: [
      '最大公约数用辗转相除法；最小公倍数 = 两数乘积 ÷ 最大公约数，逐个累积。',
      '应用：通分约分选 LCM 与 GCD；周期重合问题选 LCM。',
    ],
  };
}

export const gcdLcmCalculator: CalculatorModule<Input> = {
  id: 'gcd-lcm',
  name: '因数与倍数',
  category: 'math',
  description: '多个正整数的最大公约数、最小公倍数与质因数分解',
  fields: [
    { key: 'data', label: '正整数组', type: 'text', placeholder: '例如：12, 18, 24', help: '用逗号或空格分隔，最多 10 个' },
  ],
  schema,
  defaults: { data: '12, 18, 24' },
  calculate: buildResult,
};
