// 色の確認用ページ（開発時だけ見える。page.dev.tsx なので本番ビルドには含まれない）。
// 日記・作品カード・ボタンなど、サイトで使うパーツを、色の候補ごとに並べて見比べる。
// ここのパーツは見た目だけの見本。決まった色は globals.css にまとめて、実際のコンポーネントへ反映する。

type Palette = {
  name: string;
  note: string;
  swatches: { label: string; cls: string }[];
  ink: string; // 見出し・タイトル
  soft: string; // 本文
  muted: string; // 補足・日付
  faint: string; // 年の大きな数字
  line: string; // 区切り線
  chipOn: string;
  chipOff: string;
  tagChip: string;
  badgeDone: string;
  badgeSerial: string;
  badgeOne: string;
  badgeNew: string;
  badgePre: string;
  btnPrimary: string;
  btnOutline: string;
  panel: string;
  link: string;
};

const BADGE = "rounded px-2 py-0.5 text-xs font-bold";
const CHIP = "rounded-full border px-3 py-1.5 text-xs font-medium";

const PALETTES: Palette[] = [
  {
    name: "A　現状",
    note: "ティール＋無彩色のグレー。選択中はほぼ黒",
    swatches: [
      { label: "cyan-900", cls: "bg-cyan-900" },
      { label: "cyan-50", cls: "bg-cyan-50" },
      { label: "neutral-800", cls: "bg-neutral-800" },
      { label: "neutral-500", cls: "bg-neutral-500" },
      { label: "neutral-200", cls: "bg-neutral-200" },
    ],
    ink: "text-neutral-800",
    soft: "text-neutral-600",
    muted: "text-neutral-400",
    faint: "text-neutral-300",
    line: "border-neutral-200",
    chipOn: "border-neutral-800 bg-neutral-800 text-white",
    chipOff: "border-neutral-300 text-neutral-700",
    tagChip: "bg-neutral-100 text-neutral-500",
    badgeDone: "bg-cyan-900 text-white",
    badgeSerial: "bg-cyan-900 text-white",
    badgeOne: "bg-cyan-900 text-white",
    badgeNew: "border border-cyan-900 text-cyan-900",
    badgePre: "border border-cyan-900 text-cyan-900",
    btnPrimary: "bg-cyan-900 text-white",
    btnOutline: "border border-cyan-900 text-cyan-900",
    panel: "bg-cyan-50/60",
    link: "text-cyan-900",
  },
  {
    name: "B　紺（cyan-950）＋サンゴの差し色",
    note: "黒を深い青緑の紺に。グレーは青みのslate。NEW・予約だけ暖色",
    swatches: [
      { label: "cyan-950", cls: "bg-cyan-950" },
      { label: "cyan-900", cls: "bg-cyan-900" },
      { label: "cyan-700", cls: "bg-cyan-700" },
      { label: "cyan-50", cls: "bg-cyan-50" },
      { label: "slate-500", cls: "bg-slate-500" },
      { label: "slate-200", cls: "bg-slate-200" },
      { label: "rose-400", cls: "bg-rose-400" },
    ],
    ink: "text-cyan-950",
    soft: "text-slate-600",
    muted: "text-slate-400",
    faint: "text-slate-300",
    line: "border-slate-200",
    chipOn: "border-cyan-950 bg-cyan-950 text-white",
    chipOff: "border-slate-300 text-slate-700",
    tagChip: "bg-slate-100 text-slate-500",
    badgeDone: "bg-cyan-900 text-white",
    badgeSerial: "bg-cyan-700 text-white",
    badgeOne: "border border-cyan-800 text-cyan-900",
    badgeNew: "bg-rose-400 text-white",
    badgePre: "border border-rose-400 text-rose-500",
    btnPrimary: "bg-cyan-900 text-white",
    btnOutline: "border border-cyan-900 text-cyan-900",
    panel: "bg-cyan-50/60",
    link: "text-cyan-800",
  },
  {
    name: "C　紺（sky-950）・ティールだけ",
    note: "黒をより青寄りの紺に。差し色なし、ティールの濃淡だけで区別",
    swatches: [
      { label: "sky-950", cls: "bg-sky-950" },
      { label: "cyan-900", cls: "bg-cyan-900" },
      { label: "cyan-600", cls: "bg-cyan-600" },
      { label: "cyan-50", cls: "bg-cyan-50" },
      { label: "slate-500", cls: "bg-slate-500" },
      { label: "slate-200", cls: "bg-slate-200" },
    ],
    ink: "text-sky-950",
    soft: "text-slate-600",
    muted: "text-slate-400",
    faint: "text-slate-300",
    line: "border-slate-200",
    chipOn: "border-sky-950 bg-sky-950 text-white",
    chipOff: "border-slate-300 text-slate-700",
    tagChip: "bg-slate-100 text-slate-500",
    badgeDone: "bg-cyan-900 text-white",
    badgeSerial: "bg-cyan-700 text-white",
    badgeOne: "border border-cyan-800 text-cyan-900",
    badgeNew: "bg-cyan-600 text-white",
    badgePre: "border border-cyan-600 text-cyan-700",
    btnPrimary: "bg-cyan-900 text-white",
    btnOutline: "border border-cyan-900 text-cyan-900",
    panel: "bg-cyan-50/60",
    link: "text-cyan-800",
  },
];

function Specimen({ p }: { p: Palette }) {
  return (
    <section className="rounded-xl border border-neutral-200 bg-white p-5">
      <h2 className="text-base font-bold">{p.name}</h2>
      <p className="mt-1 text-xs text-neutral-500">{p.note}</p>

      <div className="mt-3 flex flex-wrap gap-2">
        {p.swatches.map((s) => (
          <div key={s.label} className="text-center">
            <div className={`h-8 w-12 rounded ${s.cls}`} />
            <p className="mt-1 text-[10px] text-neutral-500">{s.label}</p>
          </div>
        ))}
      </div>

      <h3 className="mt-6 text-xs font-bold text-neutral-400">文字の濃さ</h3>
      <p className={`mt-2 text-lg font-bold ${p.ink}`}>見出し・タイトル（ink）</p>
      <p className={`mt-1 text-sm ${p.soft}`}>本文・説明文（soft）。ここに長めの文章が入ります。</p>
      <p className={`mt-1 text-xs ${p.muted}`}>補足・日付（muted） 2026.10.04</p>
      <p className={`mt-1 ${p.link} text-sm underline`}>リンクの文字（link）</p>

      <h3 className="mt-6 text-xs font-bold text-neutral-400">絞り込みボタン（日記）</h3>
      <div className="mt-2 flex flex-wrap gap-2">
        <span className={`${CHIP} ${p.chipOn}`}>すべて</span>
        <span className={`${CHIP} ${p.chipOff}`}>マネーウルフ</span>
        <span className={`${CHIP} ${p.chipOff}`}>旅行記</span>
        <span className={`${CHIP} ${p.chipOff}`}>雑記</span>
      </div>

      <h3 className="mt-6 text-xs font-bold text-neutral-400">日記の一覧</h3>
      <div className="mt-2 flex gap-6">
        <p className={`w-24 shrink-0 text-5xl font-bold ${p.faint}`}>2026</p>
        <ul className="flex-1">
          {[
            ["2026.10.04", "埋め込みテスト", ["雑記"]],
            ["2026.06.10", "作業用に良さそうなカフェを開拓中", ["観光", "雑記"]],
            ["2026.05.15", "創作の参考にした本を何冊か紹介", ["マネーウルフ"]],
          ].map(([d, t, tags]) => (
            <li key={t as string} className={`flex flex-wrap items-baseline gap-x-3 border-b py-2 ${p.line}`}>
              <span className={`text-xs ${p.muted}`}>{d as string}</span>
              <span className={`text-sm ${p.ink}`}>{t as string}</span>
              {(tags as string[]).map((tag) => (
                <span key={tag} className={`rounded-full px-2 py-0.5 text-[10px] ${p.tagChip}`}>
                  {tag}
                </span>
              ))}
            </li>
          ))}
        </ul>
      </div>

      <h3 className="mt-6 text-xs font-bold text-neutral-400">作品カードのバッジ</h3>
      <div className="mt-2 flex flex-wrap gap-2">
        <span className={`${BADGE} ${p.badgeDone}`}>完結</span>
        <span className={`${BADGE} ${p.badgeSerial}`}>連載中</span>
        <span className={`${BADGE} ${p.badgeOne}`}>読み切り</span>
        <span className={`${BADGE} ${p.badgeNew}`}>NEW</span>
        <span className={`${BADGE} ${p.badgePre}`}>予約受付中</span>
      </div>

      <h3 className="mt-6 text-xs font-bold text-neutral-400">ボタン</h3>
      <div className="mt-2 flex flex-wrap gap-2">
        <span className={`rounded-full px-4 py-2 text-sm font-medium ${p.btnPrimary}`}>Amazonで見る ›</span>
        <span className={`rounded-full px-4 py-2 text-sm font-medium ${p.btnOutline}`}>作品を見る</span>
      </div>

      <h3 className="mt-6 text-xs font-bold text-neutral-400">新刊の別枠（背景色）</h3>
      <div className={`mt-2 rounded-xl p-4 ${p.panel}`}>
        <p className={`text-sm font-bold ${p.ink}`}>新刊・予約受付中</p>
        <div className="mt-3 flex items-start gap-3 rounded-lg border border-neutral-200 bg-white p-3">
          <div className="h-16 w-11 shrink-0 rounded bg-neutral-200" />
          <div>
            <div className="flex gap-1">
              <span className={`${BADGE} ${p.badgeDone}`}>完結</span>
              <span className={`${BADGE} ${p.badgeNew}`}>NEW</span>
            </div>
            <p className={`mt-1 text-sm font-bold ${p.ink}`}>マネーウルフ (2)</p>
            <p className={`text-xs ${p.muted}`}>てんとう虫コミックス / 小学館</p>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function ColorsCheckPage() {
  return (
    <div className="mx-auto max-w-6xl px-3 py-8">
      <h1 className="text-xl font-bold">色の確認</h1>
      <p className="mt-1 text-xs text-neutral-500">
        開発時だけ見えるページ。色の候補ごとに、サイトで使うパーツを並べて見比べる。
      </p>
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        {PALETTES.map((p) => (
          <Specimen key={p.name} p={p} />
        ))}
      </div>
    </div>
  );
}
