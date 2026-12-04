import { describe, expect, it } from 'vitest';
import { calculateSleepCycle } from './index';

describe('calculateSleepCycle', () => {
  it('by-wake 07:00 with 15min fall asleep gives 6 suggestions', () => {
    const r = calculateSleepCycle({ mode: 'by-wake', time: '07:00', fallAsleepMinutes: 15 });
    expect(r.suggestions).toHaveLength(4);
    expect(r.cyclesList).toEqual([6, 5, 4, 3]);
    // 5 cycles = 450 min sleep + 15 fall asleep = 465 min before 07:00 → 23:15
    expect(r.suggestions[1]).toBe('23:15');
  });

  it('by-sleep 23:00 computes wake times', () => {
    const r = calculateSleepCycle({ mode: 'by-sleep', time: '23:00', fallAsleepMinutes: 15 });
    // 5 cycles wake = 23:00 + 15 + 450 = 06:45
    expect(r.suggestions[1]).toBe('06:45');
  });

  it('throws on bad time format', () => {
    expect(() => calculateSleepCycle({ mode: 'by-wake', time: 'abc', fallAsleepMinutes: 0 })).toThrow();
  });
});
