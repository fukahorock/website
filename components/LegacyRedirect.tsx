import { withBasePath } from "@/lib/basePath";

// 旧はてなブログのURL（日付の形でない記事URL）から、新しいURLへ転送するページ。
// GitHub Pagesはサーバー側の転送ができないので、meta refresh（0秒）で飛ばし、
// 飛ばない環境のためにリンクも出す。検索エンジンには出さない（noindex）。
export function LegacyRedirect({ to }: { to: string }) {
  const href = withBasePath(to);
  return (
    <div className="mx-auto max-w-2xl px-3 py-16 text-sm">
      <meta httpEquiv="refresh" content={`0; url=${href}`} />
      <p>
        この記事は移動しました。自動で移動しない場合は、
        <a href={href} className="text-cyan-800 underline hover:text-cyan-600">
          こちら
        </a>
        をクリックしてください。
      </p>
    </div>
  );
}
