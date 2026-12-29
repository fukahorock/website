import { getAllEntries } from "@/lib/entries";
import { loadBooks, loadSeries } from "@/lib/books";
import { TAG_LABELS } from "@/lib/tags";
import { todayJst } from "@/lib/editorServer";
import { EditorClient } from "@/components/dev/EditorClient";

// 記事エディタ。開発時（npm run dev）だけ開ける。仕様は docs/記事エディタ仕様書.md
export default function EditorPage() {
  const entries = getAllEntries().map((e) => ({
    filename: e.filename,
    title: e.title,
    date: e.date.slice(0, 10),
  }));
  const series = loadSeries().map((s) => ({ value: s.slug, label: s.title }));
  const books = loadBooks().map((b) => ({
    value: b.id,
    label: `${b.title}${b.volume ? `（${b.volume}巻）` : ""}`,
  }));
  const tags = Object.entries(TAG_LABELS).map(([slug, label]) => ({ slug, label }));
  return <EditorClient entries={entries} series={series} books={books} tags={tags} today={todayJst()} />;
}
