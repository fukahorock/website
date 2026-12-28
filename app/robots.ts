import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/ogp";
import { withBasePath } from "@/lib/basePath";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  const isProdDomain = process.env.DEPLOY_TARGET === "production";
  return {
    rules: {
      userAgent: "*",
      disallow: isProdDomain ? [] : ["/"],
    },
    // 本番ドメインのときだけサイトマップを知らせる
    sitemap: isProdDomain ? `${SITE_URL}${withBasePath("/sitemap.xml")}` : undefined,
  };
}
