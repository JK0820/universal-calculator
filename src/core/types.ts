import type { z } from 'zod';

export type CategoryId = 'finance' | 'math' | 'daily' | 'health' | 'utility';

export interface CategoryMeta {
  id: CategoryId;
  name: string;
  description: string;
}

export const CATEGORIES: CategoryMeta[] = [
  { id: 'finance', name: '金融财务', description: '房贷、贷款、个税、社保与投资回报' },
  { id: 'math', name: '学科公式', description: '人教版数学与中学物理公式速查速算' },
  { id: 'daily', name: '日常生活', description: '汇率换算、人民币大写与亲属称呼' },
  { id: 'health', name: '健康生活', description: 'BMI、基础代谢与身体指标' },
  { id: 'utility', name: '实用工具', description: '日期、进制与单位换算' },
];

export interface FieldOption {
  label: string;
  value: string;
}

export interface FieldDef {
  key: string;
  label: string;
  type: 'number' | 'select' | 'text';
  unit?: string;
  options?: FieldOption[];
  min?: number;
  max?: number;
  step?: number | 'any';
  placeholder?: string;
  help?: string;
}

export interface ResultItem {
  label: string;
  value: string;
  hint?: string;
  emphasis?: boolean;
}

export interface ResultTable {
  title: string;
  columns: string[];
  rows: (string | number)[][];
}

export interface ResultChart {
  title: string;
  points: { label: string; value: number }[];
  yUnit?: string;
}

/** 计算过程中的一步：代入表达式 + 中间结果 */
export interface FormulaStep {
  label?: string;
  expression: string;
  result?: string;
}

/** 数形结合：几何图形 */
export interface ShapeDiagram {
  kind: 'shape';
  title: string;
  shape: 'square' | 'rectangle' | 'circle' | 'triangle' | 'trapezoid' | 'ellipse' | 'sector'
    | 'cube' | 'cuboid' | 'cylinder' | 'cone' | 'sphere';
  dims: Record<string, number>;
  caption?: string;
}

/** 数形结合：区间仪表（BMI、血压等） */
export interface GaugeDiagram {
  kind: 'gauge';
  title: string;
  value: number;
  valueText: string;
  min: number;
  max: number;
  zones: { label: string; from: number; to: number; color: string }[];
  unit?: string;
}

/** 数形结合：对比条形 */
export interface BarsDiagram {
  kind: 'bars';
  title: string;
  items: { label: string; value: number; valueText?: string; color?: string }[];
  unit?: string;
}

export type ResultDiagram = ShapeDiagram | GaugeDiagram | BarsDiagram;

export interface CalculationResult {
  summary: ResultItem[];
  /** 公式（符号形式） */
  formula?: string;
  /** 代入数值后的公式 */
  substituted?: string;
  /** 分步计算过程 */
  steps?: FormulaStep[];
  table?: ResultTable;
  chart?: ResultChart;
  /** 数形结合图（可多张） */
  diagrams?: ResultDiagram[];
  notes?: string[];
}

export type FieldResolver = (values: Record<string, unknown>) => FieldDef[];

export interface CalculatorModule<
  TInput extends Record<string, unknown> = Record<string, unknown>,
> {
  id: string;
  name: string;
  category: CategoryId;
  description: string;
  fields: FieldDef[] | FieldResolver;
  schema: z.ZodType<TInput>;
  defaults: TInput;
  calculate: (input: TInput) => CalculationResult;
}

export type AnyCalculator = CalculatorModule<Record<string, unknown>>;
