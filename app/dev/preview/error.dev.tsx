"use client";

// プレビュー中にMDXの書き方の誤りなどで落ちたとき、画面全体を壊さずに理由だけ見せる
export default function PreviewError({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div className="mx-auto max-w-2xl p-6">
      <p className="font-bold text-red-700">プレビューできません（書き方に誤りがあるかもしれません）</p>
      <pre className="mt-3 overflow-x-auto rounded bg-slate-100 p-3 text-xs whitespace-pre-wrap">
        {error.message}
      </pre>
      <button
        type="button"
        onClick={reset}
        className="mt-3 rounded border border-slate-300 px-3 py-1 text-sm"
      >
        もう一度試す
      </button>
    </div>
  );
}
