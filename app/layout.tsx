import type { Metadata } from "next";
import { Noto_Sans_JP } from "next/font/google";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { DEFAULT_OGP, SITE_URL, ogpAbsoluteUrl } from "@/lib/ogp";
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
  description: "rock54のブログ",
  metadataBase: new URL(SITE_URL),
  openGraph: {
    siteName: "rock54.net",
    locale: "ja_JP",
    type: "website",
    images: [{ url: ogpAbsoluteUrl(DEFAULT_OGP), width: 1200, height: 630 }],
  },
  twitter: { card: "summary_large_image" },
  robots: isProdDomain ? undefined : { index: false, follow: false },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja" className={notoSansJP.variable}>
      <body className="font-body bg-white text-slate-800">
        <Header />
        {children}
        <Footer />
      </body>
    </html>
  );
}
