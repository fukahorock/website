import { loadBooks, loadSeries } from "@/lib/books";
import { BookCardView } from "@/components/BookCard";
import { SeriesCard, LatestBook } from "@/components/SeriesCard";
import { AmazonProductCard } from "@/components/AmazonProductCard";
import { NewReleases } from "@/components/NewReleases";

// 確認用ページ。開発時（npm run dev）だけ見える。
// ファイル名を page.dev.tsx にし、next.config.ts の pageExtensions で本番ビルドでは読み込まないようにしている（書き出しに含めない）。
export default function BooksCheckPage() {
  const books = loadBooks();
  const series = loadSeries();
  // 大きく出す巻の比較に使う、いちばん巻数が多いシリーズ（2冊以上あるときだけ見せる）
  const multi = [...series].sort((a, b) => b.books.length - a.books.length)[0];

  return (
    <div className="mx-auto max-w-6xl px-3 py-8">
      <h1 className="text-xl font-bold">作品データの確認</h1>
      <p className="mt-1 text-xs text-neutral-500">
        開発時だけ見えるページ。仮データ（content/books.csv・series.csv）を表示している。
      </p>

      <h2 className="mt-10 text-lg font-bold">新刊・予約受付中の別枠（NewReleases）</h2>
      <p className="mt-1 text-xs text-neutral-500">
        ページの一番上に置く想定。<code>{`<NewReleases />`}</code>（バッジが付いた本を自動で集める）
      </p>
      <NewReleases />

      {multi && multi.books.length >= 2 && (
        <>
      <h2 className="mt-10 text-lg font-bold">大きく出す巻の比較（{multi.title}・{multi.books.length}冊）</h2>
      <p className="mt-1 text-xs text-neutral-500">
        <code>{`<SeriesCard series="${multi.slug}" featured="..." />`}</code>
      </p>
      <div className="grid gap-x-8 lg:grid-cols-2">
        {(["none", "latest", "first", "both"] as const).map((f) => (
          <div key={f}>
            <p className="mt-4 font-mono text-xs text-neutral-500">featured=&quot;{f}&quot;</p>
            <SeriesCard series={multi.slug} featured={f} />
          </div>
        ))}
      </div>
        </>
      )}

      <h2 className="mt-10 text-lg font-bold">シリーズ（SeriesCard）{series.length}件（既定：完結＝1巻、それ以外＝最新巻を大きく）</h2>
      <p className="mt-1 text-xs text-neutral-500">
        id: <code>{`<SeriesCard series="..." />`}</code>　表紙を押すと先頭のストアへ飛ぶ
      </p>
      <div className="grid gap-x-8 lg:grid-cols-2">
        {series.map((s) => (
          <div key={s.slug}>
            <p className="mt-4 font-mono text-xs text-neutral-500">
              series: {s.slug}（{s.books.length}冊）
            </p>
            <SeriesCard series={s.slug} />
          </div>
        ))}
      </div>

      <h2 className="mt-12 text-lg font-bold">最新巻（LatestBook）</h2>
      <div className="grid gap-x-8 lg:grid-cols-2">
        {series.map((s) => (
          <div key={s.slug}>
            <p className="mt-4 font-mono text-xs text-neutral-500">
              {`<LatestBook series="${s.slug}" />`}
            </p>
            <LatestBook series={s.slug} />
          </div>
        ))}
      </div>

      <h2 className="mt-12 text-lg font-bold">1冊ずつ（BookCard）{books.length}件</h2>
      <div className="grid gap-x-8 lg:grid-cols-2">
        {books.map((book) => (
          <div key={book.id}>
            <p className="mt-4 font-mono text-xs text-neutral-500">
              id: {book.id}
              {book.released && `　released: ${book.released}`}
            </p>
            <BookCardView book={book} />
          </div>
        ))}
      </div>

      <h2 className="mt-12 text-lg font-bold">単発の商品（AmazonProductCard）</h2>
      <div className="grid gap-x-8 lg:grid-cols-2">
        <AmazonProductCard asin="B09FJM44WR" title="補足あり" note="通勤用に買った" />
        <AmazonProductCard asin="B09FJM44WR" title="補足なし" />
        <AmazonProductCard
          asin="B09FJM44WR"
          title="[コールマン] ウォーカー25 メンズ レディース ユニセックス リュック バックパック バッグ 25L 通勤 通学 ビジネス 軽量"
          note="長いタイトルと補足の折り返しを確認するための例"
        />
      </div>
    </div>
  );
}
