import { PageHero } from "@/components/PageHero";
import { ProfileBlock } from "@/components/ProfileBlock";
import { EntryList } from "@/components/EntryList";
import { TagFilterBar } from "@/components/TagFilterBar";
import { getAllEntries } from "@/lib/entries";

export default function EntryListPage() {
  const entries = getAllEntries();

  return (
    <div>
      <PageHero title="日記" />

      <div className="mx-auto max-w-6xl px-3 py-5">
        <div className="max-w-2xl">
          <ProfileBlock name="日記" tagline="不定期更新の日記です" />
          <TagFilterBar />
        </div>

        <EntryList entries={entries} />
      </div>
    </div>
  );
}
