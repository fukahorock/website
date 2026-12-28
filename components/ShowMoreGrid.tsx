"use client";

import { useState, type ReactNode } from "react";
import { ChevronDownIcon } from "./icons";

export function ShowMoreGrid({
  items,
  limit,
  gridClassName,
}: {
  items: ReactNode[];
  limit: number;
  gridClassName: string;
}) {
  const [expanded, setExpanded] = useState(false);
  const visible = expanded ? items : items.slice(0, limit);
  const hiddenCount = items.length - limit;

  return (
    <>
      <div className={gridClassName}>{visible}</div>
      {!expanded && hiddenCount > 0 && (
        <div className="mt-6 flex justify-center">
          <button
            type="button"
            onClick={() => setExpanded(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-900 bg-cyan-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-cyan-700"
          >
            <ChevronDownIcon className="h-4 w-4 shrink-0" />
            続きを見る（他{hiddenCount}件）
          </button>
        </div>
      )}
    </>
  );
}
