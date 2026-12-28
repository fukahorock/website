// サイトと作者の基本情報。llms.txt・構造化データ（JSON-LD）・metadataで共通に使う。
// プロフィールの文章を変えたら、ここも合わせて直す。
export const AUTHOR = {
  name: "フカホリユウキ",
  alternateName: ["Yu-ki Fukahori", "fukahorock"],
  jobTitle: "まんが原作者・まんが家・広告まんがディレクター",
  summary:
    "まんが原作者、まんが家、広告まんがディレクター。ネーム原作・構成など、ネームをメインにした仕事をしている。児童向け、少年誌、青年誌まで対応。長崎市在住で、打ち合わせはリモート。",
  award: "2012年 第71回 小学館新人コミック大賞 児童部門入選",
  sameAs: [
    "https://x.com/fukahorock",
    "https://www.instagram.com/fukahorock/",
    "https://fukahorock.fanbox.cc",
    "https://www.amazon.co.jp/stores/author/B0H2BKH6SM",
  ],
} as const;

export const SITE_DESCRIPTION =
  "まんが原作者・まんが家 フカホリユウキの公式サイト。代表作『マネーウルフ』（週刊コロコロコミック／原作。第3話まで無料で読めます）。仕事履歴、作品、日記（旅行記など）。";
