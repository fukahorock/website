import Link from "next/link";
import type { Entry } from "@/lib/entries";
import { tagLabel, sortTags } from "@/lib/tags";

function groupByYear(entries: Entry[]): [string, Entry[]][] {
  const groups = new Map<string, Entry[]>();
  for (const entry of entries) {
    const list = groups.get(entry.year) ?? [];
    list.push(entry);
    groups.set(entry.year, list);
  }
  return [...groups.entries()];
}

function EntryRow({ entry }: { entry: Entry }) {
  return (
    <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 rounded-lg px-2 py-2 transition hover:bg-slate-100">
      <Link
        href={`/entry/${entry.year}/${entry.month}/${entry.day}/${entry.slug}`}
        className="flex flex-col gap-y-0.5 sm:flex-row sm:flex-wrap sm:items-baseline sm:gap-x-4 sm:gap-y-1"
      >
        <span className="text-xs text-slate-400">
          {entry.year}.{entry.month}.{entry.day}
        </span>
        <span className="text-sm text-cyan-950">{entry.title}</span>
      </Link>
      {entry.tags.length > 0 && (
        <span className="hidden flex-wrap gap-1 lg:flex">
          {sortTags(entry.tags).map((tag) => (
            <Link
              key={tag}
              href={`/tags/${tag}`}
              className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] text-slate-500 transition hover:bg-slate-200"
            >
              {tagLabel(tag)}
            </Link>
          ))}
        </span>
      )}
    </div>
  );
}

export function EntryList({ entries }: { entries: Entry[] }) {
  const entriesByYear = groupByYear(entries);

  return (
    <>
      {/* モバイル：フラットな一覧 */}
      <ul className="mt-8 flex max-w-2xl flex-col divide-y divide-slate-100 lg:hidden">
        {entries.map((entry) => (
          <li key={entry.filename}>
            <EntryRow entry={entry} />
          </li>
        ))}
      </ul>

      {/* PC：年ごとに左に年、右に記事一覧 */}
      <div className="mt-8 hidden lg:block">
        {entriesByYear.map(([year, yearEntries]) => (
          <div
            key={year}
            className="flex gap-16 border-t border-slate-200 py-24 first:border-t-0 first:pt-0"
          >
            <p className="w-56 shrink-0 text-8xl font-bold text-slate-300">
              {year}
            </p>
            <ul className="flex flex-1 flex-col divide-y divide-slate-100">
              {yearEntries.map((entry) => (
                <li key={entry.filename}>
                  <EntryRow entry={entry} />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </>
  );
}
