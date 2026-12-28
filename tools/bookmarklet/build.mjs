// amazon.js から、ブックマークレット（javascript: のURL）2種類と、登録用ページ install.html を作る。
// 使い方: node tools/bookmarklet/build.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const dir = dirname(fileURLToPath(import.meta.url));
const source = readFileSync(join(dir, "amazon.js"), "utf8");

// block コメントを外し、改行を空白に潰して1行にする（amazon.js の書き方の決まりを守っていれば壊れない）
function compact(code) {
  return code
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .join(" ");
}

export function bookmarklet(mode) {
  const code = compact(source);
  const tail = "})('sheet');";
  if (!code.endsWith(tail)) {
    throw new Error("amazon.js の末尾が `})('sheet');` ではありません");
  }
  return "javascript:" + encodeURIComponent(code.slice(0, -tail.length) + `})('${mode}');`);
}

const sheet = bookmarklet("sheet");
const article = bookmarklet("article");

const html = `<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Amazonブックマークレット</title>
<style>
  body { font: 16px/1.7 sans-serif; max-width: 720px; margin: 2rem auto; padding: 0 1rem; color: #222; }
  h1 { font-size: 1.4rem; }
  h2 { font-size: 1.1rem; margin-top: 2rem; }
  .bm { display: inline-block; padding: 10px 18px; margin: 0 8px 8px 0; border-radius: 8px; background: #0e7490; color: #fff; text-decoration: none; font-weight: bold; cursor: grab; }
  .bm.article { background: #155e75; }
  code, textarea { font: 12px/1.5 monospace; }
  textarea { width: 100%; height: 5rem; }
  .note { color: #555; font-size: 14px; }
</style>
</head>
<body>
<h1>Amazonブックマークレット</h1>
<p>Amazonの商品ページを開いた状態で押すと、ASIN・画像URL・商品名をクリップボードにコピーします。</p>

<h2>1. ブックマークバーに登録する</h2>
<p>下の2つのボタンを、ブックマークバーへドラッグしてください（クリックしても何も起きません）。</p>
<p>
  <a class="bm" href="${sheet}">AZ→シート</a>
  <a class="bm article" href="${article}">AZ→記事</a>
</p>
<p class="note">ドラッグできない場合は、下の「手で登録する」を使ってください。</p>

<h2>2. 使い方</h2>
<ol>
  <li>Amazonで商品の（<strong>紙版の</strong>）ページを開く</li>
  <li><strong>AZ→シート</strong>：押すと「ASIN・画像URL・商品名」がタブ区切りでコピーされる。スプレッドシートの <code>amazon</code> 列に貼ると、<code>amazon</code>・<code>image</code>・<code>amazon_title</code> の3列が埋まる</li>
  <li><strong>AZ→記事</strong>：押すと <code>&lt;AmazonProductCard asin="…" title="…" image="…" /&gt;</code> がコピーされる。記事のMDXにそのまま貼る</li>
  <li>画面の右上に、読み取った内容と、取れなかった項目が出る（クリックか、8秒で消える）</li>
</ol>
<p class="note">
  画像は幅500px程度に揃えています。価格とSiteStripeの短縮リンクは取りません。
  Amazonのページの作りが変わって動かなくなったら、<code>tools/bookmarklet/amazon.js</code> の <code>SELECTORS</code> を直し、
  <code>node tools/bookmarklet/build.mjs</code> でこのページを作り直してください。
</p>

<h2>3. 手で登録する（ドラッグできない場合）</h2>
<p>ブックマークを新規に作り、URLの欄に、下のコードを貼ってください。</p>
<p><strong>シート用</strong></p>
<textarea readonly onclick="this.select()">${sheet}</textarea>
<p><strong>記事用</strong></p>
<textarea readonly onclick="this.select()">${article}</textarea>
</body>
</html>
`;

writeFileSync(join(dir, "install.html"), html);
console.log("install.html を作りました");
