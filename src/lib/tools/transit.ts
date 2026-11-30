/**
 * 乗り継ぎ時間チェッカーの計算ロジック。
 * 空港・航空会社が定める最低乗継時間(MCT)は使わず、一般的な時間配分の「目安」で
 * 余裕度を 3 段階で返す。数値はすべて分。
 */

export type Legs = 'dom-dom' | 'dom-intl' | 'intl-dom' | 'intl-intl';
export type Ticket = 'through' | 'separate';
export type Terminal = 'same' | 'different' | 'unknown';

export interface TransitInput {
  /** 到着時刻 "HH:MM" */
  arrival: string;
  /** 次の便の出発時刻 "HH:MM" */
  departure: string;
  legs: Legs;
  ticket: Ticket;
  terminal: Terminal;
  /** 預け荷物があるか */
  checkedBag: boolean;
}

export interface BudgetItem {
  label: string;
  minutes: number;
}

export type Verdict = 'ok' | 'tight' | 'short';

export interface TransitResult {
  /** 乗り継ぎに使える時間 */
  available: number;
  /** 目安として必要な時間(余裕分を除く) */
  required: number;
  /** 遅延に備えて上乗せしたい時間 */
  buffer: number;
  items: BudgetItem[];
  verdict: Verdict;
  notes: string[];
}

/** 余裕ありと判定するために上乗せする時間 */
export const BUFFER_MINUTES = 30;

/** "HH:MM" を 0〜1439 の分に変換する。形式が不正なら null */
export function parseTime(value: string): number | null {
  const m = /^(\d{1,2}):(\d{2})$/.exec(value.trim());
  if (!m) return null;
  const h = Number(m[1]);
  const min = Number(m[2]);
  if (h > 23 || min > 59) return null;
  return h * 60 + min;
}

/** 到着から出発までの分。出発が到着より前なら翌日扱い */
export function minutesBetween(arrival: number, departure: number): number {
  const diff = departure - arrival;
  return diff >= 0 ? diff : diff + 24 * 60;
}

export function formatMinutes(total: number): string {
  const h = Math.floor(total / 60);
  const m = total % 60;
  if (h === 0) return `${m} 分`;
  if (m === 0) return `${h} 時間`;
  return `${h} 時間 ${m} 分`;
}

/** 入力から必要時間の内訳を組み立てる */
export function buildBudget(input: Omit<TransitInput, 'arrival' | 'departure'>): { items: BudgetItem[]; notes: string[] } {
  const items: BudgetItem[] = [];
  const notes: string[] = [];
  const arrivesIntl = input.legs === 'intl-dom' || input.legs === 'intl-intl';
  const departsIntl = input.legs === 'dom-intl' || input.legs === 'intl-intl';

  items.push({ label: '降機して通路に出るまで', minutes: 20 });

  if (input.terminal === 'different') {
    items.push({ label: 'ターミナル間の移動', minutes: 20 });
  } else if (input.terminal === 'unknown') {
    items.push({ label: 'ターミナル間の移動(不明のため見込み)', minutes: 20 });
    notes.push('到着と出発のターミナルが同じと分かれば、移動の 20 分は不要になります。搭乗券や航空会社のサイトで確認してください。');
  }

  if (arrivesIntl) {
    if (input.legs === 'intl-intl' && input.ticket === 'through') {
      items.push({ label: '乗り継ぎ用の保安検査', minutes: 25 });
      notes.push('国際線どうしの通しの予約では、入国せずに乗り継ぎエリアで保安検査だけ受け直す流れが一般的です。空港によっては入国が必要になるので、航空会社の案内で確認してください。');
    } else {
      items.push({ label: '入国審査と税関', minutes: 45 });
    }
  }

  if (input.ticket === 'separate') {
    if (input.checkedBag) {
      items.push({ label: '預け荷物の受け取り', minutes: 30 });
    }
    items.push({ label: departsIntl ? '国際線のチェックインと保安検査・出国審査' : '国内線のチェックインと保安検査', minutes: departsIntl ? 90 : 45 });
    notes.push('別々に買った航空券(別切り)では、前の便が遅れても次の便は待ってくれません。乗り遅れた場合の払い戻しや振り替えも原則ありません。');
  } else {
    if (input.checkedBag && arrivesIntl && input.legs === 'intl-dom') {
      items.push({ label: '預け荷物の受け取りと再預け', minutes: 30 });
      notes.push('国際線から国内線へ乗り継ぐときは、通しの予約でも税関検査のために預け荷物をいったん受け取る必要があります。');
    }
    if (departsIntl && !arrivesIntl) {
      items.push({ label: '出国審査と保安検査', minutes: 40 });
    }
    if (input.legs === 'dom-dom' && input.terminal === 'different') {
      items.push({ label: '保安検査の受け直し', minutes: 20 });
    }
    notes.push('同じ予約(通し)の乗り継ぎなら、航空会社が最低乗継時間を守って発券しているので、前の便が遅れたときは航空会社が振り替えに対応します。');
  }

  return { items, notes };
}

export function evaluateTransit(input: TransitInput): TransitResult | { error: string } {
  const a = parseTime(input.arrival);
  const d = parseTime(input.departure);
  if (a === null || d === null) return { error: '時刻は「HH:MM」の形で入力してください。' };
  const available = minutesBetween(a, d);
  const { items, notes } = buildBudget(input);
  const required = items.reduce((sum, item) => sum + item.minutes, 0);
  const verdict: Verdict = available >= required + BUFFER_MINUTES ? 'ok' : available >= required ? 'tight' : 'short';
  if (available > 12 * 60) {
    notes.unshift('乗り継ぎ時間が 12 時間を超えています。前泊や空港の外での待ち時間も含めて計画するとよいでしょう。');
  }
  return { available, required, buffer: BUFFER_MINUTES, items, verdict, notes };
}

export const VERDICT_LABEL: Record<Verdict, { title: string; body: string }> = {
  ok: { title: '余裕あり', body: '目安の時間に加えて、30 分以上の遅延にも耐えられます。' },
  tight: { title: 'ぎりぎり', body: '目安の時間は足りていますが、前の便が少し遅れると危なくなります。' },
  short: { title: '足りない可能性が高い', body: '目安の時間に届いていません。便の変更や前泊を検討してください。' },
};
