import { describe, expect, it } from 'vitest';
import { ACCRUAL_RATES, ROUTE_PRESETS, evaluateMiles } from '../src/lib/tools/miles';

function result(input: Parameters<typeof evaluateMiles>[0]) {
  const r = evaluateMiles(input);
  if ('error' in r) throw new Error(r.error);
  return r;
}

describe('presets', () => {
  it('have unique ids and positive miles', () => {
    const ids = new Set(ROUTE_PRESETS.map((p) => p.id));
    expect(ids.size).toBe(ROUTE_PRESETS.length);
    expect(ROUTE_PRESETS.every((p) => p.miles > 0)).toBe(true);
    expect(ACCRUAL_RATES).toContain(100);
  });
});

describe('evaluateMiles', () => {
  it('multiplies sector miles by the rate and floors', () => {
    const r = result({ sectorMiles: 567, ratePercent: 75, bonusPercent: 0, roundTrip: false, people: 1 });
    expect(r.perSegmentBase).toBe(425); // 567 * 0.75 = 425.25
    expect(r.perSegmentBonus).toBe(0);
    expect(r.total).toBe(425);
  });
  it('adds bonus, round trip and people', () => {
    const r = result({ sectorMiles: 1000, ratePercent: 100, bonusPercent: 50, roundTrip: true, people: 2 });
    expect(r.perSegmentBonus).toBe(500);
    expect(r.perPerson).toBe(3000);
    expect(r.total).toBe(6000);
    expect(r.segments).toBe(2);
  });
  it('compares against a target when given', () => {
    const r = result({ sectorMiles: 1000, ratePercent: 100, bonusPercent: 0, roundTrip: false, people: 1, targetMiles: 4000 });
    expect(r.targetRatio).toBe(25);
    expect(result({ sectorMiles: 1000, ratePercent: 100, bonusPercent: 0, roundTrip: false, people: 1 }).targetRatio).toBeNull();
  });
  it('validates input', () => {
    expect(evaluateMiles({ sectorMiles: 0, ratePercent: 100, bonusPercent: 0, roundTrip: false, people: 1 })).toEqual({ error: expect.stringContaining('区間マイル') });
    expect(evaluateMiles({ sectorMiles: 100, ratePercent: 100, bonusPercent: 0, roundTrip: false, people: 0 })).toEqual({ error: expect.stringContaining('人数') });
  });
});
