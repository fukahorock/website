import Image from "next/image";
import { withBasePath } from "@/lib/basePath";

export function PageHero({ title }: { title: string }) {
  return (
    <div className="relative h-56 w-full overflow-hidden sm:h-64 md:h-80">
      <Image
        src={withBasePath("/images/common/hero-background.jpg")}
        alt=""
        fill
        className="object-cover object-bottom"
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(to bottom, transparent 0%, transparent 55%, #ffffff 100%)",
        }}
      />
      <div className="absolute inset-0 flex items-center justify-center px-4 pb-10">
        <h1 className="text-center text-2xl font-bold tracking-wide text-white [text-shadow:0_2px_10px_rgba(0,0,0,0.5)]">
          {title}
        </h1>
      </div>
    </div>
  );
}
