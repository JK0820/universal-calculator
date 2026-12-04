import { z } from 'zod';
import type { CalculatorModule, CalculationResult } from '../../core/types';

const schema = z.object({
  systolic: z.number().min(50).max(260),
  diastolic: z.number().min(30).max(160),
  age: z.number().int().min(1).max(120),
});

type Input = z.infer<typeof schema>;

interface BpLevel {
  key: string;
  label: string;
  systolic: [number, number];
  diastolic: [number, number];
  color: string;
  advice: string;
}

const LEVELS: BpLevel[] = [
  { key: 'normal', label: '正常血压', systolic: [0, 120], diastolic: [0, 80], color: '#4fb3a4', advice: '保持健康生活方式，每年测量 1–2 次' },
  { key: 'elevated', label: '正常高值', systolic: [120, 140], diastolic: [80, 90], color: '#7fa9e0', advice: '注意低盐饮食、规律运动，每月监测' },
  { key: 'high1', label: '高血压 1 级', systolic: [140, 160], diastolic: [90, 100], color: '#e8b84a', advice: '建议就医评估，改善生活方式，遵医嘱是否用药' },
  { key: 'high2', label: '高血压 2 级', systolic: [160, 180], diastolic: [100, 110], color: '#e07a5f', advice: '尽快就医，通常需要药物治疗并定期随访' },
  { key: 'high3', label: '高血压 3 级', systolic: [180, 300], diastolic: [110, 200], color: '#c4453c', advice: '立即就医，警惕高血压危象风险' },
];

function classify(systolic: number, diastolic: number): BpLevel {
  // 取收缩压/舒张压中更高等级
  let result = LEVELS[0];
  for (const level of LEVELS) {
    const sIn = systolic >= level.systolic[0] && systolic < level.systolic[1];
    const dIn = diastolic >= level.diastolic[0] && diastolic < level.diastolic[1];
    if (sIn || dIn) {
      const sIdx = LEVELS.indexOf(level);
      if (sIdx >= LEVELS.indexOf(result)) result = level;
    }
  }
  return result;
}

export function calculateBloodPressure(input: Input) {
  const level = classify(input.systolic, input.diastolic);
  const map = Number(((2 / 3) * input.diastolic + (1 / 3) * input.systolic).toFixed(1));
  const pulsePressure = input.systolic - input.diastolic;
  return { level, map, pulsePressure };
}

function buildResult(input: Input): CalculationResult {
  const r = calculateBloodPressure(input);
  return {
    formula: '收缩压/舒张压分级（取较高者）；平均动脉压 MAP ≈ 舒张压 + 1/3 脉压；脉压 = 收缩压 − 舒张压',
    substituted: `${input.systolic} / ${input.diastolic} mmHg，年龄 ${input.age} 岁`,
    steps: [
      { label: '读取血压值', expression: `收缩压 ${input.systolic}，舒张压 ${input.diastolic}`, result: `${input.systolic}/${input.diastolic} mmHg` },
      { label: '计算脉压', expression: `${input.systolic} − ${input.diastolic}`, result: `${r.pulsePressure} mmHg` },
      { label: '计算平均动脉压', expression: `${input.diastolic} + (${input.systolic} − ${input.diastolic}) ÷ 3`, result: `${r.map} mmHg` },
      { label: '对照分级标准', expression: '取收缩压/舒张压中较高分级', result: r.level.label },
    ],
    diagrams: [{
      kind: 'gauge',
      title: '血压分级 · 数形结合',
      value: input.systolic,
      valueText: `${input.systolic}/${input.diastolic}`,
      min: 80,
      max: 200,
      unit: 'mmHg（收缩压）',
      zones: LEVELS.map((level) => ({
        label: level.label.replace('高血压', '高').replace('正常', ''),
        from: Math.max(level.systolic[0], 80),
        to: Math.min(level.systolic[1], 200),
        color: level.color,
      })),
    }],
    summary: [
      { label: '血压分级', value: r.level.label, hint: `${input.systolic}/${input.diastolic} mmHg`, emphasis: true },
      { label: '建议', value: r.level.advice },
      { label: '脉压', value: `${r.pulsePressure} mmHg`, hint: '正常约 30–40' },
      { label: '平均动脉压 MAP', value: `${r.map} mmHg` },
    ],
    notes: [
      '分级参考《中国高血压防治指南》：正常 <120/80，正常高值 120–139/80–89，1 级 ≥140/90，2 级 ≥160/100，3 级 ≥180/110（单位 mmHg）。',
      '血压随情绪、运动、时段波动，诊断需非同日三次测量均值。',
      '本工具仅供健康自测参考，不能替代医生诊断；如出现头晕、胸闷等症状请立即就医。',
    ],
  };
}

export const bloodPressureCalculator: CalculatorModule<Input> = {
  id: 'blood-pressure',
  name: '血压分类计算器',
  category: 'health',
  description: '按中国高血压防治指南对血压分级，计算脉压与平均动脉压并给出健康建议',
  fields: [
    { key: 'systolic', label: '收缩压（高压）', type: 'number', unit: 'mmHg', min: 50, max: 260, step: 1 },
    { key: 'diastolic', label: '舒张压（低压）', type: 'number', unit: 'mmHg', min: 30, max: 160, step: 1 },
    { key: 'age', label: '年龄', type: 'number', unit: '岁', min: 1, max: 120, step: 1 },
  ],
  schema,
  defaults: { systolic: 118, diastolic: 76, age: 35 },
  calculate: buildResult,
};
