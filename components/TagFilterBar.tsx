import Link from "next/link";
import { TAG_LABELS } from "@/lib/tags";

const ACTIVE =
  "rounded-full border border-cyan-900 bg-cyan-900 px-3 py-1.5 text-xs font-medium text-white";
const INACTIVE =
  "rounded-full border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100";

// 先頭の「すべて」は記事一覧（/entry）へ。タグが選ばれていないとき（＝一覧ページ）に選択中の見た目になる
export function TagFilterBar({ activeTag }: { activeTag?: string }) {
  return (
    <div className="mt-6 flex max-w-2xl flex-wrap gap-2">
      <Link href="/entry" className={activeTag ? INACTIVE : ACTIVE}>
        すべて
      </Link>
      {Object.entries(TAG_LABELS).map(([slug, label]) => (
        <Link key={slug} href={`/tags/${slug}`} className={slug === activeTag ? ACTIVE : INACTIVE}>
          {label}
        </Link>
      ))}
    </div>
  );
}
