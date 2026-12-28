import type { Metadata } from "next";
import { LegacyRedirect } from "@/components/LegacyRedirect";

// 旧はてなブログのURL（/entry/20250614_1kan_event）。新URLへ転送する（記事移行仕様書）
export const metadata: Metadata = { robots: { index: false, follow: true } };

export default function Page() {
  return <LegacyRedirect to="/entry/2025/05/20/20250614_1kan_event/" />;
}
