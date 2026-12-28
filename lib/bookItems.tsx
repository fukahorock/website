// 作品データ（content/books.csv・series.csv）を、/works と /books で使う「一覧の部品」にまとめる。
// シリーズは SeriesCard 1枚、シリーズでない本（読み切りなど）は BookCardView 1枚。リスト表示用の文字も一緒に持つ。
import type { ReactNode } from "react";
import { loadBooks, loadSeries, formatCredits, type Book } from "./books";
import { STATUS_LABELS } from "./workLabels";
import { SeriesCard, firstStoreUrl } from "../components/SeriesCard";
import { BookCardView } from "../components/BookCard";

// 見出しは「連載作品」（連載中・完結をまとめる）と「読み切り」の2つ。完結は見出しにしない（巻数や期間、バッジで分かる）
const STATUS_ORDER = ["serial", "oneshot"];
const STATUS_HEADINGS: Record<string, string> = {
  serial: "連載作品",
  oneshot: "読み切り（雑誌、Webなど）",
};

// 一覧（/works）の行き先：web があれば web（試し読みできることがあるため）、なければ先頭のストア（Amazon など）
function listUrl(book: Book): string | undefined {
  const web = book.stores.find((s) => s.type === "web");
  return web && "url" in web ? web.url : firstStoreUrl(book);
}

export type Item = {
  key: string;
  status: string;
  date: string;
  node: ReactNode; // カード
  featured: boolean; // seriesの featured 列に値がある（/works でもカードで目立たせる）
  title: string; // リスト表示用
  href?: string;
  sub: string;
};

export type ItemGroup = { status: string; heading: string; items: Item[] };

function buildBookItems(): Item[] {
  const items: Item[] = [];
  for (const s of loadSeries()) {
    const date = s.books.map((b) => b.released ?? "").sort().pop() ?? "";
    items.push({
      key: `series:${s.slug}`,
      status: s.status ?? "",
      date,
      node: <SeriesCard key={s.slug} series={s.slug} />,
      featured: Boolean(s.featured),
      title: s.title,
      href: s.books.length > 0 ? listUrl(s.books[s.books.length - 1]) : undefined,
      sub: [s.note, s.period, s.books.length > 1 && `全${s.books.length}巻`, ...formatCredits(s.credits)]
        .filter(Boolean)
        .join("　"),
    });
  }
  for (const b of loadBooks().filter((b) => !b.series)) {
    items.push({
      key: `book:${b.id}`,
      status: b.status ?? "",
      date: b.released ?? "",
      node: <BookCardView key={b.id} book={b} compact />,
      featured: false,
      title: b.title,
      href: listUrl(b),
      sub: [b.note, b.period, ...formatCredits(b.credits)].filter(Boolean).join("　"),
    });
  }
  // 新しい順（発売月が空のものは末尾）
  return items.sort((a, b) => b.date.localeCompare(a.date));
}

// featured が付いたシリーズ（/works の上部にカードで出す）
export function getFeaturedItems(): Item[] {
  return buildBookItems().filter((i) => i.featured);
}

// 連載作品（連載中が先、そのあと完結）→読み切り→その他 のグループ。空のグループは出さない
// excludeFeatured: 上でカードにしたシリーズを、リストから外す
export function getItemGroups(options: { excludeFeatured?: boolean } = {}): ItemGroup[] {
  const all = buildBookItems().filter((i) => !(options.excludeFeatured && i.featured));
  const isSerial = (st: string) => st === "serial" || st === "complete";
  const items = [
    ...all.filter((i) => i.status === "serial"),
    ...all.filter((i) => i.status === "complete"),
    ...all.filter((i) => !isSerial(i.status)),
  ].map((i) => (isSerial(i.status) ? { ...i, status: "serial" } : i));
  const statuses = [
    ...STATUS_ORDER,
    ...[...new Set(items.map((i) => i.status))].filter((st) => !STATUS_ORDER.includes(st)),
  ];
  return statuses
    .map((st) => ({
      status: st,
      heading: STATUS_HEADINGS[st] ?? STATUS_LABELS[st] ?? "その他の作品",
      items: items.filter((i) => i.status === st),
    }))
    .filter((g) => g.items.length > 0);
}
