import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { withBasePath } from "@/lib/basePath";

export const metadata: Metadata = {
  title: "ページが見つかりません",
  robots: { index: false, follow: false },
};

// 404。背景は public/images/common/404.jpg（差し替えるだけで変わる）
export default function NotFound() {
  return (
    <div data-header-overlay className="relative flex min-h-svh items-center justify-center overflow-hidden px-4 py-20">
      <Image
        src={withBasePath("/images/common/404.jpg")}
        alt=""
        fill
        priority
        className="object-cover"
      />
      <div className="relative w-full max-w-sm rounded-3xl border border-white/40 bg-white/45 p-8 text-center shadow-[0_8px_32px_rgba(15,23,42,0.25)] backdrop-blur-xl backdrop-saturate-150">
        <h1 className="text-7xl font-bold tracking-widest text-cyan-800 sm:text-8xl">404</h1>
        <p className="mt-3 text-base tracking-wide text-slate-800">ページが見つかりません</p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Link
            href="/"
            className="rounded-lg border border-cyan-900 bg-cyan-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-cyan-700"
          >
            トップへ戻る
          </Link>
          <Link
            href="/entry"
            className="rounded-lg border border-cyan-900 bg-white/60 px-4 py-2 text-sm font-medium text-cyan-950 transition hover:bg-cyan-900 hover:text-white"
          >
            日記を読む
          </Link>
        </div>
      </div>
    </div>
  );
}
