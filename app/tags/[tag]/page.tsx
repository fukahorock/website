import { PageHero } from "@/components/PageHero";
import { ProfileBlock } from "@/components/ProfileBlock";
import { EntryList } from "@/components/EntryList";
import { TagFilterBar } from "@/components/TagFilterBar";
import { getEntriesByTag } from "@/lib/entries";
import { TAG_LABELS, tagLabel } from "@/lib/tags";

export function generateStaticParams() {
  return Object.keys(TAG_LABELS).map((tag) => ({ tag }));
}

export default async function TagPage({
  params,
}: {
  params: Promise<{ tag: string }>;
}) {
  const { tag } = await params;
  const entries = getEntriesByTag(tag);
  const label = tagLabel(tag);

  return (
    <div>
      <PageHero title={`タグ：${label}`} />

      <div className="mx-auto max-w-6xl px-3 py-5">
        <div className="max-w-2xl">
          <ProfileBlock name={label} tagline={`「${label}」の記事一覧`} />
          <TagFilterBar activeTag={tag} />
        </div>

        {entries.length > 0 ? (
          <EntryList entries={entries} />
        ) : (
          <p className="mt-8 max-w-2xl text-sm text-slate-500">
            このタグの記事はまだありません。
          </p>
        )}
      </div>
    </div>
  );
}
