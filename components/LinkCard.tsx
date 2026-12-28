import { fetchOgData } from "@/lib/ogImage";

export async function LinkCard({ url }: { url: string }) {
  const og = await fetchOgData(url);
  const domain = new URL(url).hostname;

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="mt-3 block w-full max-w-sm overflow-hidden rounded-xl border border-slate-200 transition hover:bg-slate-50"
    >
      {og?.image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={og.image} alt="" className="w-full" />
      )}
      <div className="p-3">
        <p className="line-clamp-2 text-sm font-semibold text-cyan-950">
          {og?.title ?? url}
        </p>
        <p className="mt-1 truncate text-xs text-slate-500">{domain}</p>
      </div>
    </a>
  );
}
