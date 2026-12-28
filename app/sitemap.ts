import type { MetadataRoute } from "next";
import { getAllEntries } from "@/lib/entries";
import { withBasePath } from "@/lib/basePath";
import { SITE_URL } from "@/lib/ogp";

export const dynamic = "force-static";

// 検索エンジン向けのサイトマップ。確認用ページ（/ogp-check, /dev）と転送ページ（/entry/top/ など）は含めない
export default function sitemap(): MetadataRoute.Sitemap {
  const url = (path: string) => `${SITE_URL}${withBasePath(path)}`;
  const entries = getAllEntries();
  const latest = entries[0]?.date.slice(0, 10);

  const fixed = ["/", "/entry/", "/works/", "/books/", "/profile/", "/contact/"].map(
    (path) => ({
      url: url(path),
      lastModified: path === "/entry/" || path === "/" ? latest : undefined,
    }),
  );

  const tags = [...new Set(entries.flatMap((e) => e.tags))].map((tag) => ({
    url: url(`/tags/${tag}/`),
  }));

  const posts = entries.map((e) => ({
    url: url(`/entry/${e.year}/${e.month}/${e.day}/${e.slug}/`),
    lastModified: e.date.slice(0, 10),
  }));

  return [...fixed, ...tags, ...posts];
}
