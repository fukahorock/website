import fs from "fs";
import path from "path";
import { withBasePath } from "@/lib/basePath";

// 記事ごとのOGP画像。生成は `npm run ogp`（tools/ogp/make_ogp.py）。
// 記録は content/ogp.json、画像は public/images/ogp/<記事ファイル名>.jpg
export type OgpKind = "front" | "body" | "book" | "default";

export interface OgpInfo {
  kind: OgpKind;
  from?: string; // 元画像
  src: string; // 公開パス（basePathなし）
  exists: boolean;
}

export const DEFAULT_OGP = "/images/common/ogp-default.jpg";

export const OGP_KIND_LABELS: Record<OgpKind, string> = {
  front: "手動指定（ogpImage）",
  body: "本文の最初の画像",
  book: "本のカバー",
  default: "共通画像",
};

// サイトのURL（OGPの絶対URLに使う）。独自ドメインに切り替えるまでは GitHub Pages のURL
export const SITE_URL =
  process.env.SITE_URL ??
  (process.env.DEPLOY_TARGET === "production"
    ? "https://rock54.net"
    : "https://fukahorock.github.io");

let cache: Record<string, { kind: OgpKind; from?: string; missing?: string }> | undefined;

function records() {
  // 開発中は `npm run ogp` のあとに再起動しなくても反映されるよう、毎回読み直す
  if (!cache || process.env.NODE_ENV !== "production") {
    const file = path.join(process.cwd(), "content/ogp.json");
    cache = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : {};
  }
  return cache!;
}

// filename: 例 "2020-02-08-nomad-diary-0208.mdx"
export function getOgp(filename: string): OgpInfo {
  const key = filename.replace(/\.mdx$/, "");
  const rec = records()[key];
  const generated = `/images/ogp/${key}.jpg`;
  if (
    rec &&
    rec.kind !== "default" &&
    fs.existsSync(path.join(process.cwd(), "public", generated))
  ) {
    return { kind: rec.kind, from: rec.from, src: generated, exists: true };
  }
  return { kind: "default", src: DEFAULT_OGP, exists: false };
}

// <meta>用の絶対URL
export function ogpAbsoluteUrl(src: string): string {
  return `${SITE_URL}${withBasePath(src)}`;
}
