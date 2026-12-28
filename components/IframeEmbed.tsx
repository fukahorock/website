// Googleマップ・YouTube共通。MDXでは style="..." の文字列記法がエラーになるため、
// src と title だけ受け取り、枠と比率はコンポーネント側で持つ。
export default function IframeEmbed({
  src,
  title,
  ratio = "16/9",
}: {
  src: string;
  title: string;
  ratio?: string;
}) {
  return (
    <div
      className="my-6 w-full overflow-hidden rounded"
      style={{ aspectRatio: ratio }}
    >
      <iframe
        src={src}
        title={title}
        className="h-full w-full border-0"
        loading="lazy"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
      />
    </div>
  );
}
