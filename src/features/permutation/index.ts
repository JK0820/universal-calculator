import { z } from 'zod';
import type { CalculatorModule, CalculationResult } from '../../core/types';

const schema = z.object({
  n: z.number().int().min(0).max(100),
  r: z.number().int().min(0).max(100),
});

type Input = z.infer<typeof schema>;

export function bigFactorial(n: number): bigint {
  let result = 1n;
  for (let i = 2n; i <= BigInt(n); i += 1n) result *= i;
  return result;
}

export function permutation(n: number, r: number): bigint {
  if (r > n) throw new Error('r 不能大于 n（排列要求从 n 个里取 r 个）');
  let result = 1n;
  for (let i = n - r + 1; i <= n; i += 1) result *= BigInt(i);
  return result;
}

export function combination(n: number, r: number): bigint {
  if (r > n) throw new Error('r 不能大于 n（组合要求从 n 个里取 r 个）');
  const p = permutation(n, r);
  return p / bigFactorial(r);
}

function groupDigits(value: string): string {
  return value.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

function buildResult(input: Input): CalculationResult {
  const { n, r } = input;
  const p = permutation(n, r);
  const c = combination(n, r);
  const factorial = bigFactorial(n);
  const factorialText = n <= 20
    ? groupDigits(factorial.toString())
    : `${groupDigits(factorial.toString())}（${(Number(factorial) / 1e6).toExponential(4)} × 10⁶ 量级）`;
  return {
    formula: `排列 A(n,r) = n! ÷ (n−r)!；组合 C(n,r) = n! ÷ [r! × (n−r)!]`,
    substituted: `n = ${n}，r = ${r}；A(${n},${r}) = ${n}! ÷ ${n - r}!；C(${n},${r}) = ${n}! ÷ (${r}! × ${n - r}!)`,
    steps: [
      { label: '计算 n 的阶乘', expression: `${n}!`, result: factorialText },
      { label: '计算排列数', expression: `${n}! ÷ ${n - r}!`, result: groupDigits(p.toString()) },
      { label: '计算组合数', expression: `${n}! ÷ (${r}! × ${n - r}!)`, result: groupDigits(c.toString()) },
      { label: '关系验证', expression: `C × ${r}! = P`, result: `${groupDigits(c.toString())} × ${r}! = ${groupDigits(p.toString())}` },
    ],
    summary: [
      { label: `排列数 P(${n}, ${r})`, value: groupDigits(p.toString()), hint: 'A(n,r) = n! ÷ (n−r)!，考虑顺序', emphasis: true },
      { label: `组合数 C(${n}, ${r})`, value: groupDigits(c.toString()), hint: '不考虑顺序' },
      { label: `${n} 的阶乘 n!`, value: factorialText },
      { label: '关系验证', value: `C × ${r}! = P` },
    ],
    notes: [
      '排列 A(n,r)：从 n 个不同元素取 r 个排成一列，顺序有关。',
      '组合 C(n,r)：只选不排，顺序无关，如抽奖、选代表。',
      'n 最大支持 100（结果为精确值）。',
    ],
  };
}

export const permutationCalculator: CalculatorModule<Input> = {
  id: 'permutation',
  name: '排列组合',
  category: 'math',
  description: '排列数 P(n,r)、组合数 C(n,r) 与阶乘的精确计算',
  fields: [
    { key: 'n', label: '元素总数 n', type: 'number', unit: '个', min: 0, max: 100, step: 1 },
    { key: 'r', label: '取出个数 r', type: 'number', unit: '个', min: 0, max: 100, step: 1, help: '不能大于 n' },
  ],
  schema,
  defaults: { n: 10, r: 3 },
  calculate: buildResult,
};
