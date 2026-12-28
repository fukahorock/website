import fs from "fs";
import path from "path";
import matter from "gray-matter";

const ENTRIES_DIR = path.join(process.cwd(), "content/entries");

const FILENAME_PATTERN = /^(\d{4})-(\d{2})-(\d{2})-(.+)\.mdx$/;

export interface EntryFilenameParts {
  year: string;
  month: string;
  day: string;
  slug: string;
  time?: string;
}

export function parseEntryFilename(filename: string): EntryFilenameParts {
  const match = filename.match(FILENAME_PATTERN);
  if (!match) throw new Error(`ファイル名が規定形式と異なります: ${filename}`);
  const [, year, month, day, slug] = match;
  const isTimeSlug = /^\d{6}$/.test(slug);
  const time = isTimeSlug
    ? `${slug.slice(0, 2)}:${slug.slice(2, 4)}:${slug.slice(4, 6)}`
    : undefined;
  return { year, month, day, slug, time };
}

export interface EntryFrontMatter {
  title: string;
  tags: string[];
  ogpImage?: string;
}

export interface Entry extends EntryFilenameParts, EntryFrontMatter {
  filename: string;
  date: string;
  content: string;
}

function readEntry(filename: string): Entry {
  const parts = parseEntryFilename(filename);
  const raw = fs.readFileSync(path.join(ENTRIES_DIR, filename), "utf8");
  const { data, content } = matter(raw);
  const date = `${parts.year}-${parts.month}-${parts.day}${
    parts.time ? `T${parts.time}` : ""
  }`;
  return {
    ...parts,
    filename,
    date,
    content,
    title: data.title,
    tags: data.tags ?? [],
    ogpImage: data.ogpImage,
  };
}

export function getAllEntries(): Entry[] {
  const filenames = fs
    .readdirSync(ENTRIES_DIR)
    .filter((name) => name.endsWith(".mdx"));
  return filenames
    .map(readEntry)
    .sort((a, b) => (a.date < b.date ? 1 : -1));
}

export function getLatestEntries(count: number): Entry[] {
  return getAllEntries().slice(0, count);
}

export function getEntry(
  year: string,
  month: string,
  day: string,
  slug: string,
): Entry | undefined {
  return getAllEntries().find(
    (entry) =>
      entry.year === year &&
      entry.month === month &&
      entry.day === day &&
      entry.slug === slug,
  );
}

export function getEntriesByTag(tag: string): Entry[] {
  return getAllEntries().filter((entry) => entry.tags.includes(tag));
}
