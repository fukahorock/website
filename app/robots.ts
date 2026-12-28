import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/ogp";
import { withBasePath } from "@/lib/basePath";

export const dynamic = "force-static";

// AIの「学習用」クローラー。通常の検索（Google・Bing）や、AI検索の引用用クローラー
// （OAI-SearchBot・PerplexityBotなど）は止めない。robots.txtは「お願い」なので、守らないクローラーには効かない
const AI_TRAINING_BOTS = [
  "GPTBot",
  "ClaudeBot",
  "anthropic-ai",
  "Google-Extended",
  "Applebot-Extended",
  "CCBot",
  "Bytespider",
  "Meta-ExternalAgent",
  "cohere-ai",
  "Diffbot",
  "ImagesiftBot",
  "Omgilibot",
];

export default function robots(): MetadataRoute.Robots {
  const isProdDomain = process.env.DEPLOY_TARGET === "production";
  return {
    rules: [
      {
        userAgent: "*",
        // 空のdisallowだと行が出力されず、次のグループ（AI学習用クローラーの拒否）と一続きに扱われて全体が拒否される。必ずallowを明示する
        ...(isProdDomain ? { allow: "/" } : { disallow: "/" }),
      },
      // 本番ドメインのときだけ、AI学習用クローラーを拒否する
      ...(isProdDomain ? [{ userAgent: AI_TRAINING_BOTS, disallow: "/" }] : []),
    ],
    // 本番ドメインのときだけサイトマップを知らせる
    sitemap: isProdDomain ? `${SITE_URL}${withBasePath("/sitemap.xml")}` : undefined,
  };
}
