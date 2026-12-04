import { z } from 'zod';
import { formatMoney } from '../../core/format';
import type { CalculatorModule, CalculationResult } from '../../core/types';

const schema = z.object({
  amount: z.number().min(0).max(999999999999.99),
});
type Input = z.infer<typeof schema>;

const DIGITS = ['零', '壹', '贰', '叁', '肆', '伍', '陆', '柒', '捌', '玖'];
const SMALL_UNITS = ['', '拾', '佰', '仟'];
const BIG_UNITS = ['', '万', '亿', '兆'];

function integerToChinese(value: number): string {
  if (value === 0) return '零';
  const sections: number[] = [];
  let remaining = Math.floor(value);
  while (remaining > 0) {
    sections.push(remaining % 10000);
    remaining = Math.floor(remaining / 10000);
  }

  let result = '';
  let needZero = false;
  for (let i = sections.length - 1; i >= 0; i -= 1) {
    const section = sections[i];
    if (section === 0) {
      if (result) needZero = true;
      continue;
    }
    if (needZero || (result && section < 1000)) result += '零';
    needZero = false;

    let sectionText = '';
    let zeroPending = false;
    for (let j = 3; j >= 0; j -= 1) {
      const digit = Math.floor(section / 10 ** j) % 10;
      if (digit === 0) {
        if (sectionText) zeroPending = true;
      } else {
        if (zeroPending) { sectionText += '零'; zeroPending = false; }
        sectionText += DIGITS[digit] + SMALL_UNITS[j];
      }
    }
    result += sectionText + BIG_UNITS[i];
  }
  return result || '零';
}

/** 将金额转为人民币中文大写，支持角分与「整」。 */
export function toRmbUppercase(amount: number): string {
  const cents = Math.round(amount * 100);
  const yuan = Math.floor(cents / 100);
  const jiao = Math.floor((cents % 100) / 10);
  const fen = cents % 10;

  let result = `${integerToChinese(yuan)}元`;
  if (jiao === 0 && fen === 0) {
    result += '整';
  } else {
    if (jiao > 0) result += `${DIGITS[jiao]}角`;
    else if (fen > 0) result += '零';
    if (fen > 0) result += `${DIGITS[fen]}分`;
  }
  return result;
}

export function calculateRmbUppercase(input: Input): CalculationResult {
  const upper = toRmbUppercase(input.amount);
  const cents = Math.round(input.amount * 100);
  return {
    formula: '按中文数字读法分段：个/万/亿 各四位一级，小数角分用「角」「分」，末尾加「整」',
    substituted: `${input.amount} 元`,
    steps: [
      { label: '拆分整数与小数', expression: `整数部分 + 角分`, result: `${input.amount} = 整数 + 小数` },
      { label: '整数分段转写', expression: '四位一级：个、万、亿', result: '见下方大写金额' },
      { label: '补「整」字', expression: '小数为 0 时末尾加「整」', result: '按票据规范处理' },
    ],
    summary: [
      { label: '大写金额', value: upper, emphasis: true },
      { label: '小写金额', value: `¥ ${formatMoney(cents / 100, 2)}` },
      { label: '金额（分）', value: `${cents.toLocaleString('zh-CN')} 分` },
    ],
    notes: [
      '依据中国人民银行《正确填写票据和结算凭证的基本规定》转换：壹贰叁肆伍陆柒捌玖、拾佰仟万亿、零整。',
      '角分为 0 时以「整」结尾；有角无分时不加「整」。',
      '结果按分四舍五入，最大支持 9999 亿以内金额。',
    ],
  };
}

export const rmbUppercaseCalculator: CalculatorModule<Input> = {
  id: 'rmb-uppercase',
  name: '人民币大写金额',
  category: 'daily',
  description: '数字金额转人民币中文大写，支持角分与「整」',
  fields: [
    { key: 'amount', label: '金额', type: 'number', min: 0, max: 999999999999.99, step: 'any', unit: '元', placeholder: '请输入金额' },
  ],
  schema,
  defaults: { amount: 12345.67 },
  calculate: calculateRmbUppercase,
};
