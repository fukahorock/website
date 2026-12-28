"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Header() {
  const pathname = usePathname();
  const isTop = pathname === "/";

  return (
    <header
      className={
        isTop
          ? "absolute inset-x-0 top-0 z-10"
          : "sticky top-0 z-10 border-b border-slate-200 bg-white"
      }
    >
      {isTop && (
        <div className="absolute inset-0 bg-cyan-900/70 mix-blend-multiply" />
      )}
      {/* 404など、ページ側が data-header-overlay を付けたときの上書き用（globals.css） */}
      <div className="header-tint absolute inset-0 hidden bg-cyan-900/70 mix-blend-multiply" />
      <div className="relative flex items-center justify-between gap-2 px-3 py-4 sm:gap-4 sm:px-6">
        <div className="flex min-w-0 items-baseline gap-3">
          <Link
            href="/"
            className={`font-title shrink-0 text-lg tracking-wide max-[360px]:text-base sm:text-xl ${
              isTop ? "text-white" : "text-cyan-950"
            }`}
          >
            rock54
          </Link>
          <span
            className={`hidden truncate text-xs sm:inline ${
              isTop ? "text-white/80" : "text-slate-500"
            }`}
          >
            まんが家・まんが原作者 フカホリユウキのWebサイト
          </span>
        </div>
        <nav
          className={`flex shrink-0 gap-1.5 text-xs max-[360px]:gap-1 max-[360px]:text-[11px] sm:gap-4 sm:text-sm ${
            isTop ? "text-white" : "text-slate-700"
          }`}
        >
          <Link href="/entry">日記</Link>
          <Link href="/works">仕事履歴</Link>
          <Link href="/books">本屋さん</Link>
          <Link href="/profile">自己紹介</Link>
          <Link href="/contact">連絡先</Link>
        </nav>
      </div>
    </header>
  );
}
