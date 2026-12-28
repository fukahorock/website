import { amazonAffiliateUrl } from "./AmazonCard";
import { ActionButton } from "./ActionButton";
import { ShopIcon } from "./icons";
import { BookCard, bookCoverSrc } from "./BookCard";
import { getSeries, formatCredits, type Book } from "@/lib/books";
import { BADGE_LABELS, BADGE_BASE, BADGE_CLASSES, STATUS_CLASSES, STATUS_LABELS, storeButtonText } from "@/lib/workLabels";

// 表紙を押したときの行き先：先頭のストア（仕様書10節で未決定。まず先頭のストアへ飛ぶ形で試す）
export function firstStoreUrl(book: Book): string | undefined {
  const s = book.stores[0];
  if (!s) return undefined;
  return "asin" in s ? amazonAffiliateUrl(s.asin) : s.url;
}

function Cover({ book, className }: { book: Book; className: string }) {
  const src = bookCoverSrc(book);
  if (!src) return null;
  const href = firstStoreUrl(book);
  const img = (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={book.title}
      className={`aspect-[3/4] w-full rounded object-cover shadow-sm ${className}`}
    />
  );
  return href ? (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {img}
    </a>
  ) : (
    img
  );
}

// 大きく出す巻の指定。none＝全部同じ大きさ、latest＝最新巻だけ、first＝1巻だけ、both＝1巻と最新巻。
// 指定しない（auto）ときは、完結したシリーズは1巻、それ以外（連載中など）は最新巻を大きく出す
export type Featured = "none" | "latest" | "first" | "both";

// シリーズ全体のカード。作品名・ステータス・クレジットと、表紙を巻数順に並べる。
// featured で指定した巻だけ大きく出し、ほかの巻は小さく並べる
export function SeriesCard({
  series,
  featured: featuredProp,
}: {
  series: string;
  featured?: Featured;
}) {
  const s = getSeries(series);
  const featured: Featured =
    featuredProp ?? s.featured ?? (s.status === "complete" ? "first" : "latest");
  const credits = formatCredits(s.credits);
  const publisherLine = [s.label, s.publisher].filter(Boolean).join(" / ");

  const first = s.books[0];
  const latest = s.books[s.books.length - 1];
  const big: { book: Book; caption: string }[] = [];
  if ((featured === "first" || featured === "both") && first) {
    big.push({ book: first, caption: "1巻" });
  }
  if ((featured === "latest" || featured === "both") && latest) {
    // 1冊だけのシリーズで、1巻と最新巻が同じ本になるときは重ねて出さない
    if (!big.some((b) => b.book.id === latest.id)) {
      big.push({ book: latest, caption: s.books.length > 1 ? "最新巻" : "" });
    }
  }
  const bigIds = new Set(big.map((b) => b.book.id));
  const rest = s.books.filter((b) => !bigIds.has(b.id));

  const hasBig = big.length > 0;

  // 買える・読める場所のボタン：巻ごとのAmazon ＋ 作品ページなど（同じURLは1つにまとめる）
  const amazonLinks = s.books.flatMap((b) => {
    const a = b.stores.find((st) => st.type === "amazon" && "asin" in st);
    return a && "asin" in a ? [{ label: b.volume ? `${b.volume}巻` : b.title, href: amazonAffiliateUrl(a.asin) }] : [];
  });
  const otherLinks = new Map<string, string>();
  for (const b of s.books) {
    for (const st of b.stores) {
      if (st.type !== "amazon" && "url" in st && !otherLinks.has(st.url)) {
        otherLinks.set(st.url, st.type);
      }
    }
  }

  return (
    <div className="my-6 max-w-2xl rounded-xl border border-slate-200 p-4">
      {/* スマホ：作品名 → 大きい表紙 → ほかの巻 の縦並び。
          md以上で大きい表紙があるときは、左に大きい表紙、右に作品名とほかの巻（縦長になりすぎないように） */}
      <div className={hasBig ? "md:grid md:grid-cols-[auto_1fr] md:gap-x-5" : ""}>
        <div className={hasBig ? "md:col-start-2 md:row-start-1" : ""}>
          {(s.status || s.badges.length > 0) && (
            <div className="mb-1.5 flex flex-wrap gap-1.5">
              {s.status && (
                <span className={`${BADGE_BASE} ${STATUS_CLASSES[s.status]}`}>
                  {STATUS_LABELS[s.status]}
                </span>
              )}
              {s.badges.map((b) => (
                <span
                  key={b}
                  className={`${BADGE_BASE} ${BADGE_CLASSES[b]}`}
                >
                  {BADGE_LABELS[b]}
                </span>
              ))}
            </div>
          )}
          <p className="text-base font-semibold text-cyan-950">{s.title}</p>
          {publisherLine && (
            <p className="mt-1 text-xs text-slate-500">{publisherLine}</p>
          )}
          {credits.length > 0 && (
            <p className="mt-1 text-xs text-slate-600">
              {credits.map((c) => (
                <span key={c} className="mr-3 inline-block">
                  {c}
                </span>
              ))}
            </p>
          )}
          {s.note && <p className="mt-1 text-xs text-slate-600">{s.note}</p>}
        {s.period && <p className="mt-1 text-xs text-slate-600">{s.period}</p>}
        </div>

        {hasBig && (
          <div className="mt-3 flex flex-wrap gap-4 md:col-start-1 md:row-span-2 md:row-start-1 md:mt-0 md:flex-nowrap">
            {big.map(({ book, caption }) => (
              <div key={book.id} className="w-32 shrink-0 sm:w-36">
                <Cover book={book} className="shadow" />
                <p className="mt-1 text-center text-xs text-slate-600">
                  {caption} ({book.volume})
                  {book.badges.includes("new") && (
                    <span className="ml-1 font-medium text-rose-500">NEW</span>
                  )}
                </p>
              </div>
            ))}
          </div>
        )}

        {rest.length > 0 && (
          <div className={hasBig ? "md:col-start-2 md:row-start-2" : ""}>
            {hasBig && (
              <p className="mt-4 text-[11px] text-slate-500 md:mt-3">ほかの巻</p>
            )}
            <ul
              className={`grid gap-2 ${
                hasBig
                  ? "mt-1 grid-cols-6 sm:grid-cols-8 md:flex md:flex-wrap"
                  : "mt-3 grid-cols-4 gap-3 sm:grid-cols-6"
              }`}
            >
              {rest.map((book) => (
                <li key={book.id} className={hasBig ? "min-w-0 md:w-11" : "min-w-0"}>
                  <Cover book={book} className="" />
                  <p className="mt-1 text-center text-[11px] text-slate-500">
                    ({book.volume})
                  </p>
                  {book.badges.includes("new") && (
                    <p className="text-center text-[10px] font-medium text-rose-500">
                      NEW
                    </p>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {(amazonLinks.length > 0 || otherLinks.size > 0) && (
        <div className="mt-4 flex flex-wrap gap-x-2 gap-y-2 border-t border-slate-100 pt-3">
          {amazonLinks.map(({ label, href }) => (
            <a
              key={href}
              href={href}
              target="_blank"
              rel="noopener noreferrer sponsored"
              className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-900 bg-cyan-900 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-cyan-700"
            >
              <ShopIcon className="h-3.5 w-3.5 shrink-0" />
              {label}をAmazonで見る ›
            </a>
          ))}
          {[...otherLinks].map(([url, type]) => (
            <ActionButton key={url} type={type === "web" ? "viewer" : "store"} href={url}>
              {storeButtonText(type)}
            </ActionButton>
          ))}
        </div>
      )}
    </div>
  );
}

// そのシリーズで volume が一番大きい本のカード
export function LatestBook({ series }: { series: string }) {
  const books = getSeries(series).books;
  const latest = books[books.length - 1];
  if (!latest) throw new Error(`LatestBook: ${series} に本がありません`);
  return <BookCard id={latest.id} />;
}
