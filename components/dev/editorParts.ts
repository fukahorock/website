// 記事エディタの「部品パレット」の定義。開発用（/dev/editor）だけが使う。
// 部品を足したら、ここに1件足す（記事で使える部品の一覧は components/EntryView.tsx の mdxComponents）。

export interface WorkOption {
  value: string;
  label: string;
}

export type Field =
  | { key: string; label: string; kind: "text" | "textarea"; required?: boolean; placeholder?: string }
  | { key: string; label: string; kind: "select"; options: WorkOption[]; required?: boolean }
  | { key: string; label: string; kind: "series" | "book"; required?: boolean };

export interface Part {
  id: string;
  label: string;
  hint: string;
  fields: Field[];
  build: (v: Record<string, string>) => string;
}

// MDXの属性値に使うため、ダブルクォートは避ける
const q = (s: string) => (s ?? "").trim().replace(/"/g, "'");
const attr = (name: string, v?: string) => (v && v.trim() ? ` ${name}="${q(v)}"` : "");

export const PARTS: Part[] = [
  {
    id: "series",
    label: "作品カード（シリーズ）",
    hint: "シリーズの表紙と購入ボタン。最新巻や1巻を大きく出せる",
    fields: [
      { key: "series", label: "作品", kind: "series", required: true },
      {
        key: "featured",
        label: "大きく出す巻",
        kind: "select",
        options: [
          { value: "", label: "おまかせ（完結＝1巻、連載中＝最新巻）" },
          { value: "latest", label: "最新巻" },
          { value: "first", label: "1巻" },
          { value: "both", label: "1巻と最新巻" },
          { value: "none", label: "なし（全部同じ大きさ）" },
        ],
      },
    ],
    build: (v) => `<SeriesCard series="${q(v.series)}"${attr("featured", v.featured)} />`,
  },
  {
    id: "book",
    label: "単行本カード（1冊）",
    hint: "1冊だけの表紙と購入ボタン",
    fields: [{ key: "id", label: "本", kind: "book", required: true }],
    build: (v) => `<BookCard id="${q(v.id)}" />`,
  },
  {
    id: "latest",
    label: "最新巻カード",
    hint: "シリーズの最新巻を1冊だけ出す",
    fields: [{ key: "series", label: "作品", kind: "series", required: true }],
    build: (v) => `<LatestBook series="${q(v.series)}" />`,
  },
  {
    id: "link",
    label: "リンクカード",
    hint: "URLのタイトルと画像を自動で取ってカードにする",
    fields: [{ key: "url", label: "URL", kind: "text", required: true, placeholder: "https://" }],
    build: (v) => `<LinkCard url="${q(v.url)}" />`,
  },
  {
    id: "amazon",
    label: "Amazonボタン",
    hint: "ASINからアフィリエイト付きの「Amazonで見る」ボタンを作る",
    fields: [{ key: "asin", label: "ASIN", kind: "text", required: true, placeholder: "B0XXXXXXXX" }],
    build: (v) => `<AmazonCard asin="${q(v.asin)}" />`,
  },
  {
    id: "amazonProduct",
    label: "Amazon商品カード",
    hint: "本以外の商品など。タイトルは必須",
    fields: [
      { key: "asin", label: "ASIN", kind: "text", placeholder: "B0XXXXXXXX" },
      { key: "title", label: "タイトル", kind: "text", required: true },
      { key: "note", label: "ひとこと（任意）", kind: "text" },
      { key: "image", label: "画像URL（任意）", kind: "text", placeholder: "https://" },
    ],
    build: (v) =>
      `<AmazonProductCard${attr("asin", v.asin)}${attr("title", v.title)}${attr("note", v.note)}${attr("image", v.image)} />`,
  },
  {
    id: "button",
    label: "ボタン（公式サイト・読む・ストア）",
    hint: "外部サイトへのボタン",
    fields: [
      {
        key: "type",
        label: "種類",
        kind: "select",
        options: [
          { value: "official", label: "公式サイト" },
          { value: "viewer", label: "作品を読む" },
          { value: "store", label: "ストア（Amazon以外）" },
        ],
      },
      { key: "href", label: "URL", kind: "text", required: true, placeholder: "https://" },
      { key: "text", label: "ボタンの文字", kind: "text", required: true, placeholder: "第1話を無料で読む" },
    ],
    build: (v) =>
      `<ActionButton type="${q(v.type) || "official"}" href="${q(v.href)}">${(v.text ?? "").trim().replace(/[<>{}]/g, "")}</ActionButton>`,
  },
  {
    id: "workLinks",
    label: "お仕事のご依頼・ご相談カード",
    hint: "連絡先・仕事履歴へのボタンつきの案内",
    fields: [
      {
        key: "only",
        label: "表示するボタン",
        kind: "select",
        options: [
          { value: "", label: "両方（連絡先・仕事履歴）" },
          { value: "contact", label: "連絡先だけ" },
          { value: "works", label: "仕事履歴だけ" },
        ],
      },
    ],
    build: (v) => `<WorkLinks${attr("only", v.only)} />`,
  },
];
