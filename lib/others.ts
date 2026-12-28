// 監修・その他のお仕事（content/others.csv）の読み込み。
// 作品データ（books.csv）に入らない仕事（買えない・見られない本の監修など）を、1行1件で書く。
import fs from "fs";
import path from "path";
import { parseCsv } from "./books";

const FILE = path.join(process.cwd(), "content/others.csv");
const COLUMNS = ["title", "role", "publisher", "period", "url", "note"];

export interface Other {
  title: string;
  role?: string; // お仕事の内容（監修など）
  publisher?: string;
  period?: string; // 自由記述（例：2026、2024年4月〜2025年3月）。西暦4桁を1つ以上含める
  url?: string;
  note?: string;
}

export function loadOthers(): Other[] {
  if (!fs.existsSync(FILE)) return [];
  const errors: string[] = [];
  const [header = [], ...body] = parseCsv(fs.readFileSync(FILE, "utf8"));
  const cols = header.map((h) => h.trim());
  for (const c of cols) {
    if (c !== "" && !COLUMNS.includes(c)) errors.push(`[others.csv] 未知の列です: ${c}`);
  }

  const others: Other[] = [];
  body.forEach((cells, r) => {
    const row: Record<string, string> = {};
    cols.forEach((c, i) => {
      row[c] = (cells[i] ?? "").trim();
    });
    if (Object.values(row).every((v) => v === "")) return; // 空行は無視
    const where = `[others.csv:${r + 2}行目]`;
    if (!row.title) errors.push(`${where} titleがありません`);
    if (row.period && !/\d{4}/.test(row.period)) {
      errors.push(`${where} periodには西暦4桁を含めてください（例：2026、2024年4月〜2025年3月）: ${row.period}`);
    }
    if (row.url && !/^https?:\/\//.test(row.url)) errors.push(`${where} urlはURLにしてください: ${row.url}`);
    others.push({
      title: row.title,
      role: row.role || undefined,
      publisher: row.publisher || undefined,
      period: row.period || undefined,
      url: row.url || undefined,
      note: row.note || undefined,
    });
  });

  if (errors.length > 0) {
    throw new Error(`監修・その他のお仕事にエラーがあります（${errors.length}件）\n${errors.map((e) => `  - ${e}`).join("\n")}`);
  }
  // 新しい順（文中の最も新しい西暦で比べる。年が空のものは末尾）
  const latest = (s?: string) => Math.max(0, ...(s?.match(/\d{4}/g) ?? []).map(Number));
  return others.sort((a, b) => latest(b.period) - latest(a.period));
}
