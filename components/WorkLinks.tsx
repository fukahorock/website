import Link from "next/link";
import { BookIcon, MailIcon } from "./icons";

// 「お仕事のご依頼・ご相談」の案内ブロック（仕事履歴と連絡先へのボタン付き）。
// 自己紹介ページ・記事（新連載のお知らせなど）のどこにでも置ける。
// 記事では <WorkLinks /> と書く。片方のボタンだけなら only="works" / only="contact"
const PRIMARY =
  "inline-flex items-center gap-1.5 rounded-full border border-cyan-900 bg-cyan-900 px-5 py-2 text-sm font-medium text-white transition hover:bg-cyan-700";
const SECONDARY =
  "inline-flex items-center gap-1.5 rounded-full border border-cyan-900/70 bg-white/70 px-5 py-2 text-sm font-medium text-cyan-950 transition hover:bg-cyan-900 hover:text-white";

export function WorkLinks({ only }: { only?: "works" | "contact" }) {
  return (
    <aside className="my-8 rounded-2xl border border-cyan-900/15 bg-gradient-to-br from-cyan-50 to-sky-50 p-5 sm:p-6">
      <p className="text-base font-bold text-cyan-950">お仕事のご依頼・ご相談</p>
      <p className="mt-2 text-sm leading-[1.8] text-slate-700">
        ネーム原作・構成、広告まんが、ストーリー監修など、お気軽にご相談ください。
        打ち合わせはリモートで対応しています。
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        {only !== "works" && (
          <Link href="/contact" className={PRIMARY}>
            <MailIcon className="h-4 w-4 shrink-0" />
            連絡先を見る
          </Link>
        )}
        {only !== "contact" && (
          <Link href="/works" className={SECONDARY}>
            <BookIcon className="h-4 w-4 shrink-0" />
            仕事履歴を見る
          </Link>
        )}
      </div>
    </aside>
  );
}
