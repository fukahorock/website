import { getAllEntries } from "@/lib/entries";
import { withBasePath } from "@/lib/basePath";
import { SITE_URL } from "@/lib/ogp";
import { SITE_DESCRIPTION } from "@/lib/siteInfo";
import { tagLabel } from "@/lib/tags";

export const dynamic = "force-static";

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// MDXの本文から、RSSリーダー用の短い抜粋（プレーンテキスト）を作る
function excerpt(content: string, max = 120): string {
  const text = content
    .replace(/^(import|export) .*$/gm, "")
    .replace(/<[^>]+>/g, "")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[#>*_`|-]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return text.length > max ? `${text.slice(0, max)}…` : text;
}

// はてなブログ時代の購読者向けのRSS 2.0。日付は日本時間として扱う
export function GET() {
  const url = (p: string) => `${SITE_URL}${withBasePath(p)}`;
  const entries = getAllEntries().slice(0, 20);
  const toRfc822 = (d: string) =>
    new Date(`${d.length > 10 ? d : `${d}T00:00:00`}+09:00`).toUTCString();

  const items = entries.map((e) => {
    const link = url(`/entry/${e.year}/${e.month}/${e.day}/${e.slug}/`);
    return [
      "<item>",
      `<title>${esc(e.title)}</title>`,
      `<link>${link}</link>`,
      `<guid isPermaLink="true">${link}</guid>`,
      `<pubDate>${toRfc822(e.date)}</pubDate>`,
      ...e.tags.map((t) => `<category>${esc(tagLabel(t))}</category>`),
      `<description>${esc(excerpt(e.content))}</description>`,
      "</item>",
    ].join("\n");
  });

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>rock54.net</title>
<link>${url("/")}</link>
<description>${esc(SITE_DESCRIPTION)}</description>
<language>ja</language>
<atom:link href="${url("/feed.xml")}" rel="self" type="application/rss+xml" />
${items.join("\n")}
</channel>
</rss>
`;
  return new Response(xml, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
}
