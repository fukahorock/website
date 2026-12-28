import type { ReactNode } from "react";
import { PageHero } from "@/components/PageHero";
import { ProfileBlock } from "@/components/ProfileBlock";
import { ObfuscatedEmail } from "@/components/ObfuscatedEmail";

const ROWS: { label: string; content: ReactNode }[] = [
  {
    label: "MAIL",
    content: (
      <>
        <ObfuscatedEmail />
        <p className="mt-4 text-sm leading-relaxed text-slate-600">
          お仕事のご依頼、ご相談などについては上記のメールアドレスへお願いします。
          <br />
          Xやインスタ等のDMは見落とす可能性があるので、メールでお願いします。
          <br />
          （お仕事用アドレスのため、応援メッセージなどはSNSやファンレターをご利用ください）
        </p>
      </>
    ),
  },
  {
    label: "FAN LETTER",
    content: (
      <p className="text-sm leading-relaxed text-slate-600">
        ファンレターの宛先は作品ごとに異なりますので、各出版社の公式サイトや雑誌等をご確認ください。
        <br />
        オープンにしてもいいメッセージについては、SNS等でリプライしてもらえると助かります！
      </p>
    ),
  },
];

export default function ContactPage() {
  return (
    <div>
      <PageHero title="連絡先" />

      <div className="mx-auto max-w-6xl px-3 py-5">
        <div className="max-w-2xl">
          <ProfileBlock
            name="連絡先"
            tagline="お仕事のご依頼、お問い合わせは以下の連絡先まで。"
          />
        </div>

        <div className="mt-8">
          {ROWS.map(({ label, content }) => (
            <div
              key={label}
              className="flex flex-col gap-2 border-t border-slate-200 py-8 first:border-t-0 first:pt-0 lg:flex-row lg:items-start lg:gap-16 lg:py-12"
            >
              <p className="font-title text-2xl font-bold leading-none tracking-wide text-slate-300 lg:w-80 lg:shrink-0 lg:text-5xl">
                {label}
              </p>
              <div className="text-sm text-slate-800 lg:text-base">
                {content}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
