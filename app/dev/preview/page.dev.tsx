import { EntryView } from "@/components/EntryView";
import { readDraft } from "@/lib/editorServer";

// 記事エディタ（/dev/editor）のプレビュー。エディタが書き出した下書き（.editor/draft.json）を、
// 公開用の記事ページと同じ EntryView で描画する。開発時だけ見える。
export const metadata = { title: "記事プレビュー" };

export default function EditorPreviewPage() {
  // 開発サーバーは、リクエストのたびに描き直す（?t=... は、ブラウザに再読み込みさせるためだけの目印）
  const d = readDraft();
  return (
    <EntryView
      title={d.title || "（タイトル未入力）"}
      date={d.date}
      tags={d.tags}
      content={d.content}
    />
  );
}
