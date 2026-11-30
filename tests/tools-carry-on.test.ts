import { describe, expect, it } from 'vitest';
import { RULES, evaluateCarryOn, sortDims } from '../src/lib/tools/carry-on';

function result(dims: [number, number, number], weightKg?: number) {
  const r = evaluateCarryOn({ dims, weightKg });
  if ('error' in r) throw new Error(r.error);
  return r;
}

describe('sortDims', () => {
  it('sorts longest first', () => {
    expect(sortDims([25, 55, 40])).toEqual([55, 40, 25]);
  });
});

describe('evaluateCarryOn', () => {
  it('has four rules in a fixed order', () => {
    expect(RULES.map((r) => r.id)).toEqual(['domestic-large', 'domestic-small', 'lcc', 'intl']);
  });
  it('accepts a 55x40x20 10kg bag on large domestic aircraft but not small ones', () => {
    const r = result([40, 20, 55], 10);
    const byId = Object.fromEntries(r.verdicts.map((v) => [v.rule.id, v]));
    expect(r.sum).toBe(115);
    expect(byId['domestic-large'].ok).toBe(true);
    expect(byId['domestic-small'].ok).toBe(false);
    expect(byId['domestic-small'].overDims).toEqual([0, 1]);
    expect(byId['lcc'].sizeOk).toBe(true);
    expect(byId['lcc'].weightOk).toBe(false);
    expect(byId['lcc'].ok).toBe(false);
  });
  it('fails the 3-side sum even when each side fits', () => {
    const r = result([55, 40, 25]);
    // 55+40+25 = 120 > 115 なので合計で NG
    expect(r.verdicts[0].sumOk).toBe(false);
    expect(r.verdicts[0].sizeOk).toBe(false);
  });
  it('leaves weight undecided when not given', () => {
    const r = result([50, 35, 20]);
    expect(r.verdicts[0].weightOk).toBeNull();
    expect(r.verdicts[0].ok).toBe(true);
  });
  it('rejects non-positive dimensions', () => {
    expect(evaluateCarryOn({ dims: [0, 40, 25] })).toEqual({ error: expect.stringContaining('cm') });
    expect(evaluateCarryOn({ dims: [50, 40, 25], weightKg: -1 })).toEqual({ error: expect.stringContaining('0 以上') });
  });
});
