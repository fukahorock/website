import type { ReactNode } from "react";

export function Copyright({ children }: { children: ReactNode }) {
  return <p className="mt-2 text-[11px] text-slate-400">{children}</p>;
}
