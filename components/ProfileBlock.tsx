import Image from "next/image";
import { withBasePath } from "@/lib/basePath";

export function ProfileBlock({
  name = "フカホリユウキ",
  tagline = "まんが家、マンガ原作者。",
  nameAs: NameTag = "p",
}: {
  name?: string;
  tagline?: string;
  // 記事詳細では記事タイトルを入れるため、見出し（h2）として出せる
  nameAs?: "p" | "h2";
}) {
  return (
    <div className="flex items-center gap-4">
      <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full shadow">
        <Image
          src={withBasePath("/images/common/profile.png")}
          alt="フカホリユウキのプロフィール画像"
          fill
          className="object-cover"
        />
      </div>
      <div>
        <NameTag className="text-lg font-bold">{name}</NameTag>
        <p className="text-sm text-slate-600">{tagline}</p>
      </div>
    </div>
  );
}
