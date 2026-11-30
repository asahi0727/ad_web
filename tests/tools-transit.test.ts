import { describe, expect, it } from 'vitest';
import { BUFFER_MINUTES, buildBudget, evaluateTransit, formatMinutes, minutesBetween, parseTime } from '../src/lib/tools/transit';

describe('parseTime', () => {
  it('parses HH:MM', () => {
    expect(parseTime('09:05')).toBe(545);
    expect(parseTime('23:59')).toBe(1439);
    expect(parseTime(' 7:30 ')).toBe(450);
  });
  it('rejects invalid values', () => {
    expect(parseTime('24:00')).toBeNull();
    expect(parseTime('9')).toBeNull();
    expect(parseTime('abc')).toBeNull();
  });
});

describe('minutesBetween', () => {
  it('wraps past midnight', () => {
    expect(minutesBetween(600, 700)).toBe(100);
    expect(minutesBetween(23 * 60, 1 * 60)).toBe(120);
  });
});

describe('formatMinutes', () => {
  it('formats hours and minutes', () => {
    expect(formatMinutes(45)).toBe('45 分');
    expect(formatMinutes(120)).toBe('2 時間');
    expect(formatMinutes(95)).toBe('1 時間 35 分');
  });
});

describe('buildBudget', () => {
  it('domestic through ticket, same terminal: only deplaning', () => {
    const { items } = buildBudget({ legs: 'dom-dom', ticket: 'through', terminal: 'same', checkedBag: true });
    expect(items.map((i) => i.label)).toEqual(['降機して通路に出るまで']);
  });
  it('separate ticket with bag adds claim and check-in', () => {
    const { items, notes } = buildBudget({ legs: 'dom-dom', ticket: 'separate', terminal: 'same', checkedBag: true });
    expect(items.map((i) => i.label)).toContain('預け荷物の受け取り');
    expect(items.map((i) => i.label)).toContain('国内線のチェックインと保安検査');
    expect(notes.join('')).toContain('別切り');
  });
  it('international arrival through to domestic needs immigration and bag re-check', () => {
    const { items } = buildBudget({ legs: 'intl-dom', ticket: 'through', terminal: 'same', checkedBag: true });
    const labels = items.map((i) => i.label);
    expect(labels).toContain('入国審査と税関');
    expect(labels).toContain('預け荷物の受け取りと再預け');
  });
  it('international to international through ticket uses transit security instead of immigration', () => {
    const { items } = buildBudget({ legs: 'intl-intl', ticket: 'through', terminal: 'same', checkedBag: true });
    const labels = items.map((i) => i.label);
    expect(labels).toContain('乗り継ぎ用の保安検査');
    expect(labels).not.toContain('入国審査と税関');
  });
  it('unknown terminal adds a provisional transfer and a note', () => {
    const { items, notes } = buildBudget({ legs: 'dom-dom', ticket: 'through', terminal: 'unknown', checkedBag: false });
    expect(items.some((i) => i.label.includes('ターミナル間の移動'))).toBe(true);
    expect(notes.some((n) => n.includes('20 分は不要'))).toBe(true);
  });
});

describe('evaluateTransit', () => {
  const base = { legs: 'dom-dom' as const, ticket: 'through' as const, terminal: 'same' as const, checkedBag: false };
  it('returns an error for bad time', () => {
    expect(evaluateTransit({ ...base, arrival: 'x', departure: '10:00' })).toEqual({ error: expect.stringContaining('HH:MM') });
  });
  it('grades ok / tight / short around the required time', () => {
    const r1 = evaluateTransit({ ...base, arrival: '10:00', departure: '10:50' });
    const r2 = evaluateTransit({ ...base, arrival: '10:00', departure: '10:25' });
    const r3 = evaluateTransit({ ...base, arrival: '10:00', departure: '10:15' });
    if ('error' in r1 || 'error' in r2 || 'error' in r3) throw new Error('unexpected error');
    expect(r1.required).toBe(20);
    expect(r1.buffer).toBe(BUFFER_MINUTES);
    expect(r1.verdict).toBe('ok');
    expect(r2.verdict).toBe('tight');
    expect(r3.verdict).toBe('short');
  });
  it('adds a long-layover note past 12 hours', () => {
    const r = evaluateTransit({ ...base, arrival: '08:00', departure: '22:00' });
    if ('error' in r) throw new Error('unexpected error');
    expect(r.notes[0]).toContain('12 時間');
  });
});
