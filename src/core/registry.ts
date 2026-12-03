import type { CalculatorModule, CategoryId } from './types';

const registry = new Map<string, CalculatorModule<any>>();

export function registerCalculator(calculator: CalculatorModule<any>): void {
  if (registry.has(calculator.id)) {
    throw new Error(`[registry] 重复的计算器 id: ${calculator.id}`);
  }
  registry.set(calculator.id, calculator);
}

export function listCalculators(category?: CategoryId): CalculatorModule<any>[] {
  const all = Array.from(registry.values());
  return category ? all.filter((item) => item.category === category) : all;
}

export function getCalculator(id: string): CalculatorModule<any> | undefined {
  return registry.get(id);
}
