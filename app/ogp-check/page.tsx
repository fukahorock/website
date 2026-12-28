import type { Metadata } from "next";
import Link from "next/link";
import { getAllEntries } from "@/lib/entries";
import { getOgp, OGP_KIND_LABELS, SITE_URL, type OgpKind } from "@/lib/ogp";
import { withBasePath } from "@/lib/basePath";
import { PageHero } from "@/components/PageHero";

// 自分用の確認ページ（検索に出さない・どこからもリンクしない）
export const metadata: Metadata = {
  title: "OGP確認",
  robots: { index: false, follow: false },
};

const KIND_STYLE: Record<OgpKind, string> = {
  front: "bg-cyan-50 text-cyan-900",
  body: "bg-cyan-50 text-cyan-900",
  book: "bg-cyan-50 text-cyan-900",
  default: "bg-slate-100 text-slate-600",
};

export default function OgpCheckPage() {
  const rows = getAllEntries().map((e) => ({ e, ogp: getOgp(e.filename) }));
  const counts = rows.reduce<Record<string, number>>((m, { ogp }) => {
    m[ogp.kind] = (m[ogp.kind] ?? 0) + 1;
    return m;
  }, {});

  return (
    <div>
      <PageHero title="OGP確認" />
      <div className="mx-auto max-w-6xl px-3 py-5">
        <div className="max-w-3xl space-y-2 text-sm leading-[1.8] text-slate-700">
          <p>
            SNSで記事をシェアしたときに出る画像（1200×630）の一覧です。画像は <code>npm run ogp</code> で作ります。
          </p>
          <ul className="list-disc pl-6">
            <li>優先順位：<code>ogpImage</code>の手動指定 → 本文の最初の画像 → 本のカバー → 共通画像</li>
            <li>記事を足したり、本文の画像を変えたりしたら、<code>npm run ogp</code>をもう一度実行する</li>
            <li>現在のサイトURL設定：<code>{SITE_URL}</code>（独自ドメインに切り替えると rock54.net になる）</li>
          </ul>
          <p>
            合計 {rows.length} 本：
            {(Object.keys(OGP_KIND_LABELS) as OgpKind[])
              .map((k) => `${OGP_KIND_LABELS[k]} ${counts[k] ?? 0}`)
              .join(" ／ ")}
          </p>
        </div>

        <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {rows.map(({ e, ogp }) => (
            <li key={e.filename} className="overflow-hidden rounded-xl border border-slate-200">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={withBasePath(ogp.src)}
                alt=""
                width={1200}
                height={630}
                className="aspect-[1200/630] w-full bg-slate-100 object-cover"
                loading="lazy"
              />
              <div className="space-y-1 p-3 text-sm">
                <span className={`inline-block rounded-full px-2 py-0.5 text-xs ${KIND_STYLE[ogp.kind]}`}>
                  {OGP_KIND_LABELS[ogp.kind]}
                </span>
                <p className="font-bold leading-snug text-cyan-950">
                  <Link href={`/entry/${e.year}/${e.month}/${e.day}/${e.slug}`} className="hover:underline">
                    {e.title}
                  </Link>
                </p>
                <p className="text-xs text-slate-500">{e.date.slice(0, 10)}</p>
                {ogp.from && <p className="break-all text-xs text-slate-500">元：{ogp.from}</p>}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
