import Image from "next/image";
import Link from "next/link";
import { getLatestEntries } from "@/lib/entries";
import { withBasePath } from "@/lib/basePath";
import {
  XIcon,
  InstagramIcon,
  MailIcon,
  BookIcon,
  ShopIcon,
  GlobeIcon,
  HeartIcon,
} from "@/components/icons";

const LINKS = [
  {
    label: "最新作：マネーウルフ",
    sub: "原作",
    href: "https://www.corocoro.jp/title/665",
    Icon: BookIcon,
  },
  {
    label: "Amazonで作品一覧を見る",
    href: "https://www.amazon.co.jp/stores/author/B0H2BKH6SM?tag=fukahorock-22",
    Icon: ShopIcon,
  },
  {
    label: "FANBOX",
    sub: "ボツネームなど",
    href: "https://fukahorock.fanbox.cc",
    Icon: HeartIcon,
  },
  {
    label: "欲しいものリスト",
    href: "https://www.amazon.jp/hz/wishlist/ls/2BK8YXD9QA6TH?ref_=wl_share",
    Icon: HeartIcon,
  },
  {
    label: "国境データベース",
    sub: "趣味のWebサービス",
    href: "https://border.rock54.net/",
    Icon: GlobeIcon,
  },
];

const SOCIAL_LINKS = [
  { label: "X (Twitter)", href: "https://x.com/fukahorock", Icon: XIcon },
  {
    label: "Instagram",
    href: "https://www.instagram.com/fukahorock/",
    Icon: InstagramIcon,
  },
];

export default function TopPage() {
  const latestEntries = getLatestEntries(2);

  return (
    <div className="relative bg-sky-50">
      <main className="relative isolate mx-auto flex min-h-[85vh] w-full max-w-md flex-col items-center justify-end overflow-hidden px-6 pb-10 pt-28 md:max-w-none">
        <div className="absolute inset-0 -z-10">
          <Image
            src={withBasePath("/images/common/hero-background.jpg")}
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover object-[85%_35%]"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(to bottom, transparent 0%, transparent 75%, #ffffff 100%)",
            }}
          />
        </div>

        <div className="w-full max-w-sm rounded-3xl border border-white/40 bg-white/45 p-8 text-center shadow-[0_8px_32px_rgba(15,23,42,0.25)] backdrop-blur-xl backdrop-saturate-150">
          <div className="relative mx-auto h-24 w-24 overflow-hidden rounded-full shadow">
            <Image
              src={withBasePath("/images/common/profile.png")}
              alt="フカホリユウキのプロフィール画像"
              fill
              className="object-cover"
            />
          </div>

          <p className="mt-4 text-2xl font-bold tracking-wide">
            フカホリユウキ
          </p>
          <p className="mt-2 text-sm text-slate-800">
            まんが家、マンガ原作者。
            <br />
            各種リンクは以下から。
          </p>

          <nav className="mt-8 flex flex-col gap-3">
            {LINKS.map(({ label, sub, href, Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center gap-3 rounded-full border-2 border-cyan-900/80 bg-cyan-50/60 px-6 py-3 text-left shadow-sm backdrop-blur-sm transition hover:bg-cyan-900"
              >
                <Icon className="h-5 w-5 shrink-0 text-cyan-950 group-hover:text-white" />
                <span className="flex flex-col">
                  <span className="text-sm font-semibold text-cyan-950 group-hover:text-white">
                    {label}
                  </span>
                  {sub && (
                    <span className="text-xs text-cyan-900/60 group-hover:text-white/80">
                      {sub}
                    </span>
                  )}
                </span>
              </a>
            ))}
          </nav>

          <div className="mt-6 flex justify-center gap-4">
            {SOCIAL_LINKS.map(({ label, href, Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-cyan-900/80 bg-cyan-50/60 text-cyan-950 shadow-sm backdrop-blur-sm transition hover:bg-cyan-900 hover:text-white"
              >
                <Icon className="h-5 w-5" />
              </a>
            ))}
            <Link
              href="/contact"
              aria-label="連絡先"
              className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-cyan-900/80 bg-cyan-50/60 text-cyan-950 shadow-sm backdrop-blur-sm transition hover:bg-cyan-900 hover:text-white"
            >
              <MailIcon className="h-5 w-5" />
            </Link>
          </div>
        </div>
      </main>

      <section className="bg-white px-6 pb-16 pt-2 text-center">
        {latestEntries.length > 0 && (
          <>
            <p className="text-xs font-semibold tracking-wide text-slate-400">
              最近の日記
            </p>
            <div className="mx-auto mt-2 flex w-fit flex-col items-start gap-1 text-left">
              {latestEntries.map((entry) => (
                <Link
                  key={entry.filename}
                  href={`/entry/${entry.year}/${entry.month}/${entry.day}/${entry.slug}`}
                  className="text-sm text-slate-600 hover:text-cyan-950"
                >
                  <span className="text-slate-400">
                    {entry.year}.{entry.month}.{entry.day}
                  </span>{" "}
                  <span className="underline underline-offset-4">
                    {entry.title}
                  </span>
                </Link>
              ))}
            </div>
          </>
        )}
      </section>
    </div>
  );
}
