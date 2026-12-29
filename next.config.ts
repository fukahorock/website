import type { NextConfig } from "next";
import { BASE_PATH } from "./lib/basePath";
import { loadBooks } from "./lib/books";
import { loadOthers } from "./lib/others";

// 作品データ（content/books.csv・series.csv）のチェック。エラーがあればここでビルド・起動を止める
loadBooks();
loadOthers();

const nextConfig: NextConfig = {
  output: "export",
  // *.dev.tsx・*.dev.ts は開発時（npm run dev）だけ読み込む（作品データの確認用ページ・記事エディタなど）。本番の書き出しには含めない
  pageExtensions:
    process.env.NODE_ENV === "production"
      ? ["tsx", "ts"]
      : ["tsx", "ts", "dev.tsx", "dev.ts"],
  trailingSlash: true,
  images: { unoptimized: true },
  basePath: BASE_PATH,
};

export default nextConfig;
