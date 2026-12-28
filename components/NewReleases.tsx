import { loadBooks, type Book } from "@/lib/books";
import { BookCardView } from "./BookCard";

// 予約受付中・新刊（NEW）の本を、ページの一番上に出す別枠。
// バッジは released から自動で付く（lib/books.ts）。手で付けた new も対象になる。
// シリーズの本は、そのシリーズで一番新しい巻だけを出す（7巻と8巻が両方NEWでも8巻だけ）。
// 該当する本がなければ何も出さない。
export function NewReleases() {
  const books = loadBooks();
  const latestIds = new Set<string>();
  const bySeries = new Map<string, Book>();
  for (const b of books) {
    if (!b.series) continue;
    const cur = bySeries.get(b.series);
    if (!cur || (b.volume ?? 0) > (cur.volume ?? 0)) bySeries.set(b.series, b);
  }
  for (const b of bySeries.values()) latestIds.add(b.id);
  const shown = books.filter((b) => !b.series || latestIds.has(b.id));

  // 予約中は発売が近い順、新刊は新しい順
  const preorder = shown
    .filter((b) => b.badges.includes("preorder"))
    .sort((a, b) => (a.released ?? "").localeCompare(b.released ?? ""));
  const fresh = shown
    .filter((b) => b.badges.includes("new") && !b.badges.includes("preorder"))
    .sort((a, b) => (b.released ?? "").localeCompare(a.released ?? ""));

  if (preorder.length === 0 && fresh.length === 0) return null;

  return (
    <section className="my-6 rounded-2xl bg-cyan-50/60 p-4 sm:p-5">
      <h2 className="text-base font-bold text-cyan-900">新刊・予約受付中</h2>
      <Group title="予約受付中" books={preorder} />
      <Group title="新刊" books={fresh} />
    </section>
  );
}

function Group({ title, books }: { title: string; books: Book[] }) {
  if (books.length === 0) return null;
  return (
    <div className="mt-4">
      <h3 className="text-xs font-semibold text-cyan-900">{title}</h3>
      <div className="mt-2 grid gap-3 md:grid-cols-2">
        {books.map((book) => (
          <BookCardView key={book.id} book={book} compact />
        ))}
      </div>
    </div>
  );
}
