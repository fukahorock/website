import { notFound } from "next/navigation";
import { getAllEntries, getEntry } from "@/lib/entries";
import type { Metadata } from "next";
import { getOgp, ogpAbsoluteUrl } from "@/lib/ogp";
import { EntryView } from "@/components/EntryView";

type Params = { year: string; month: string; day: string; slug: string };

export function generateStaticParams(): Params[] {
  return getAllEntries().map(({ year, month, day, slug }) => ({
    year,
    month,
    day,
    slug,
  }));
}

// 本文の先頭から、記号を除いた説明文（OGPのdescription）を作る
function descriptionOf(content: string): string {
  const text = content
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/<[^>]+>/g, "")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[*#>\\`]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return text.length > 110 ? `${text.slice(0, 110)}…` : text;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { year, month, day, slug } = await params;
  const entry = getEntry(year, month, day, slug);
  if (!entry) return {};
  const ogp = getOgp(entry.filename);
  const description = descriptionOf(entry.content);
  const image = ogpAbsoluteUrl(ogp.src);
  return {
    title: entry.title,
    description,
    openGraph: {
      type: "article",
      title: entry.title,
      description,
      images: [{ url: image, width: 1200, height: 630 }],
    },
    twitter: { card: "summary_large_image", title: entry.title, description, images: [image] },
  };
}

export default async function EntryPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { year, month, day, slug } = await params;
  const entry = getEntry(year, month, day, slug);
  if (!entry) notFound();

  return (
    <EntryView
      title={entry.title}
      date={`${year}-${month}-${day}`}
      tags={entry.tags}
      content={entry.content}
    />
  );
}
