// 作品データ（content/books.csv・series.csv）の読み込み・引き継ぎ・チェック。
// 仕様は docs/作品管理仕様書。チェックに引っかかったら、該当行のidと理由をまとめて例外で出す（ビルドを止める）。
// next.config.ts からも読まれるため、`@/` のエイリアスは使わず相対importにする。
import fs from "fs";
import path from "path";
import {
  BADGE_LABELS,
  CREDIT_LABELS,
  STATUS_LABELS,
  STORE_LABELS,
} from "./workLabels";

const CONTENT_DIR = path.join(process.cwd(), "content");
const PUBLIC_DIR = path.join(process.cwd(), "public");

export type Store =
  | { type: "amazon"; asin: string }
  | { type: string; url: string };

// 同じ役割の組み合わせを持つ人をまとめた単位（例：roles=["story","composition"], names=["A"]）
export interface CreditGroup {
  roles: string[];
  names: string[];
}

export interface Book {
  id: string;
  series?: string;
  volume?: number;
  title: string;
  note?: string;
  period?: string;
  status?: string;
  released?: string;
  badges: string[];
  cover?: string;
  coverFirst?: boolean; // true＝Amazonの画像より自前のcoverを優先する（cover_first列に own）
  image?: string;
  label?: string;
  publisher?: string;
  credits: CreditGroup[];
  stores: Store[];
}

// シリーズ（1作品）。booksはvolumeの小さい順（1巻から最終巻）
export interface Series {
  slug: string;
  title: string;
  note?: string;
  period?: string;
  status?: string;
  featured?: FeaturedValue;
  badges: string[];
  label?: string;
  publisher?: string;
  credits: CreditGroup[];
  books: Book[];
}

const CREDIT_ROLES = Object.keys(CREDIT_LABELS);

export const FEATURED_VALUES = ["none", "latest", "first", "both"] as const;
export type FeaturedValue = (typeof FEATURED_VALUES)[number];

const SERIES_COLUMNS = [
  "featured",
  "slug",
  "title",
  "note",
  "period",
  "status",
  "badges",
  "label",
  "publisher",
  ...CREDIT_ROLES,
];
const BOOK_COLUMNS = [
  "id",
  "series",
  "volume",
  "title",
  "note",
  "period",
  "status",
  "released",
  "badges",
  "cover",
  "cover_first",
  "image",
  "amazon_title",
  "label",
  "publisher",
  ...CREDIT_ROLES,
  ...Object.keys(STORE_LABELS),
];

type Row = Record<string, string>;

// RFC4180相当の最小のCSVパーサ（引用符・カンマ・改行入りの項目、BOM、CRLFに対応）
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;
  const src = text.replace(/^﻿/, "");
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (inQuotes) {
      if (c === '"' && src[i + 1] === '"') {
        field += '"';
        i++;
      } else if (c === '"') {
        inQuotes = false;
      } else {
        field += c;
      }
    } else if (c === '"') {
      inQuotes = true;
    } else if (c === ",") {
      row.push(field);
      field = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && src[i + 1] === "\n") i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else {
      field += c;
    }
  }
  if (field !== "" || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows.filter((r) => r.some((v) => v.trim() !== ""));
}

function readCsv(
  filename: string,
  allowed: string[],
  errors: string[],
): { header: string[]; rows: Row[] } {
  const file = path.join(CONTENT_DIR, filename);
  if (!fs.existsSync(file)) return { header: [], rows: [] };
  const [header = [], ...body] = parseCsv(fs.readFileSync(file, "utf8"));
  const cols = header.map((h) => h.trim());
  for (const col of cols) {
    // 表計算ソフトが右側に付ける空の列名は無視する（中身が入っているときは下で検出する）
    if (col === "") continue;
    if (!allowed.includes(col)) {
      errors.push(`[${filename}] 未知の列です: ${col}`);
    }
  }
  body.forEach((cells, r) => {
    cols.forEach((col, i) => {
      if (col === "" && (cells[i] ?? "").trim() !== "") {
        errors.push(`[${filename}] ${r + 2}行目に、列名のない列（${i + 1}列目）へ入力があります`);
      }
    });
  });
  const rows = body.map((cells) => {
    const row: Row = {};
    cols.forEach((col, i) => {
      row[col] = (cells[i] ?? "").trim();
    });
    return row;
  });
  return { header: cols, rows };
}

function splitList(value: string | undefined): string[] {
  return (value ?? "")
    .split(",")
    .map((v) => v.trim())
    .filter(Boolean);
}

// 表記ゆれの検知用。全角・半角、空白、英字の大文字小文字を無視して比べる
function normalizeName(name: string): string {
  return name.normalize("NFKC").replace(/\s+/g, "").toLowerCase();
}

function parseBadges(
  value: string,
  where: string,
  errors: string[],
): string[] {
  const badges = splitList(value);
  const seen = new Set<string>();
  for (const b of badges) {
    if (!(b in BADGE_LABELS)) errors.push(`${where} 未登録のバッジです: ${b}`);
    if (seen.has(b)) errors.push(`${where} 同じバッジが重複しています: ${b}`);
    seen.add(b);
  }
  const order = Object.keys(BADGE_LABELS);
  return badges.sort((a, b) => order.indexOf(a) - order.indexOf(b));
}

// 現在の年月（日本時間）。ビルドをUTCのサーバーで回しても、月の切り替わりが日本時間の月初になるようにする
function currentMonthJst(): { year: number; month: number } {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Tokyo",
    year: "numeric",
    month: "numeric",
  }).formatToParts(new Date());
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  return { year: get("year"), month: get("month") };
}

// releasedから自動で付くバッジ。NEW＝発売月を含めて6か月以内、予約受付中＝発売月が来月以降。
// 静的サイトなので切り替わるのはビルド時のみ（定期ビルドで月初に更新する。.github/workflows/deploy.yml）
const NEW_MONTHS = 6;
function autoBadges(released: string | undefined): string[] {
  if (!released) return [];
  const [y, m] = released.split("-").map(Number);
  const now = currentMonthJst();
  const diff = (now.year - y) * 12 + (now.month - m);
  if (diff < 0) return ["preorder"];
  if (diff < NEW_MONTHS) return ["new"];
  return [];
}

function buildCredits(book: Row, series: Row | undefined): CreditGroup[] {
  // 役割ごとの人名（本の行が空ならシリーズの値）
  const byRole = CREDIT_ROLES.map((role) => ({
    role,
    names: splitList(book[role] || series?.[role]),
  }));
  // 人ごとに役割をまとめる（名前は正規化して同一人物を判定）
  const people = new Map<string, { name: string; roles: string[] }>();
  for (const { role, names } of byRole) {
    for (const name of names) {
      const key = normalizeName(name);
      const p = people.get(key) ?? { name, roles: [] };
      p.roles.push(role);
      people.set(key, p);
    }
  }
  // 同じ役割の組み合わせの人を1グループにまとめる（例：原作：A、B）
  const groups = new Map<string, CreditGroup>();
  for (const p of people.values()) {
    const key = p.roles.join(",");
    const g = groups.get(key) ?? { roles: p.roles, names: [] };
    g.names.push(p.name);
    groups.set(key, g);
  }
  return [...groups.values()].sort(
    (a, b) =>
      CREDIT_ROLES.indexOf(a.roles[0]) - CREDIT_ROLES.indexOf(b.roles[0]),
  );
}

function loadAll(): { books: Book[]; series: Series[] } {
  const errors: string[] = [];
  const seriesData = readCsv("series.csv", SERIES_COLUMNS, errors);
  const booksData = readCsv("books.csv", BOOK_COLUMNS, errors);

  // --- series.csv ---
  const seriesMap = new Map<string, Row>();
  for (const s of seriesData.rows) {
    const where = `[series.csv:${s.slug || "?"}]`;
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(s.slug)) errors.push(`${where} slugは小文字の英数字とハイフンにしてください`);
    if (seriesMap.has(s.slug)) errors.push(`${where} slugが重複しています`);
    if (!s.title) errors.push(`${where} titleがありません`);
    if (s.status && !(s.status in STATUS_LABELS)) errors.push(`${where} 未登録のstatusです: ${s.status}`);
    if (s.featured && !(FEATURED_VALUES as readonly string[]).includes(s.featured)) {
      errors.push(`${where} featuredは ${FEATURED_VALUES.join("・")} のどれかにしてください: ${s.featured}`);
    }
    parseBadges(s.badges, where, errors);
    seriesMap.set(s.slug, s);
  }

  // --- books.csv ---
  const ids = new Set<string>();
  const volumes = new Set<string>();
  const books: Book[] = [];
  const storeKeys = Object.keys(STORE_LABELS);

  for (const row of booksData.rows) {
    const where = `[books.csv:${row.id || "?"}]`;
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(row.id)) errors.push(`${where} idは小文字の英数字とハイフンにしてください`);
    if (ids.has(row.id)) errors.push(`${where} idが重複しています`);
    ids.add(row.id);

    const series = row.series ? seriesMap.get(row.series) : undefined;
    if (row.series && !series) errors.push(`${where} series.csvにないseriesです: ${row.series}`);
    if (row.series && !row.volume) errors.push(`${where} seriesがあるのにvolumeがありません`);
    if (row.volume && !/^[1-9]\d*$/.test(row.volume)) errors.push(`${where} volumeは1以上の整数にしてください: ${row.volume}`);
    if (row.series && row.volume) {
      const key = `${row.series}:${row.volume}`;
      if (volumes.has(key)) errors.push(`${where} 同じシリーズでvolumeが重複しています: ${row.volume}`);
      volumes.add(key);
    }

    const title = row.title || (series && row.volume ? `${series.title} (${row.volume})` : "");
    if (!title) errors.push(`${where} titleを作れません（titleかseriesが必要です）`);

    if (row.amazon && !/^[A-Z0-9]{10}$/.test(row.amazon)) errors.push(`${where} amazonは10桁のASINにしてください: ${row.amazon}`);
    if (row.released && !/^\d{4}-(0[1-9]|1[0-2])$/.test(row.released)) errors.push(`${where} releasedはYYYY-MM形式にしてください: ${row.released}`);

    const status = row.status || series?.status || undefined;
    if (row.status && !(row.status in STATUS_LABELS)) errors.push(`${where} 未登録のstatusです: ${row.status}`);

    // 手で書いたバッジ（単話売りの新しい話など）に、releasedから自動で付くバッジを足す
    const order = Object.keys(BADGE_LABELS);
    const badges = [
      ...new Set([...parseBadges(row.badges, where, errors), ...autoBadges(row.released)]),
    ].sort((a, b) => order.indexOf(a) - order.indexOf(b));

    const stores: Store[] = [];
    for (const key of storeKeys) {
      const value = row[key];
      if (!value) continue;
      if (key === "amazon") {
        stores.push({ type: "amazon", asin: value });
      } else {
        if (!/^https?:\/\//.test(value)) errors.push(`${where} ${key}はURLにしてください: ${value}`);
        stores.push({ type: key, url: value });
      }
    }
    if (stores.length === 0) {
      errors.push(`${where} 買える場所・見られる場所が1つもありません（amazon・web等）`);
    }
    if (!row.amazon && !row.cover) errors.push(`${where} amazonが空なのでcoverが必要です`);
    if (!row.cover && !row.image && !row.amazon) errors.push(`${where} 画像を出せません（cover・image・amazonのどれかが必要です）`);
    if (row.cover_first && row.cover_first !== "own") {
      errors.push(`${where} cover_firstは own か空にしてください: ${row.cover_first}`);
    }
    if (row.cover_first === "own" && !row.cover) errors.push(`${where} cover_firstがownなのでcoverが必要です`);
    if (row.cover && !fs.existsSync(path.join(PUBLIC_DIR, row.cover.replace(/^\//, "")))) {
      errors.push(`${where} coverの画像ファイルがありません: ${row.cover}`);
    }

    books.push({
      id: row.id,
      series: row.series || undefined,
      volume: row.volume ? Number(row.volume) : undefined,
      title,
      note: row.note || series?.note || undefined,
      period: row.period || series?.period || undefined,
      status,
      released: row.released || undefined,
      badges,
      cover: row.cover || undefined,
      coverFirst: row.cover_first === "own" || undefined,
      image: row.image || undefined,
      label: row.label || series?.label || undefined,
      publisher: row.publisher || series?.publisher || undefined,
      credits: buildCredits(row, series),
      stores,
    });
  }

  // --- クレジットの名前の表記ゆれ（series.csv・books.csv全体で検知） ---
  const spellings = new Map<string, Set<string>>();
  for (const r of [...seriesData.rows, ...booksData.rows]) {
    for (const role of CREDIT_ROLES) {
      for (const name of splitList(r[role])) {
        const key = normalizeName(name);
        spellings.set(key, (spellings.get(key) ?? new Set()).add(name));
      }
    }
  }
  for (const names of spellings.values()) {
    if (names.size > 1) {
      errors.push(`[クレジット] 名前の表記ゆれがあります: ${[...names].map((n) => `「${n}」`).join(" と ")}`);
    }
  }

  if (errors.length > 0) {
    throw new Error(`作品データにエラーがあります（${errors.length}件）\n${errors.map((e) => `  - ${e}`).join("\n")}`);
  }

  // 並び順：releasedの新しい順。同じ月はvolumeの大きい順。releasedが空の本は末尾
  const sorted = books.sort((a, b) => {
    if (a.released && b.released && a.released !== b.released) return a.released < b.released ? 1 : -1;
    if (a.released && !b.released) return -1;
    if (!a.released && b.released) return 1;
    return (b.volume ?? 0) - (a.volume ?? 0);
  });

  const series: Series[] = seriesData.rows.map((s) => ({
    slug: s.slug,
    title: s.title,
    note: s.note || undefined,
    period: s.period || undefined,
    status: s.status || undefined,
    featured: (s.featured || undefined) as FeaturedValue | undefined,
    badges: parseBadges(s.badges, "", []),
    label: s.label || undefined,
    publisher: s.publisher || undefined,
    credits: buildCredits(s, undefined),
    books: sorted
      .filter((b) => b.series === s.slug)
      .sort((a, b) => (a.volume ?? 0) - (b.volume ?? 0)),
  }));

  return { books: sorted, series };
}

export function loadBooks(): Book[] {
  return loadAll().books;
}

export function loadSeries(): Series[] {
  return loadAll().series;
}

export function getSeries(slug: string): Series {
  const series = loadAll().series.find((s) => s.slug === slug);
  if (!series) throw new Error(`作品データにないseriesです: ${slug}`);
  return series;
}

export function getBook(id: string): Book {
  const book = loadBooks().find((b) => b.id === id);
  if (!book) throw new Error(`作品データにないidです: ${id}`);
  return book;
}

// 例：「原作・構成：A　作画：B」
// 入力のある役割がすべて同じ1人だけ（＝自分1人で制作）のときは表示しない
export function formatCredits(credits: CreditGroup[]): string[] {
  const names = new Set(credits.flatMap((g) => g.names));
  if (names.size <= 1) return [];
  return credits.map(
    (g) => `${g.roles.map((r) => CREDIT_LABELS[r] ?? r).join("・")}：${g.names.join("、")}`,
  );
}
