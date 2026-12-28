import type { Metadata } from "next";
import { LegacyRedirect } from "@/components/LegacyRedirect";

// 旧はてなブログのURL（/entry/top）。はてなでは「一番上に表示する記事」として使っていた。
// 新サイトでは、トップページ（/）へ転送する（記事は /entry/2024/12/17/top/ に残してある）
export const metadata: Metadata = { robots: { index: false, follow: true } };

export default function Page() {
  return <LegacyRedirect to="/" />;
}
