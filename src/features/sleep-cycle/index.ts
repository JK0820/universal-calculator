import { z } from 'zod';
import type { CalculatorModule, CalculationResult } from '../../core/types';

const schema = z.object({
  mode: z.enum(['by-wake', 'by-sleep']),
  time: z.string().min(1, '请填写时间'),
  fallAsleepMinutes: z.number().int().min(0).max(90),
});

type Input = z.infer<typeof schema>;

const CYCLE_MIN = 90;

function parseTime(time: string): number {
  const match = time.trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!match) throw new Error('时间格式应为 HH:MM，如 07:00');
  const h = Number(match[1]);
  const m = Number(match[2]);
  if (h > 23 || m > 59) throw new Error('时间不合法');
  return h * 60 + m;
}

function formatMinutes(total: number): string {
  const normalized = ((total % 1440) + 1440) % 1440;
  const h = Math.floor(normalized / 60);
  const m = normalized % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function calculateSleepCycle(input: Input) {
  const target = parseTime(input.time);
  const suggestions: string[] = [];
  const cyclesList: number[] = [];
  for (let cycles = 6; cycles >= 3; cycles -= 1) {
    const sleepMin = cycles * CYCLE_MIN;
    const clock = input.mode === 'by-wake'
      ? target - input.fallAsleepMinutes - sleepMin
      : target + input.fallAsleepMinutes + sleepMin;
    suggestions.push(formatMinutes(clock));
    cyclesList.push(cycles);
  }
  return { suggestions, cyclesList, sleepMin: cyclesList.map((c) => c * CYCLE_MIN) };
}

function buildResult(input: Input): CalculationResult {
  const r = calculateSleepCycle(input);
  const rows = r.cyclesList.map((cycle, index) => [
    `${cycle} 个周期`,
    `${cycle * CYCLE_MIN} 分钟`,
    r.suggestions[index],
  ]);
  return {
    formula: '睡眠周期 = 90 分钟/周期；入睡时间 = 目标起床时刻 − 入睡耗时 − 周期数 × 90 分钟',
    substituted: input.mode === 'by-wake'
      ? `起床 ${input.time}，入睡耗时 ${input.fallAsleepMinutes} 分钟，求建议入睡时刻`
      : `上床 ${input.time}，入睡耗时 ${input.fallAsleepMinutes} 分钟，求建议起床时刻`,
    steps: [
      { label: '确定单周期', expression: '1 个睡眠周期', result: `${CYCLE_MIN} 分钟` },
      { label: '计入入睡耗时', expression: `额外预留 ${input.fallAsleepMinutes} 分钟`, result: '躺下 ≠ 入睡' },
      { label: '计算各周期时刻', expression: input.mode === 'by-wake' ? '起床时刻 − 入睡耗时 − n×90' : '上床时刻 + 入睡耗时 + n×90', result: `3–6 个周期各对应时刻见下表` },
    ],
    diagrams: [{
      kind: 'bars',
      title: '睡眠时长对照 · 数形结合',
      items: r.cyclesList.map((cycle, index) => ({
        label: `${cycle} 个周期 → ${r.suggestions[index]}`,
        value: cycle * CYCLE_MIN,
        valueText: `${cycle * CYCLE_MIN} 分钟`,
        color: cycle === 5 ? '#4fb3a4' : '#7fa9e0',
      })),
      unit: ' 分钟',
    }],
    summary: [
      { label: '推荐（5 个周期）', value: r.suggestions[1] ?? r.suggestions[0], hint: '7.5 小时睡眠', emphasis: true },
      { label: '次选（6 个周期）', value: r.suggestions[0], hint: '9 小时睡眠' },
      { label: '次选（4 个周期）', value: r.suggestions[2], hint: '6 小时睡眠' },
      { label: '最少（3 个周期）', value: r.suggestions[3], hint: '4.5 小时睡眠' },
    ],
    table: {
      title: '各周期建议时刻',
      columns: ['周期数', '睡眠时长', input.mode === 'by-wake' ? '建议入睡时刻' : '建议起床时刻'],
      rows,
    },
    notes: [
      '每个睡眠周期约 90 分钟，完整周期结束时醒来更易清醒（浅睡阶段）。',
      '入睡耗时平均 10–15 分钟，已在计算中扣除，请按自身情况调整。',
      '成人一般建议 4–6 个周期（6–9 小时）；长期睡眠不足影响健康，本工具不构成医疗建议。',
    ],
  };
}

export const sleepCycleCalculator: CalculatorModule<Input> = {
  id: 'sleep-cycle',
  name: '睡眠周期计算器',
  category: 'health',
  description: '按 90 分钟睡眠周期反推最佳入睡时刻或起床时刻，在浅睡阶段醒来更清醒',
  fields: [
    {
      key: 'mode',
      label: '计算方式',
      type: 'select',
      options: [
        { label: '我几点起床 → 求入睡时刻', value: 'by-wake' },
        { label: '我几点上床 → 求起床时刻', value: 'by-sleep' },
      ],
    },
    { key: 'time', label: '时间', type: 'text', placeholder: 'HH:MM', help: '格式如 07:00' },
    { key: 'fallAsleepMinutes', label: '入睡耗时', type: 'number', unit: '分钟', min: 0, max: 90, step: 5, help: '躺下到睡着的估计时间' },
  ],
  schema,
  defaults: { mode: 'by-wake', time: '07:00', fallAsleepMinutes: 15 },
  calculate: buildResult,
};
