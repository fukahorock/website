import type { ReactNode } from "react";
import { GlobeIcon, BookIcon, ShopIcon } from "./icons";

// ボタンの種類が増えたらここにアイコンを追加する
const ICONS = {
  official: GlobeIcon, // 作品公式サイト（掲載誌・媒体の公式ページ）
  viewer: BookIcon, // 作品を見る（作品単体のビューアー）
  store: ShopIcon, // ストアで買う（Amazon以外の電子書店など）
} as const;

export function ActionButton({
  type,
  href,
  children,
}: {
  type: keyof typeof ICONS;
  href: string;
  children: ReactNode;
}) {
  const Icon = ICONS[type];
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="mr-2 mb-2 inline-flex items-center gap-1.5 rounded-lg border border-cyan-900 bg-cyan-900 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-cyan-700"
    >
      <Icon className="h-3.5 w-3.5 shrink-0" />
      {children}
    </a>
  );
}
