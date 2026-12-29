// 記事エディタ（/dev/editor）の書き込み処理。開発時（npm run dev）だけ使う。本番の書き出しには含まれない。
// 書き込み先は content/entries/・public/images/entries/・lib/tags.ts・.editor/ に限る。
import fs from "fs";
import os from "os";
import path from "path";
import { execFile } from "child_process";
import { promisify } from "util";
import matter from "gray-matter";

const run = promisify(execFile);
const ROOT = process.cwd();
const ENTRIES_DIR = path.join(ROOT, "content/entries");
const IMAGES_DIR = path.join(ROOT, "public/images/entries");
const TAGS_FILE = path.join(ROOT, "lib/tags.ts");
const DRAFT_FILE = path.join(ROOT, ".editor/draft.json");

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const SLUG_RE = /^[a-z0-9][a-z0-9-]{0,60}$/;
const TAG_RE = /^[a-z][a-z0-9]{0,30}$/;

export class EditorError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

function checkDateSlug(date: string, slug: string) {
  if (!DATE_RE.test(date) || Number.isNaN(Date.parse(date)))
    throw new EditorError("日付は YYYY-MM-DD の形で入れてください");
  if (!SLUG_RE.test(slug))
    throw new EditorError("スラッグは半角の英小文字・数字・ハイフンだけ（例: year-end-2026）");
}

function entryPath(date: string, slug: string): string {
  checkDateSlug(date, slug);
  const file = path.join(ENTRIES_DIR, `${date}-${slug}.mdx`);
  if (path.dirname(file) !== ENTRIES_DIR) throw new EditorError("不正なパスです");
  return file;
}

// 日本時間の今日（YYYY-MM-DD）
export function todayJst(): string {
  return new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10);
}

// ---- プレビュー用の下書き ----
export interface Draft {
  title: string;
  date: string;
  tags: string[];
  content: string;
}

export function saveDraft(d: Draft) {
  fs.mkdirSync(path.dirname(DRAFT_FILE), { recursive: true });
  fs.writeFileSync(
    DRAFT_FILE,
    JSON.stringify({
      title: String(d.title ?? ""),
      date: String(d.date ?? ""),
      tags: Array.isArray(d.tags) ? d.tags.map(String) : [],
      content: String(d.content ?? ""),
    }),
  );
}

export function readDraft(): Draft {
  try {
    return JSON.parse(fs.readFileSync(DRAFT_FILE, "utf8")) as Draft;
  } catch {
    return { title: "", date: "", tags: [], content: "" };
  }
}

// ---- 既存記事の読み込み・保存 ----
export interface LoadedEntry {
  date: string;
  slug: string;
  title: string;
  tags: string[];
  /** title・tags以外のfront matter（ogpImage・ogpFocusなど）。保存時にそのまま書き戻す */
  extra: Record<string, unknown>;
  content: string;
}

export function loadEntry(filename: string): LoadedEntry {
  const m = filename.match(/^(\d{4}-\d{2}-\d{2})-([a-z0-9][a-z0-9-]*)\.mdx$/);
  if (!m) throw new EditorError("ファイル名が不正です");
  const file = entryPath(m[1], m[2]);
  if (!fs.existsSync(file)) throw new EditorError("記事が見つかりません", 404);
  const { data, content } = matter(fs.readFileSync(file, "utf8"));
  const { title, tags, ...extra } = data;
  return {
    date: m[1],
    slug: m[2],
    title: String(title ?? ""),
    tags: Array.isArray(tags) ? tags.map(String) : [],
    extra,
    content: content.replace(/^\n+/, ""),
  };
}

export interface SaveInput extends LoadedEntry {
  mode: "new" | "edit";
}

export async function saveEntry(input: SaveInput): Promise<{ filename: string; ogp: string }> {
  const file = entryPath(input.date, input.slug);
  const exists = fs.existsSync(file);
  if (input.mode === "new" && exists)
    throw new EditorError("同じ日付・スラッグの記事がすでにあります", 409);
  if (input.mode === "edit" && !exists) throw new EditorError("編集元の記事が見つかりません", 404);
  if (!input.title.trim()) throw new EditorError("タイトルを入れてください");

  const lines = [
    "---",
    `title: ${JSON.stringify(input.title.trim())}`,
    `tags: [${input.tags.map((t) => JSON.stringify(t)).join(", ")}]`,
  ];
  for (const [k, v] of Object.entries(input.extra ?? {})) {
    if (!/^[A-Za-z][A-Za-z0-9]*$/.test(k) || v === undefined || v === null || v === "") continue;
    lines.push(`${k}: ${JSON.stringify(v)}`);
  }
  lines.push("---", "", input.content.replace(/\s+$/, ""), "");
  fs.writeFileSync(file, lines.join("\n"));

  // OGP画像を作り直す（macOSのsips＋python3。tools/ogp/make_ogp.py）
  let ogp = "";
  try {
    const { stdout } = await run("python3", ["tools/ogp/make_ogp.py"], {
      cwd: ROOT,
      timeout: 120_000,
    });
    ogp = stdout.trim().split("\n").slice(-3).join("\n");
  } catch (e) {
    ogp = `OGP画像の生成に失敗しました: ${(e as Error).message.split("\n")[0]}`;
  }
  return { filename: path.basename(file), ogp };
}

// ---- 画像：長辺1600pxに縮小して public/images/entries/ へ ----
const MAX_SIDE = 1600;
const EXT_BY_TYPE: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/heic": "heic",
  "image/heif": "heic",
  "image/webp": "webp",
};

async function pixels(file: string): Promise<{ w: number; h: number }> {
  const { stdout } = await run("sips", ["-g", "pixelWidth", "-g", "pixelHeight", file]);
  const w = Number(stdout.match(/pixelWidth:\s*(\d+)/)?.[1]);
  const h = Number(stdout.match(/pixelHeight:\s*(\d+)/)?.[1]);
  if (!w || !h) throw new EditorError("画像のサイズを読めませんでした");
  return { w, h };
}

export async function saveImage(
  file: File,
  date: string,
  slug: string,
): Promise<{ markdown: string; src: string; kb: number }> {
  checkDateSlug(date, slug);
  const ext = EXT_BY_TYPE[file.type];
  if (!ext) throw new EditorError(`この形式の画像は使えません（${file.type || "不明"}）。JPEG・PNG・HEICにしてください`);
  if (file.size > 40 * 1024 * 1024) throw new EditorError("画像が大きすぎます（40MBまで）");

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "rock54-img-"));
  try {
    const src = path.join(tmpDir, `in.${ext}`);
    fs.writeFileSync(src, Buffer.from(await file.arrayBuffer()));
    const { w, h } = await pixels(src);

    // 連番は、拡張子に関係なく次の空き番号にする
    fs.mkdirSync(IMAGES_DIR, { recursive: true });
    const prefix = `${date}-${slug}-`;
    const used = fs
      .readdirSync(IMAGES_DIR)
      .filter((f) => f.startsWith(prefix))
      .map((f) => Number(f.slice(prefix.length).split(".")[0]))
      .filter((n) => Number.isInteger(n));
    const n = (used.length ? Math.max(...used) : 0) + 1;

    // 小さい画像は拡大しない。PNGは、縮小後に軽ければPNGのまま（イラスト・スクショ向け）、重ければJPEGにする
    const resize = Math.max(w, h) > MAX_SIDE ? ["-Z", String(MAX_SIDE)] : [];
    let outExt = "jpg";
    let out = path.join(tmpDir, "out.jpg");
    if (ext === "png") {
      const pngOut = path.join(tmpDir, "out.png");
      await run("sips", [...resize, "-s", "format", "png", "--out", pngOut, src]);
      if (fs.statSync(pngOut).size <= 400 * 1024) {
        outExt = "png";
        out = pngOut;
      }
    }
    if (outExt === "jpg") {
      await run("sips", [...resize, "-s", "format", "jpeg", "-s", "formatOptions", "82", "--out", out, src]);
    }

    const name = `${prefix}${n}.${outExt}`;
    const dest = path.join(IMAGES_DIR, name);
    if (path.dirname(dest) !== IMAGES_DIR) throw new EditorError("不正なパスです");
    fs.copyFileSync(out, dest);
    const web = `/images/entries/${name}`;
    return { markdown: `![](${web})`, src: web, kb: Math.round(fs.statSync(dest).size / 1024) };
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

// ---- カテゴリ（タグ辞書 lib/tags.ts）への追加 ----
export function addTag(slug: string, label: string, kind: "work" | "general") {
  if (!TAG_RE.test(slug))
    throw new EditorError("slugは半角の英小文字・数字だけ（ハイフンなし）。例: sightseeing");
  const clean = label.trim();
  if (!clean || /[\r\n]/.test(clean)) throw new EditorError("表示名を1行で入れてください");
  const src = fs.readFileSync(TAGS_FILE, "utf8");
  if (new RegExp(`^\\s+${slug}:`, "m").test(src)) throw new EditorError("そのslugはすでにあります", 409);

  const line = `  ${slug}: ${JSON.stringify(clean)},\n`;
  let next: string;
  if (kind === "work") {
    const marker = src.indexOf("  // 一般タグ");
    if (marker === -1) throw new EditorError("lib/tags.ts の形が想定と違います");
    next = src.slice(0, marker) + line + src.slice(marker);
  } else {
    const start = src.indexOf("TAG_LABELS");
    const end = src.indexOf("\n};", start);
    if (start === -1 || end === -1) throw new EditorError("lib/tags.ts の形が想定と違います");
    next = src.slice(0, end + 1) + line + src.slice(end + 1);
  }
  fs.writeFileSync(TAGS_FILE, next);
}
