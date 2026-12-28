import { ShopIcon } from "./icons";

const AMAZON_AFFILIATE_TAG = "fukahorock-22";

export function amazonAffiliateUrl(asin: string): string {
  return `https://www.amazon.co.jp/dp/${asin}?tag=${AMAZON_AFFILIATE_TAG}`;
}

export function amazonCoverImageUrl(asin: string): string {
  return `https://images-na.ssl-images-amazon.com/images/P/${asin}.09.LZZZZZZZ.jpg`;
}

export function AmazonCard({ asin }: { asin: string }) {
  return (
    <a
      href={amazonAffiliateUrl(asin)}
      target="_blank"
      rel="noopener noreferrer sponsored"
      className="mt-2 mr-2 mb-2 inline-flex items-center gap-1.5 rounded-lg border border-cyan-900 bg-cyan-900 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-cyan-700"
    >
      <ShopIcon className="h-3.5 w-3.5 shrink-0" />
      Amazonで見る ›
    </a>
  );
}
