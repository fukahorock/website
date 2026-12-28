import { PageHero } from "@/components/PageHero";
import { ProfileBlock } from "@/components/ProfileBlock";
import { WorkLinks } from "@/components/WorkLinks";
import { SeriesCard } from "@/components/SeriesCard";
import { XIcon, InstagramIcon } from "@/components/icons";

export default function ProfilePage() {
  return (
    <div>
      <PageHero title="自己紹介" />

      <div className="mx-auto max-w-6xl px-3 py-5">
        <div className="max-w-2xl">
          <ProfileBlock tagline="まんが原作者、まんが家、広告まんがディレクター。" />

          <div className="mt-6 space-y-4 text-sm leading-[1.9] text-slate-800">
            <p>
              長崎県南部出身。
              <br />
              2012年、第71回 小学館新人コミック大賞 児童部門に「-超!!プロデューサー伝説-太陽」で入選。
            </p>
            <p>
              最近はネーム原作や構成など、ネームをメインにしたお仕事をしています。
              <br />
              ネームでは、作画の方がノッて描けるような柔軟さを大事にしています。
              <br />
              出身は児童向けですが、少年誌、青年誌など幅広く対応しております。
            </p>
          </div>

          <h2 className="mt-10 border-b border-slate-200 pb-1 text-xl font-bold text-cyan-950">
            打ち合わせについて
          </h2>
          <p className="mt-3 text-sm leading-[1.9] text-slate-800">
            15年間東京にいましたが、現在は長崎市在住で、打ち合わせはすべてリモートで行っています。
            <br />
            Zoom、Google Meet、Microsoft Teams、Slackなど、さまざまなツールに対応しています。
          </p>

          <h2 className="mt-10 border-b border-slate-200 pb-1 text-xl font-bold text-cyan-950">
            代表作
          </h2>
          <SeriesCard series="moneywolf" />

          <h2 className="mt-10 border-b border-slate-200 pb-1 text-xl font-bold text-cyan-950">
            趣味
          </h2>
          <p className="mt-3 text-sm leading-[1.9] text-slate-800">
            FPSゲーム（特にオーバーウォッチ）と観戦、競馬（特にレース展開の予想）、バックパッカー旅行、自分用のアプリ作りなど。
          </p>

          <h2 className="mt-10 border-b border-slate-200 pb-1 text-xl font-bold text-cyan-950">
            SNS
          </h2>
          <ul className="mt-3 flex gap-3">
            {[
              { label: "X (Twitter)", href: "https://x.com/fukahorock", Icon: XIcon },
              { label: "Instagram", href: "https://www.instagram.com/fukahorock/", Icon: InstagramIcon },
            ].map(({ label, href, Icon }) => (
              <li key={label}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="flex items-center gap-2 rounded-full border-2 border-cyan-900/80 bg-cyan-50/60 px-4 py-2 text-sm font-medium text-cyan-950 transition hover:bg-cyan-900 hover:text-white"
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </a>
              </li>
            ))}
          </ul>

          <div className="mt-10">
            <WorkLinks />
          </div>
        </div>
      </div>
    </div>
  );
}
