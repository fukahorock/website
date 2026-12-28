// 並び順＝表示優先度。作品タグ（ファンが探しやすいように先頭に置きたいもの）を上に、
// それ以外の一般タグを下に書く。
export const TAG_LABELS: Record<string, string> = {
  // 作品タグ
  moneywolf: "マネーウルフ",
  // 一般タグ
  travel: "旅行記",
  bordercrossing: "国境越え",
  sightseeing: "観光",
  diary: "雑記",
};

const TAG_ORDER = Object.keys(TAG_LABELS);

export function tagLabel(slug: string): string {
  return TAG_LABELS[slug] ?? slug;
}

// TAG_LABELSの並び順（＝優先度）で揃える。未登録タグは末尾に回す。
function priority(tag: string): number {
  const i = TAG_ORDER.indexOf(tag);
  return i === -1 ? TAG_ORDER.length : i;
}

export function sortTags(tags: string[]): string[] {
  return [...tags].sort((a, b) => priority(a) - priority(b));
}
