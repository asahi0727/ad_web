/**
 * マイル積算のざっくり計算。
 * 獲得マイル = 区間マイル × 積算率 × (1 + ボーナス率) を、往復・人数分で合計する。
 * 必要マイル数(特典のチャート)は変わるので持たず、利用者が入力した数と比べるだけにする。
 */

export interface RoutePreset {
  id: string;
  label: string;
  /** 片道の区間マイル */
  miles: number;
}

/** 代表的な路線の区間マイル(片道)。航空会社の区間マイルは大圏距離をもとにしており、JAL・ANA でほぼ共通 */
export const ROUTE_PRESETS: RoutePreset[] = [
  { id: 'hnd-itm', label: '羽田 – 伊丹', miles: 280 },
  { id: 'hnd-cts', label: '羽田 – 新千歳', miles: 510 },
  { id: 'hnd-fuk', label: '羽田 – 福岡', miles: 567 },
  { id: 'hnd-oka', label: '羽田 – 那覇', miles: 984 },
  { id: 'hnd-hij', label: '羽田 – 広島', miles: 414 },
  { id: 'hnd-koj', label: '羽田 – 鹿児島', miles: 601 },
  { id: 'hnd-gmp', label: '羽田 – ソウル(金浦)', miles: 758 },
  { id: 'nrt-tpe', label: '成田 – 台北', miles: 1330 },
  { id: 'nrt-bkk', label: '成田 – バンコク', miles: 2869 },
  { id: 'nrt-hnl', label: '成田 – ホノルル', miles: 3831 },
  { id: 'nrt-lax', label: '成田 – ロサンゼルス', miles: 5458 },
  { id: 'nrt-lhr', label: '成田 – ロンドン', miles: 6214 },
];

/** 積算率の選択肢(%)。運賃の種類で決まる */
export const ACCRUAL_RATES = [30, 50, 70, 75, 100, 125, 150];

export interface MilesInput {
  /** 片道の区間マイル */
  sectorMiles: number;
  /** 積算率(%) */
  ratePercent: number;
  /** ステータスなどのボーナス率(%)。0 なら無し */
  bonusPercent: number;
  roundTrip: boolean;
  people: number;
  /** 比べたい必要マイル数(任意) */
  targetMiles?: number;
}

export interface MilesResult {
  /** 1 人 1 区間の基本マイル(積算率のみ) */
  perSegmentBase: number;
  /** 1 人 1 区間のボーナス分 */
  perSegmentBonus: number;
  /** 1 人分の合計(往復なら 2 区間) */
  perPerson: number;
  /** 全員分の合計 */
  total: number;
  segments: number;
  /** 必要マイルに対する割合(%)。target が無ければ null */
  targetRatio: number | null;
}

export function evaluateMiles(input: MilesInput): MilesResult | { error: string } {
  if (!Number.isFinite(input.sectorMiles) || input.sectorMiles <= 0) return { error: '区間マイルを入力してください。' };
  if (!Number.isFinite(input.ratePercent) || input.ratePercent < 0) return { error: '積算率を選んでください。' };
  if (!Number.isFinite(input.bonusPercent) || input.bonusPercent < 0) return { error: 'ボーナス率は 0 以上で入力してください。' };
  if (!Number.isInteger(input.people) || input.people < 1) return { error: '人数は 1 以上の整数で入力してください。' };
  const perSegmentBase = Math.floor(input.sectorMiles * input.ratePercent / 100);
  const perSegmentBonus = Math.floor(input.sectorMiles * input.ratePercent / 100 * input.bonusPercent / 100);
  const segments = input.roundTrip ? 2 : 1;
  const perPerson = (perSegmentBase + perSegmentBonus) * segments;
  const total = perPerson * input.people;
  const targetRatio = input.targetMiles && input.targetMiles > 0 ? Math.round((total / input.targetMiles) * 1000) / 10 : null;
  return { perSegmentBase, perSegmentBonus, perPerson, total, segments, targetRatio };
}
