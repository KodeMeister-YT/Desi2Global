// ============================================================================
// Shared shipment tracking timeline component. Used by seller tracking page
// and buyer tracking page (each wraps it with different framing/copy).
// ============================================================================

import React from "react";
import { TimelineStage } from "../api/types";
import { formatDate } from "./ui";

export function Timeline({ stages }: { stages: TimelineStage[] }) {
  return (
    <ol className="relative">
      {stages.map((stage, idx) => {
        const isLast = idx === stages.length - 1;
        return (
          <li key={stage.status} className="relative pb-8 last:pb-0">
            {!isLast && (
              <span
                className={`absolute left-[11px] top-6 -bottom-2 w-0.5 ${
                  stage.complete ? "bg-brand-500" : "bg-slate-200"
                }`}
              />
            )}
            <div className="flex gap-4">
              <span
                className={`relative z-10 flex h-6 w-6 items-center justify-center rounded-full text-xs shrink-0 ${
                  stage.current
                    ? "bg-brand-600 text-white ring-4 ring-brand-100"
                    : stage.complete
                    ? "bg-brand-600 text-white"
                    : "bg-white border-2 border-slate-300 text-transparent"
                }`}
              >
                {stage.complete && !stage.current ? "\u2713" : ""}
              </span>
              <div className="flex-1 -mt-0.5">
                <p
                  className={`text-sm font-medium ${
                    stage.complete ? "text-ink-950" : "text-slate-400"
                  }`}
                >
                  {stage.status}
                </p>
                {stage.complete && (
                  <div className="mt-1 text-xs text-slate-500 space-y-0.5">
                    {stage.location && <p>{stage.location}</p>}
                    {stage.timestamp && <p>{formatDate(stage.timestamp)}</p>}
                    <p className="text-slate-400">{stage.description}</p>
                  </div>
                )}
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
