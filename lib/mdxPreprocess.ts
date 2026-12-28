// 記事MDXに貼られた生の <iframe ...></iframe>（Googleマップ・YouTubeの埋め込みコード）を
// <IframeEmbed /> に書き換える。MDXは小文字タグをcomponentsに通さず、style="..."（文字列）で
// ビルドが落ちるため、MDXに渡す前の文字列段階で変換する。
// 拾うのは src / title / width / height のみ。その他の属性（style等）は捨てる。

function attr(attrs: string, name: string): string | undefined {
  const m = attrs.match(new RegExp(`\\b${name}\\s*=\\s*"([^"]*)"`, "i"));
  return m?.[1];
}

export function convertRawIframes(source: string): string {
  return source.replace(
    /<iframe\b([^>]*?)>\s*<\/iframe>/gi,
    (_, attrs: string) => {
      const src = attr(attrs, "src");
      if (!src) return _;
      const title = attr(attrs, "title") ?? "埋め込みコンテンツ";
      const w = Number(attr(attrs, "width"));
      const h = Number(attr(attrs, "height"));
      const ratio = w > 0 && h > 0 ? ` ratio="${w}/${h}"` : "";
      return `<IframeEmbed src="${src}" title="${title}"${ratio} />`;
    },
  );
}
