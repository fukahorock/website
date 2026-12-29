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

// YouTubeは、GitHub Actionsのようなサーバーからの通常のページ取得を弾くことがあるため、別の方法で取る。
// 画像は動画IDから決まった形のURL、タイトルは公式のoEmbed（取得用API）から。
function youtubeId(url: string): string | undefined {
  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^www\.|^m\./, "");
    if (host === "youtu.be") return u.pathname.split("/")[1] || undefined;
    if (host === "youtube.com") {
      if (u.pathname === "/watch") return u.searchParams.get("v") ?? undefined;
      const m = u.pathname.match(/^\/(?:shorts|embed|live)\/([^/?]+)/);
      return m?.[1];
    }
  } catch {
    /* URLとして読めないときは対象外 */
  }
  return undefined;
}

async function fetchYoutubeOg(url: string, id: string): Promise<OgData> {
  let title: string | undefined;
  try {
    const res = await fetch(
      `https://www.youtube.com/oembed?url=${encodeURIComponent(url)}&format=json`,
      { signal: AbortSignal.timeout(5000) },
    );
    if (res.ok) title = ((await res.json()) as { title?: string }).title;
  } catch {
    /* タイトルが取れなくても、画像は出す */
  }
  // 高画質版は無い動画もあるため、あるかを確かめて、なければ中画質（16:9）にする
  let image = `https://i.ytimg.com/vi/${id}/mqdefault.jpg`;
  try {
    const head = await fetch(`https://i.ytimg.com/vi/${id}/maxresdefault.jpg`, {
      method: "HEAD",
      signal: AbortSignal.timeout(5000),
    });
    if (head.ok) image = `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`;
  } catch {
    /* 中画質のまま */
  }
  return { title: title ?? "YouTubeの動画", image };
}

export async function fetchOgData(url: string): Promise<OgData | undefined> {
  const ytId = youtubeId(url);
  if (ytId) return fetchYoutubeOg(url, ytId);
  const html = await fetchHtml(url);
  if (!html) return undefined;

  const title =
    extractMetaContent(html, "og:title") ??
    html.match(/<title>([^<]+)<\/title>/i)?.[1];
  const image = extractMetaContent(html, "og:image");

  return { title, image };
}
