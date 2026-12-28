import type { Metadata } from "next";
import { Noto_Sans_JP } from "next/font/google";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { DEFAULT_OGP, SITE_URL, ogpAbsoluteUrl } from "@/lib/ogp";
import { AUTHOR, SITE_DESCRIPTION } from "@/lib/siteInfo";
import { withBasePath } from "@/lib/basePath";
import "./globals.css";

const notoSansJP = Noto_Sans_JP({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-noto-sans-jp",
  display: "swap",
});

const isProdDomain = process.env.DEPLOY_TARGET === "production";

export const metadata: Metadata = {
  title: "rock54.net",
  description: SITE_DESCRIPTION,
  metadataBase: new URL(SITE_URL),
  openGraph: {
    siteName: "rock54.net",
    locale: "ja_JP",
    type: "website",
    images: [{ url: ogpAbsoluteUrl(DEFAULT_OGP), width: 1200, height: 630 }],
  },
  twitter: { card: "summary_large_image" },
  alternates: { types: { "application/rss+xml": withBasePath("/feed.xml") } },
  robots: isProdDomain ? undefined : { index: false, follow: false },
};

// 検索エンジン・AIに「誰のサイトか」を伝える構造化データ（JSON-LD）
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${SITE_URL}${withBasePath("/")}#author`,
      name: AUTHOR.name,
      alternateName: AUTHOR.alternateName,
      jobTitle: AUTHOR.jobTitle,
      description: AUTHOR.summary,
      url: `${SITE_URL}${withBasePath("/")}`,
      sameAs: AUTHOR.sameAs,
    },
    {
      "@type": "WebSite",
      name: "rock54.net",
      url: `${SITE_URL}${withBasePath("/")}`,
      inLanguage: "ja",
      author: { "@id": `${SITE_URL}${withBasePath("/")}#author` },
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja" className={notoSansJP.variable}>
      <body className="font-body bg-white text-slate-800">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />
        <Header />
        {children}
        <Footer />
      </body>
    </html>
  );
}
