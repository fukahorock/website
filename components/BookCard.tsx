import { withBasePath } from "@/lib/basePath";
import { getBook, formatCredits, type Book } from "@/lib/books";
import { BADGE_LABELS, BADGE_BASE, BADGE_CLASSES, STATUS_CLASSES, STATUS_LABELS, storeButtonText } from "@/lib/workLabels";
import { AmazonCard, amazonCoverImageUrl } from "./AmazonCard";
import { ActionButton } from "./ActionButton";

// 画像の優先順：Amazon（image → ASINから作ったURL）→ cover（自前）
// ただし cover_first が own の本は、cover（自前）を先に使う
export function bookCoverSrc(book: Book): string | undefined {
  if (book.coverFirst && book.cover) return withBasePath(book.cover);
  if (book.image) return book.image;
  const amazon = book.stores.find((s) => s.type === "amazon");
  if (amazon && "asin" in amazon) return amazonCoverImageUrl(amazon.asin);
  return book.cover ? withBasePath(book.cover) : undefined;
}

// compact＝一覧の中に並べる用（上下の余白と最大幅をなくす）
export function BookCardView({
  book,
  compact = false,
}: {
  book: Book;
  compact?: boolean;
}) {
  const src = bookCoverSrc(book);
  const credits = formatCredits(book.credits);
  const publisherLine = [book.label, book.publisher].filter(Boolean).join(" / ");

  return (
    <div
      className={`flex gap-4 rounded-xl border border-slate-200 bg-white p-4 ${
        compact ? "" : "my-6 max-w-md"
      }`}
    >
      {src && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={book.title}
          className="h-40 w-auto shrink-0 self-start rounded shadow-sm"
        />
      )}
      <div className="min-w-0 flex-1">
        {(book.status || book.badges.length > 0) && (
          <div className="mb-1.5 flex flex-wrap gap-1.5">
            {book.status && (
              <span className={`${BADGE_BASE} ${STATUS_CLASSES[book.status]}`}>
                {STATUS_LABELS[book.status]}
              </span>
            )}
            {book.badges.map((b) => (
              <span
                key={b}
                className={`${BADGE_BASE} ${BADGE_CLASSES[b]}`}
              >
                {BADGE_LABELS[b]}
              </span>
            ))}
          </div>
        )}
        <p className="text-sm font-semibold text-cyan-950">{book.title}</p>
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
        {book.note && <p className="mt-1 text-xs text-slate-600">{book.note}</p>}
        {book.period && <p className="mt-1 text-xs text-slate-600">{book.period}</p>}
        <div className="mt-2">
          {book.stores.map((s) =>
            s.type === "amazon" && "asin" in s ? (
              <AmazonCard key="amazon" asin={s.asin} />
            ) : (
              <ActionButton
                key={s.type}
                type={s.type === "web" ? "viewer" : "store"}
                href={"url" in s ? s.url : ""}
              >
                {storeButtonText(s.type)}
              </ActionButton>
            ),
          )}
        </div>
      </div>
    </div>
  );
}

// 作品データのidで呼ぶ。記事・/works から <BookCard id="moneywolf1" /> として使う
export function BookCard({ id }: { id: string }) {
  return <BookCardView book={getBook(id)} />;
}
