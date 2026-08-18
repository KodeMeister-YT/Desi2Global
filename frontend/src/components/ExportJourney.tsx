// ============================================================================
// ExportJourney
//
// Reusable horizontal stage pipeline that visually connects a seller's
// order to the eventual shipment - used on the landing page (generic,
// no active stage), the seller dashboard, the Export Readiness page, and
// buyer tracking. Deliberately simple: a row of labelled steps with the
// current one highlighted, not an animated/flashy diagram.
// ============================================================================

import React from "react";

export type JourneyStageKey =
  | "product"
  | "ai_listing"
  | "global_buyer"
  | "order"
  | "export_ready"
  | "documents"
  | "dnk"
  | "customs"
  | "transit"
  | "delivered";

const STAGE_LABELS: Record<JourneyStageKey, string> = {
  product: "Product",
  ai_listing: "AI Listing",
  global_buyer: "Global Buyer",
  order: "Order",
  export_ready: "Export Ready",
  documents: "Documents",
  dnk: "DNK",
  customs: "Customs",
  transit: "International Transit",
  delivered: "Delivered",
};

export const FULL_JOURNEY: JourneyStageKey[] = [
  "product",
  "ai_listing",
  "global_buyer",
  "order",
  "export_ready",
  "documents",
  "dnk",
  "customs",
  "transit",
  "delivered",
];

// Shorter version used on the landing page hero, matching the project
// brief's compact flow diagram.
export const SHORT_JOURNEY: JourneyStageKey[] = [
  "product",
  "ai_listing",
  "global_buyer",
  "export_ready",
  "dnk",
  "delivered",
];

export function ExportJourney({
  stages = FULL_JOURNEY,
  currentStage,
  orientation = "horizontal",
}: {
  stages?: JourneyStageKey[];
  currentStage?: JourneyStageKey;
  orientation?: "horizontal" | "vertical";
}) {
  const currentIndex = currentStage ? stages.indexOf(currentStage) : -1;

  if (orientation === "vertical") {
    return (
      <ol className="space-y-1">
        {stages.map((stage, idx) => {
          const isPast = currentIndex >= 0 && idx < currentIndex;
          const isCurrent = idx === currentIndex;
          return (
            <li key={stage} className="flex items-center gap-2">
              <span
                className={`h-2 w-2 rounded-full shrink-0 ${
                  isCurrent
                    ? "bg-brand-600"
                    : isPast
                    ? "bg-brand-300"
                    : "bg-slate-200"
                }`}
              />
              <span
                className={`text-xs ${
                  isCurrent
                    ? "text-ink-950 font-semibold"
                    : isPast
                    ? "text-slate-500"
                    : "text-slate-400"
                }`}
              >
                {STAGE_LABELS[stage]}
              </span>
            </li>
          );
        })}
      </ol>
    );
  }

  return (
    <div className="overflow-x-auto">
      <div className="flex items-center gap-2 min-w-max py-1">
        {stages.map((stage, idx) => {
          const isPast = currentIndex >= 0 && idx < currentIndex;
          const isCurrent = idx === currentIndex;
          return (
            <React.Fragment key={stage}>
              <div
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap border transition-colors ${
                  isCurrent
                    ? "bg-brand-600 text-white border-brand-600"
                    : isPast
                    ? "bg-brand-50 text-brand-700 border-brand-200"
                    : "bg-white text-slate-500 border-slate-200"
                }`}
              >
                {STAGE_LABELS[stage]}
              </div>
              {idx < stages.length - 1 && (
                <span className={isPast ? "text-brand-300" : "text-slate-300"}>
                  &rarr;
                </span>
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}
