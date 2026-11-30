/**
 * 道具箱(計算ツール)の一覧。ページ、トップの節、ヘッダーの導線で共通に使う。
 * icon は 48x48 の SVG パス(塗りは currentColor)。
 */
export interface ToolMeta {
  id: string;
  /** ルート相対パス(base なし) */
  path: string;
  name: string;
  /** 一覧カードに出す 1 文 */
  lead: string;
  /** meta description(80〜120 字) */
  description: string;
  icon: string;
  /** 関連記事のスラッグ */
  related: string[];
}

export const TOOLS: ToolMeta[] = [
  {
    id: 'transit-time',
    path: '/tools/transit-time/',
    name: '乗り継ぎ時間チェッカー',
    lead: '到着と出発の時刻、乗り継ぎの種類を選ぶと、余裕があるかを 3 段階で判定します。',
    description:
      '飛行機の乗り継ぎ時間が足りるかを、到着・出発時刻と乗り継ぎの種類(国内・国際、通し・別切り、ターミナル移動、預け荷物)から目安で判定します。必要時間の内訳と注意点も表示します。',
    // 時計
    icon:
      'M24 4a20 20 0 1 1 0 40 20 20 0 0 1 0-40zm0 5a15 15 0 1 0 0 30 15 15 0 0 0 0-30zm-2 6h4v9.2l6.4 3.7-2 3.4L22 26V15z',
    related: ['transit-basics', 'flight-delay-cancellation-guide', 'domestic-flight-day-flow'],
  },
  {
    id: 'carry-on-size',
    path: '/tools/carry-on-size/',
    name: '機内持ち込みサイズ判定',
    lead: 'かばんの 3 辺と重さを入れると、国内線・LCC・国際線の目安に収まるかを一度に確認できます。',
    description:
      '手荷物の 3 辺の長さと重さを入力すると、国内線(座席数 100 席以上・未満)、LCC の目安、国際線大手の目安それぞれで機内持ち込みできそうかを判定します。超えている辺も表示します。',
    // キャリーケースの正面
    icon:
      'M18 4h12a3 3 0 0 1 3 3v5h5a4 4 0 0 1 4 4v22a4 4 0 0 1-4 4h-1v2h-4v-2H15v2h-4v-2h-1a4 4 0 0 1-4-4V16a4 4 0 0 1 4-4h5V7a3 3 0 0 1 3-3zm1 4v4h10V8H19zm-4 10v16h18V18H15z',
    related: ['carry-on-checklist', 'haneda-domestic-new-rules', 'compression-bag-vs-packing-cube'],
  },
  {
    id: 'mile-estimate',
    path: '/tools/mile-estimate/',
    name: 'マイル積算のざっくり計算',
    lead: '路線と運賃の積算率を選ぶと、1 回の搭乗で貯まるマイルの目安が分かります。',
    description:
      '区間マイルと運賃の積算率、ボーナス率、往復・人数から、搭乗で貯まるマイルの目安を計算します。代表的な国内線・国際線の区間マイルを選ぶだけでも使えます。必要マイルとの比較もできます。',
    // 電卓
    icon:
      'M12 4h24a4 4 0 0 1 4 4v32a4 4 0 0 1-4 4H12a4 4 0 0 1-4-4V8a4 4 0 0 1 4-4zm2 6v8h20v-8H14zm0 12v4h4v-4h-4zm8 0v4h4v-4h-4zm8 0v4h4v-4h-4zm-16 8v4h4v-4h-4zm8 0v4h4v-4h-4zm8 0v4h4v-4h-4z',
    related: ['miles-basics', 'ana-jal-mileage-differences', 'ana-domestic-fare-types'],
  },
];

export function renderToolIcon(tool: ToolMeta, size = 24, className?: string): string {
  const cls = className ? ` class="${className}"` : '';
  return `<svg${cls} width="${size}" height="${size}" viewBox="0 0 48 48" aria-hidden="true" focusable="false"><path d="${tool.icon}" fill="currentColor"></path></svg>`;
}
