/**
 * 機内持ち込みサイズ判定のロジック。
 * 国内線の基準(座席数 100 席以上 / 未満)は国土交通省の統一基準で安定しているため数値を持つ。
 * LCC と国際線は航空会社ごとに違うので、代表的な範囲を「目安」として扱う。
 */

export interface SizeRule {
  id: string;
  label: string;
  /** 長い順に並べた 3 辺の上限(cm) */
  dims: [number, number, number];
  /** 3 辺合計の上限(cm)。無い場合は undefined */
  sum?: number;
  /** 重量の上限(kg) */
  weightKg: number;
  /** 目安かどうか(航空会社により異なる) */
  approximate: boolean;
  note: string;
}

export const RULES: SizeRule[] = [
  {
    id: 'domestic-large',
    label: '国内線(座席数 100 席以上)',
    dims: [55, 40, 25],
    sum: 115,
    weightKg: 10,
    approximate: false,
    note: '大手・中堅航空会社の多くの機材が当てはまります。',
  },
  {
    id: 'domestic-small',
    label: '国内線(座席数 100 席未満)',
    dims: [45, 35, 20],
    sum: 100,
    weightKg: 10,
    approximate: false,
    note: 'プロペラ機や小型ジェット機の路線はこちらです。',
  },
  {
    id: 'lcc',
    label: 'LCC(目安)',
    dims: [55, 40, 25],
    sum: 115,
    weightKg: 7,
    approximate: true,
    note: '重さは 7 kg 前後が一般的で、身の回り品と合わせて計る会社が多いです。辺の長さは会社ごとに違います。',
  },
  {
    id: 'intl',
    label: '国際線 大手(目安)',
    dims: [56, 40, 25],
    sum: 115,
    weightKg: 10,
    approximate: true,
    note: '多くの会社が 3 辺合計 115 cm 前後です。重さは 7〜10 kg と幅があります。',
  },
];

export interface CarryOnInput {
  /** 3 辺の長さ(cm)。順不同 */
  dims: [number, number, number];
  /** 重さ(kg)。未入力なら undefined */
  weightKg?: number;
}

export interface RuleVerdict {
  rule: SizeRule;
  sizeOk: boolean;
  /** 超えている辺(長い順の位置: 0,1,2)。空なら辺は OK */
  overDims: number[];
  sumOk: boolean;
  weightOk: boolean | null;
  ok: boolean;
}

export interface CarryOnResult {
  sorted: [number, number, number];
  sum: number;
  verdicts: RuleVerdict[];
}

export function sortDims(dims: [number, number, number]): [number, number, number] {
  const s = [...dims].sort((a, b) => b - a);
  return [s[0], s[1], s[2]];
}

export function evaluateCarryOn(input: CarryOnInput): CarryOnResult | { error: string } {
  if (input.dims.some((v) => !Number.isFinite(v) || v <= 0)) return { error: '3 辺の長さを cm で入力してください。' };
  if (input.weightKg !== undefined && (!Number.isFinite(input.weightKg) || input.weightKg < 0)) return { error: '重さは 0 以上の数で入力してください。' };
  const sorted = sortDims(input.dims);
  const sum = sorted[0] + sorted[1] + sorted[2];
  const verdicts = RULES.map((rule) => {
    const overDims = sorted.map((v, i) => (v > rule.dims[i] ? i : -1)).filter((i) => i >= 0);
    const sumOk = rule.sum === undefined || sum <= rule.sum;
    const sizeOk = overDims.length === 0 && sumOk;
    const weightOk = input.weightKg === undefined ? null : input.weightKg <= rule.weightKg;
    return { rule, sizeOk, overDims, sumOk, weightOk, ok: sizeOk && weightOk !== false };
  });
  return { sorted, sum, verdicts };
}
