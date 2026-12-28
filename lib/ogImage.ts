// ビルド時に外部URLのOGPメタタグ（og:title / og:image）を取得する。
// 取得失敗時はundefinedを返し、ビルド自体は止めない。

async function fetchHtml(url: string): Promise<string | undefined> {
  try {
    const res = await fetch(url, {
      signal: AbortSignal.timeout(5000),
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; rock54-bot/1.0)",
      },
    });
    if (!res.ok) return undefined;
    return await res.text();
  } catch {
    return undefined;
  }
}

function decodeHtmlEntities(text: string): string {
  return text
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

function extractMetaContent(html: string, property: string): string | undefined {
  const patterns = [
    new RegExp(
      `<meta[^>]+property=["']${property}["'][^>]+content=["']([^"']+)["']`,
      "i",
    ),
    new RegExp(
      `<meta[^>]+content=["']([^"']+)["'][^>]+property=["']${property}["']`,
      "i",
    ),
  ];
  for (const pattern of patterns) {
    const match = html.match(pattern);
    if (match) return decodeHtmlEntities(match[1]);
  }
  return undefined;
}

export interface OgData {
  title?: string;
  image?: string;
}

export async function fetchOgData(url: string): Promise<OgData | undefined> {
  const html = await fetchHtml(url);
  if (!html) return undefined;

  const title =
    extractMetaContent(html, "og:title") ??
    html.match(/<title>([^<]+)<\/title>/i)?.[1];
  const image = extractMetaContent(html, "og:image");

  return { title, image };
}
