// 作品データ（content/books.csv・series.csv）の辞書。表示名は見た目の設定なのでシートではなくここに置く。
// 並び順＝表示順（lib/tags.ts の TAG_LABELS と同じ考え方）。

// ストアの表示名。ボタンの文言「〇〇で見る」に使う。キーはbooks.csvのストアの列名
// ただし web だけは「〇〇で見る」ではなく、この文言そのものをボタンに使う
export const STORE_LABELS: Record<string, string> = {
  amazon: "Amazon",
  web: "作品を見る",
};

// ステータス。1作品につき1つ
export const STATUS_LABELS: Record<string, string> = {
  serial: "連載中",
  complete: "完結",
  oneshot: "読み切り",
};

// バッジ。複数付けられる
export const BADGE_LABELS: Record<string, string> = {
  new: "NEW",
  exclusive: "専売",
  preorder: "予約受付中",
};

// クレジットの役割。キーはCSVの列名。増えたらここと両CSVの列に足す
export const CREDIT_LABELS: Record<string, string> = {
  idea: "原案",
  story: "原作",
  art: "作画",
  composition: "構成",
  character: "キャラデザ",
};

export function storeButtonText(store: string): string {
  if (store === "web") return STORE_LABELS.web;
  return `${STORE_LABELS[store] ?? store}で見る`;
}

// バッジの見た目（Tailwindのクラス名は文字列のまま書く）。NEW・予約受付中だけ差し色（サンゴ）
export const BADGE_BASE = "rounded px-1.5 py-0.5 text-[11px] font-medium";
export const STATUS_CLASSES: Record<string, string> = {
  complete: "bg-cyan-900 text-white",
  serial: "bg-cyan-700 text-white",
  oneshot: "border border-cyan-800 text-cyan-900",
};
export const BADGE_CLASSES: Record<string, string> = {
  new: "bg-rose-400 text-white",
  preorder: "border border-rose-400 text-rose-500",
  exclusive: "border border-cyan-900 text-cyan-900",
};
