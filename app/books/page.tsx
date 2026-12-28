import { PageHero } from "@/components/PageHero";
import { WorkLinks } from "@/components/WorkLinks";
import { ProfileBlock } from "@/components/ProfileBlock";
import { NewReleases } from "@/components/NewReleases";
import { ShowMoreGrid } from "@/components/ShowMoreGrid";
import { getItemGroups } from "@/lib/bookItems";

const BOOKS_LIMIT = 6;

// 本屋さん：作品データからカードを並べるページ。上に新刊・予約受付中の別枠、続いて連載作品・読み切り
export default function BooksPage() {
  const groups = getItemGroups();

  return (
    <div>
      <PageHero title="本屋さん" />

      <div className="mx-auto max-w-6xl px-3 py-5">
        <div className="max-w-2xl">
          <ProfileBlock name="本屋さん" tagline="作品の購入はこちら。表紙やボタンから、購入・閲覧ページへ移動できます。" />
        </div>

        <NewReleases />

        {groups.map((g, gi) => (
          <section
            key={g.status || "other"}
            className={gi === 0 ? "mt-8" : "mt-12 border-t border-slate-200 pt-12"}
          >
            <h2 className="text-base font-semibold tracking-wide text-slate-500">{g.heading}</h2>
            <ShowMoreGrid
              limit={BOOKS_LIMIT}
              gridClassName="mt-2 grid grid-cols-1 gap-x-6 lg:grid-cols-2"
              items={g.items.map((i) => i.node)}
            />
          </section>
        ))}

        <div className="mt-12 max-w-2xl">
          <WorkLinks />
        </div>
      </div>
    </div>
  );
}
