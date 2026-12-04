import { z } from 'zod';
import type { CalculatorModule, CalculationResult } from '../../core/types';

const schema = z.object({
  relation: z.string().trim().min(1).max(60),
});
type Input = z.infer<typeof schema>;

type Gender = 'male' | 'female' | 'unknown';
interface Person {
  term: string;
  gender: Gender;
  generation: number; // 相对本人的辈分：正数为长辈，负数为晚辈
  lineage: 'paternal' | 'maternal' | 'self' | 'spouse' | 'unknown';
}

const ALIASES: Record<string, string> = {
  父亲: '爸爸', 母亲: '妈妈', 祖父: '爷爷', 祖母: '奶奶', 外祖父: '外公', 外祖母: '外婆',
  老公: '丈夫', 老婆: '妻子', 儿子: '儿子', 女儿: '女儿', 兄长: '哥哥', 弟弟: '弟弟',
  姐姐: '姐姐', 妹妹: '妹妹', 孙子: '孙子', 孙女: '孙女',
};

const KNOWN: Record<string, Person> = {
  爸爸: { term: '爸爸', gender: 'male', generation: 1, lineage: 'paternal' },
  妈妈: { term: '妈妈', gender: 'female', generation: 1, lineage: 'maternal' },
  爷爷: { term: '爷爷', gender: 'male', generation: 2, lineage: 'paternal' },
  奶奶: { term: '奶奶', gender: 'female', generation: 2, lineage: 'paternal' },
  外公: { term: '外公', gender: 'male', generation: 2, lineage: 'maternal' },
  外婆: { term: '外婆', gender: 'female', generation: 2, lineage: 'maternal' },
  哥哥: { term: '哥哥', gender: 'male', generation: 0, lineage: 'self' },
  姐姐: { term: '姐姐', gender: 'female', generation: 0, lineage: 'self' },
  弟弟: { term: '弟弟', gender: 'male', generation: 0, lineage: 'self' },
  妹妹: { term: '妹妹', gender: 'female', generation: 0, lineage: 'self' },
  儿子: { term: '儿子', gender: 'male', generation: -1, lineage: 'self' },
  女儿: { term: '女儿', gender: 'female', generation: -1, lineage: 'self' },
  丈夫: { term: '丈夫', gender: 'male', generation: 0, lineage: 'spouse' },
  妻子: { term: '妻子', gender: 'female', generation: 0, lineage: 'spouse' },
  孙子: { term: '孙子', gender: 'male', generation: -2, lineage: 'self' },
  孙女: { term: '孙女', gender: 'female', generation: -2, lineage: 'self' },
  外孙: { term: '外孙', gender: 'male', generation: -2, lineage: 'self' },
  外孙女: { term: '外孙女', gender: 'female', generation: -2, lineage: 'self' },
  伯父: { term: '伯父', gender: 'male', generation: 1, lineage: 'paternal' },
  叔叔: { term: '叔叔', gender: 'male', generation: 1, lineage: 'paternal' },
  姑妈: { term: '姑妈', gender: 'female', generation: 1, lineage: 'paternal' },
  舅舅: { term: '舅舅', gender: 'male', generation: 1, lineage: 'maternal' },
  姨妈: { term: '姨妈', gender: 'female', generation: 1, lineage: 'maternal' },
  侄子: { term: '侄子', gender: 'male', generation: -1, lineage: 'self' },
  侄女: { term: '侄女', gender: 'female', generation: -1, lineage: 'self' },
  外甥: { term: '外甥', gender: 'male', generation: -1, lineage: 'self' },
  外甥女: { term: '外甥女', gender: 'female', generation: -1, lineage: 'self' },
  公公: { term: '公公', gender: 'male', generation: 1, lineage: 'spouse' },
  婆婆: { term: '婆婆', gender: 'female', generation: 1, lineage: 'spouse' },
  岳父: { term: '岳父', gender: 'male', generation: 1, lineage: 'spouse' },
  岳母: { term: '岳母', gender: 'female', generation: 1, lineage: 'spouse' },
};

const PAIRS: Record<string, string> = {
  '爸爸的爸爸': '爷爷', '爸爸的妈妈': '奶奶',
  '妈妈的爸爸': '外公', '妈妈的妈妈': '外婆',
  '爸爸的哥哥': '伯父', '爸爸的弟弟': '叔叔', '爸爸的姐姐': '姑妈', '爸爸的妹妹': '姑妈',
  '妈妈的哥哥': '舅舅', '妈妈的弟弟': '舅舅', '妈妈的姐姐': '姨妈', '妈妈的妹妹': '姨妈',
  '儿子的儿子': '孙子', '儿子的女儿': '孙女', '女儿的儿子': '外孙', '女儿的女儿': '外孙女',
  '哥哥的儿子': '侄子', '弟弟的儿子': '侄子', '姐姐的儿子': '外甥', '妹妹的儿子': '外甥',
  '丈夫的爸爸': '公公', '丈夫的妈妈': '婆婆', '妻子的爸爸': '岳父', '妻子的妈妈': '岳母',
  '爷爷的爸爸': '曾祖父', '爷爷的妈妈': '曾祖母', '奶奶的爸爸': '曾外祖父', '奶奶的妈妈': '曾外祖母',
  '外公的爸爸': '外曾祖父', '外婆的妈妈': '外曾祖母',
};

const EXTRA_KNOWN: Record<string, Person> = {
  曾祖父: { term: '曾祖父', gender: 'male', generation: 3, lineage: 'paternal' },
  曾祖母: { term: '曾祖母', gender: 'female', generation: 3, lineage: 'paternal' },
  曾外祖父: { term: '曾外祖父', gender: 'male', generation: 3, lineage: 'maternal' },
  曾外祖母: { term: '曾外祖母', gender: 'female', generation: 3, lineage: 'maternal' },
  外曾祖父: { term: '外曾祖父', gender: 'male', generation: 3, lineage: 'maternal' },
  外曾祖母: { term: '外曾祖母', gender: 'female', generation: 3, lineage: 'maternal' },
};

function normalize(raw: string): string[] {
  let text = raw.trim().replace(/\s+/g, '').replace(/[，,、/]/g, '的').replace(/的+/g, '的');
  text = text.replace(/^我的/, '');
  const aliases = Object.entries(ALIASES).sort((a, b) => b[0].length - a[0].length);
  for (const [alias, canonical] of aliases) {
    text = text.split(alias).join(canonical);
  }
  const tokens = text.split('的').filter(Boolean);
  if (tokens.length === 0) return [];
  return tokens.slice(0, 6);
}

/** 解析关系链，返回中文称呼与解析路径。 */
export function resolveKinship(raw: string): { term: string; path: string[]; person: Person } | null {
  const tokens = normalize(raw);
  if (tokens.length === 0) return null;

  if (tokens.length === 1) {
    const person = { ...KNOWN, ...EXTRA_KNOWN }[tokens[0]];
    if (!person) return null;
    return { term: person.term, path: [person.term], person };
  }

  let chain = [...tokens];
  const simplified: string[] = [];
  while (chain.length > 1) {
    const pair = `${chain[0]}的${chain[1]}`;
    const merged = PAIRS[pair];
    if (merged) {
      simplified.push(pair);
      chain = [merged, ...chain.slice(2)];
    } else {
      break;
    }
  }

  if (chain.length === 1) {
    const person = { ...KNOWN, ...EXTRA_KNOWN }[chain[0]];
    if (person) return { term: person.term, path: simplified, person };
  }

  // 兜底：按代际与性别给出通俗称呼
  const all = { ...KNOWN, ...EXTRA_KNOWN };
  const first = all[chain[0]];
  const last = all[chain[chain.length - 1]];
  if (first && last) {
    const generation = first.generation + last.generation;
    if (generation >= 2) {
      const term = last.gender === 'female' ? '曾祖母辈' : '曾祖父辈';
      return { term, path: simplified, person: { term, gender: last.gender, generation, lineage: first.lineage } };
    }
    if (generation <= -2) {
      const term = last.gender === 'female' ? '曾孙女辈' : '曾孙辈';
      return { term, path: simplified, person: { term, gender: last.gender, generation, lineage: 'self' } };
    }
  }
  return null;
}

export function calculateKinship(input: Input): CalculationResult {
  const resolved = resolveKinship(input.relation);
  if (!resolved) {
    return {
      summary: [
        { label: '关系链', value: input.relation },
        { label: '识别结果', value: '暂不支持该关系', emphasis: true },
      ],
      notes: [
        '支持常见两代关系链，如「爸爸的爸爸」「妈妈的哥哥」「儿子的女儿」。',
        '也支持直接输入「爷爷」「外公」「舅舅」等单个称呼。',
        '可尝试「父亲」「外祖父」等别名，系统会自动转为标准称呼。',
      ],
    };
  }

  const { person, path } = resolved;
  const generationLabel = person.generation > 0 ? `长辈（高 ${person.generation} 辈）`
    : person.generation < 0 ? `晚辈（低 ${Math.abs(person.generation)} 辈）` : '同辈';

  return {
    formula: '关系链逐步推理：从「我」出发，按「的」拆分关系节点，叠加辈分与性别推得称呼',
    substituted: `输入：${input.relation}`,
    steps: [
      { label: '拆分关系链', expression: `${input.relation} 按「的」拆分`, result: path.length ? path.join(' → ') : person.term },
      { label: '推算辈分与性别', expression: '每步叠加辈分偏移与性别', result: generationLabel },
      { label: '查表或规则得出称呼', expression: '中文亲属称谓规范', result: person.term },
    ],
    summary: [
      { label: '称呼你', value: person.term, emphasis: true, hint: `即「你的${input.relation}」` },
      { label: '辈分', value: generationLabel },
      { label: '性别', value: person.gender === 'male' ? '男' : person.gender === 'female' ? '女' : '不限' },
      { label: '关系链', value: path.length ? path.join(' → ') : person.term },
    ],
    table: {
      title: '常见关系速查',
      columns: ['关系链', '称呼'],
      rows: Object.entries(PAIRS).slice(0, 16).map(([relation, term]) => [relation, term]),
    },
    notes: [
      '按中文亲属称谓逐级推理，支持「X的Y」形式的多级关系链。',
      '部分地区方言称呼差异较大（如「外公」也称「姥爷」），本工具采用通用普通话称谓。',
      '不支持的关系会提示「暂不支持」，可拆成两级重新输入。',
    ],
  };
}

export const kinshipCalculator: CalculatorModule<Input> = {
  id: 'kinship',
  name: '人物关系称呼',
  category: 'daily',
  description: '输入「爸爸的爸爸」等关系链，推理中文亲属称呼',
  fields: [
    { key: 'relation', label: '关系链', type: 'text', placeholder: '如：爸爸的爸爸、妈妈的哥哥', help: '支持「父亲的父亲」「外祖父」等别名' },
  ],
  schema,
  defaults: { relation: '爸爸的爸爸' },
  calculate: calculateKinship,
};
