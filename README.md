# rock54.net

漫画家・漫画原作者 フカホリユウキの個人サイト（Next.js 16 / App Router / Tailwind CSS v4 / 静的書き出し / GitHub Pages）。

仕様書は、リポジトリの外（親フォルダの `docs/`）にある。

- `docs/全体仕様書_20260929_2032.md` … サイト全体の仕様
- `docs/作品管理仕様書_20261008.md` … 作品データ（本・シリーズ・監修）の仕様と運用

## コマンド

```bash
npm run dev      # 開発サーバー（/dev/books・/dev/colors の確認用ページと、記事エディタ /dev/editor も使える）
npm run build    # 静的書き出し（out/）。作品データのエラーはここで止まる
npm run lint
npm run sheet    # 作品データのシート（docs/作品管理.xlsx）→ content/*.csv を一括で書き出す
```

コードを変えたら、`npm run build` と `npm run lint` の両方を通す。

## 記事エディタ（開発時だけ）

`npm run dev` を動かして `http://localhost:3000/dev/editor/`（ポートは起動時の表示に合わせる。basePathが付く場合は `/website/dev/editor/`）を開く。
本文とプレビューを並べて書ける。部品（作品カード・リンクカード等）はボタンから入れ、画像はドラッグ＆ドロップか貼り付けで入れると、長辺1600pxに縮小して `public/images/entries/` に保存する。
保存すると `content/entries/` に書き出してOGP画像も作り直す（macOSの `sips` が必要）。**公開（git push）はしない**。仕様は `docs/記事エディタ仕様書.md`。

## 作品データの更新

1. スプレッドシート（正本）を xlsx でダウンロードし、`docs/作品管理.xlsx` に上書きする
2. `npm run sheet` を実行する（`content/books.csv`・`series.csv`・`others.csv` が置き換わる）
3. `npm run dev` で `/works`・`/books` を確認し、`npm run build` を通す

CSV は手で直さない（次の書き出しで上書きされる）。詳しくは作品管理仕様書の7節。

## フォルダ

- `app/` ページ、`components/` 部品、`lib/` 読み込み・辞書
- `content/entries/` 記事（MDX）、`content/*.csv` 作品データ
- `public/images/` 画像、`tools/` ブックマークレットとシートの書き出し

## 注意

- `content/entries/` の記事は、はてなブログから移行した実記事（`docs/記事移行仕様書.md`）
- basePath は `/website`（GitHubリポジトリ名。仮公開 https://fukahorock.github.io/website/ 用）。`DEPLOY_TARGET=production` のときだけ解除される
- このNext.jsは一般的なものと違う点がある。書く前に `node_modules/next/dist/docs/` を読むこと（`AGENTS.md`）

## OGP画像

記事を足した／本文の画像を変えたら `npm run ogp` を実行（生成物 `public/images/ogp/` と `content/ogp.json` もコミット）。確認は `/ogp-check/`。手動指定は記事の front matter に `ogpImage: "/images/..."`、切り抜きの中心は `ogpFocus: "50% 30%"`（横% 縦%）。
