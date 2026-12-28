import Link from "next/link";
import { WorkLinks } from "@/components/WorkLinks";
import { getFeaturedItems, getItemGroups } from "@/lib/bookItems";
import { loadOthers } from "@/lib/others";
import { CartIcon } from "@/components/icons";
import { ShowMoreGrid } from "@/components/ShowMoreGrid";
import { PageHero } from "@/components/PageHero";
import { ProfileBlock } from "@/components/ProfileBlock";
import { NewReleases } from "@/components/NewReleases";

const WORKS_LIMIT = 6;

const LINK = "font-medium text-cyan-800 underline hover:text-cyan-600";

function ListRow({ title, href, sub }: { title: string; href?: string; sub?: string }) {
  return (
    <li className="list-none py-1 text-sm">
      <span className="mr-1 text-slate-400">・</span>
      {href ? (
        <a href={href} target="_blank" rel="noopener noreferrer" className={LINK}>
          {title}
        </a>
      ) : (
        <span className="font-medium text-cyan-950">{title}</span>
      )}
      {sub && <span className="ml-3 text-xs text-slate-500">{sub}</span>}
    </li>
  );
}

export default function WorksPage() {
  const featured = getFeaturedItems();
  const groups = getItemGroups();
  const others = loadOthers();

  return (
    <div>
      <PageHero title="仕事履歴" />

      <div className="mx-auto max-w-6xl px-3 py-5">
        <div className="max-w-2xl">
          <ProfileBlock
            name="仕事履歴"
            tagline="児童向け、少年向け、青年向けのネーム、ネーム構成、シナリオなどをメインとしています。"
          />
        </div>

        {/* 画像（カード）で目立たせるのは、featured を付けたシリーズ（ページの一番上）と、新刊・予約受付中の別枠だけ。
            featured のシリーズは、下の status ごとのリストにも出る。全作品のカードは本屋さん（/books） */}
        <div className="mt-6">
          <Link
            href="/books"
            className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-900 bg-cyan-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-cyan-700"
          >
            <CartIcon className="h-4 w-4 shrink-0" />
            作品を買う・読む（本屋さんへ）→
          </Link>
        </div>

        {featured.length > 0 && (
          <section className="mt-6">
            <div className="grid grid-cols-1 gap-x-6 lg:grid-cols-2">
              {featured.map((i) => i.node)}
            </div>
          </section>
        )}

        <NewReleases />

        {groups.map((g) => (
          <section key={g.status || "other"} className="mt-10 border-t border-slate-200 pt-10">
            <h2 className="text-base font-semibold tracking-wide text-slate-500">{g.heading}</h2>
            <ShowMoreGrid
              limit={WORKS_LIMIT}
              gridClassName="mt-2 flex max-w-3xl flex-col"
              items={g.items.map((i) => (
                <ListRow key={i.key} title={i.title} href={i.href} sub={i.sub} />
              ))}
            />
          </section>
        ))}

        {/* 監修など、作品データ（買える・見られる本）に入らないお仕事は content/others.csv に書く */}
        {others.length > 0 && (
          <section className="mt-10 border-t border-slate-200 pt-10">
            <h2 className="text-base font-semibold tracking-wide text-slate-500">監修・その他のお仕事</h2>
            <ShowMoreGrid
              limit={WORKS_LIMIT}
              gridClassName="mt-2 flex max-w-3xl flex-col"
              items={others.map((o) => (
                <ListRow
                  key={`${o.title}-${o.period ?? ""}`}
                  title={o.title}
                  href={o.url}
                  sub={[o.period, o.role, o.publisher, o.note].filter(Boolean).join("　")}
                />
              ))}
            />
          </section>
        )}

        <div className="mt-12 max-w-2xl">
          <WorkLinks only="contact" />
        </div>
      </div>
    </div>
  );
}
