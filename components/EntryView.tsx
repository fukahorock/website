import Link from "next/link";
import type { ComponentProps } from "react";
import { MDXRemote } from "next-mdx-remote/rsc";
import remarkBreaks from "remark-breaks";
import { sortTags, tagLabel } from "@/lib/tags";
import { withBasePath } from "@/lib/basePath";
import { convertRawIframes } from "@/lib/mdxPreprocess";
import { PageHero } from "@/components/PageHero";
import { ProfileBlock } from "@/components/ProfileBlock";
import { AmazonCard } from "@/components/AmazonCard";
import { AmazonProductCard } from "@/components/AmazonProductCard";
import { BookCard } from "@/components/BookCard";
import { SeriesCard, LatestBook } from "@/components/SeriesCard";
import { LinkCard } from "@/components/LinkCard";
import { ActionButton } from "@/components/ActionButton";
import { Copyright } from "@/components/Copyright";
import { WorkLinks } from "@/components/WorkLinks";
import IframeEmbed from "@/components/IframeEmbed";
import TweetEmbed from "@/components/TweetEmbed";
import InstagramEmbed from "@/components/InstagramEmbed";

// 記事ページの描画。公開用の記事ページと、開発用エディタのプレビュー（/dev/preview）の両方が使う。
// 見た目をずらさないよう、MDXに渡す部品の対応表（mdxComponents）はここ1か所にまとめる。
// Tailwindのpreflightで見出し・リスト等のスタイルが消えるため、本文が読める最低限だけ当てる
export const mdxComponents = {
  // 見出し構成：h1=日記（ヒーロー）、h2=記事タイトル、本文は大見出しh3・小見出しh4
  h3: (props: ComponentProps<"h3">) => (
    <h3
      className="mt-10 mb-3 border-b border-slate-200 pb-1 text-xl font-bold text-cyan-950"
      {...props}
    />
  ),
  h4: (props: ComponentProps<"h4">) => (
    <h4 className="mt-8 mb-2 text-lg font-bold text-cyan-950" {...props} />
  ),
  p: (props: ComponentProps<"p">) => (
    <p
      // はてなブログに近づけた読み味：行間1.8、段落の間は約1行ぶん空ける（見出しの直後だけ詰める）
      className="my-[1.9em] leading-[1.8] text-slate-800 [h3+&]:mt-3 [h4+&]:mt-3"
      {...props}
    />
  ),
  ul: (props: ComponentProps<"ul">) => (
    <ul className="my-4 list-disc pl-6 leading-[1.8]" {...props} />
  ),
  ol: (props: ComponentProps<"ol">) => (
    <ol className="my-4 list-decimal pl-6 leading-[1.8]" {...props} />
  ),
  blockquote: (props: ComponentProps<"blockquote">) => (
    <blockquote
      className="my-4 border-l-4 border-slate-300 pl-4 text-slate-600"
      {...props}
    />
  ),
  a: (props: ComponentProps<"a">) => (
    <a className="text-cyan-800 underline hover:text-cyan-600" {...props} />
  ),
  // 記事内の画像は /images/... を指すため、basePathを付与する
  img: ({ src, alt }: ComponentProps<"img">) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={typeof src === "string" && src.startsWith("/") ? withBasePath(src) : src}
      alt={alt ?? ""}
      className="my-6 h-auto max-w-full rounded"
    />
  ),
  AmazonCard,
  AmazonProductCard,
  BookCard,
  SeriesCard,
  LatestBook,
  LinkCard,
  ActionButton,
  Copyright,
  WorkLinks,
  IframeEmbed,
  TweetEmbed,
  InstagramEmbed,
};

export function EntryView({
  title,
  date,
  tags,
  content,
}: {
  title: string;
  /** YYYY-MM-DD */
  date: string;
  tags: string[];
  content: string;
}) {
  return (
    <div>
      <PageHero title="日記" />

      <div className="mx-auto max-w-6xl px-3 py-5">
        {/* lg（iPad Pro〜）以上は右の余白が目立つため、本文カラムを少し広げる */}
        <div className="max-w-2xl lg:max-w-[50rem]">
          <ProfileBlock name={title} nameAs="h2" tagline={date} />
          {tags.length > 0 && (
            <ul className="mt-4 flex flex-wrap gap-2">
              {sortTags(tags).map((tag) => (
                <li key={tag}>
                  <Link
                    href={`/tags/${tag}`}
                    className="block rounded-full bg-cyan-50 px-2.5 py-0.5 text-xs text-cyan-900 transition hover:bg-cyan-900 hover:text-white"
                  >
                    {tagLabel(tag)}
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <article className="mt-6">
            <MDXRemote
              source={convertRawIframes(content)}
              components={mdxComponents}
              // ソース上の1回の改行を<br>にする（空行は従来どおり段落の区切り）
              options={{ mdxOptions: { remarkPlugins: [remarkBreaks] } }}
            />
          </article>
        </div>
      </div>
    </div>
  );
}
