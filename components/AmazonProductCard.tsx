import { AmazonCard, amazonCoverImageUrl } from "./AmazonCard";

// Amazon商品URLから ASIN（/dp/ または /gp/product/ の直後の10桁）だけ取り出す。
// 商品名はURLからは取らない（スラッグは途中で切れたり、ないことがあるため）。
// ページ自体は取得しないため、ビルドが外部サイトの状態に左右されない。
export function extractAsinFromUrl(url: string): string | undefined {
  try {
    return new URL(url).pathname.match(/\/(?:dp|gp\/product)\/([A-Z0-9]{10})/)?.[1];
  } catch {
    return undefined;
  }
}

// 記事内用の単発の商品カード（画像、タイトル、補足、「Amazonで見る」ボタン）。
// `asin` か `url`（Amazon商品URLをそのまま貼る）のどちらかと、`title` が必須。
// MDXでは型検査が効かないため、不足はビルド時に例外で止める。
// 画像・タイトルなしのボタンだけで良い場合（/works）は AmazonCard を使う。
export function AmazonProductCard({
  asin,
  url,
  title,
  note,
  image,
}: {
  asin?: string;
  url?: string;
  title: string;
  note?: string;
  image?: string;
}) {
  const label = title || url || asin || "(指定なし)";
  if (!title) {
    throw new Error(`AmazonProductCard: titleがありません（${label}）`);
  }
  if (asin && url) {
    throw new Error(`AmazonProductCard: asinとurlはどちらか一方だけ指定してください（${title}）`);
  }
  const resolvedAsin = asin ?? (url ? extractAsinFromUrl(url) : undefined);
  if (!resolvedAsin) {
    throw new Error(
      url
        ? `AmazonProductCard: urlからASINを取り出せません（${title}: ${url}）`
        : `AmazonProductCard: asinもurlもありません（${title}）`,
    );
  }

  return (
    <div className="my-6 flex max-w-sm gap-4 rounded-xl border border-slate-200 p-4">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={image ?? amazonCoverImageUrl(resolvedAsin)}
        alt={title}
        className="h-40 w-auto shrink-0 self-start rounded shadow-sm"
      />
      <div className="min-w-0 flex-1 self-center">
        <p className="text-sm font-semibold text-cyan-950">{title}</p>
        {note && <p className="mt-1 text-xs text-slate-600">{note}</p>}
        <div className="mt-2">
          <AmazonCard asin={resolvedAsin} />
        </div>
      </div>
    </div>
  );
}
