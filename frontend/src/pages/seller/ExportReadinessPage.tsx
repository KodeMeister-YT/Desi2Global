// ============================================================================
// Export Readiness page.
//
// Shows the breakdown across five categories and a plain-language list of
// pending actions the seller must complete before the order reaches 100%
// and is ready to move on to export documentation and DNK selection.
// ============================================================================

import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { DashboardLayout } from "../../components/Layout";
import {
  Badge,
  Button,
  Card,
  ErrorState,
  LoadingState,
  ProgressBar,
  SectionHeading,
} from "../../components/ui";
import { ExportJourney } from "../../components/ExportJourney";
import { orderApi } from "../../api/endpoints";
import { ExportReadiness } from "../../api/types";
import { useToast } from "../../context/ToastContext";

const categoryOrder: (keyof ExportReadiness["breakdown"])[] = [
  "sellerInfo",
  "productInfo",
  "shippingInfo",
  "documentation",
  "destinationRequirements",
];

export default function ExportReadinessPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [readiness, setReadiness] = useState<ExportReadiness | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [completingId, setCompletingId] = useState<string | null>(null);

  const load = async () => {
    if (!id) return;
    setIsLoading(true);
    setError(null);
    try {
      const { readiness } = await orderApi.getReadiness(id);
      setReadiness(readiness);
    } catch (err: any) {
      setError(err?.message ?? "Failed to load export readiness");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleComplete = async (actionId: string) => {
    if (!id) return;
    setCompletingId(actionId);
    try {
      const { readiness } = await orderApi.completeAction(id, actionId);
      setReadiness(readiness);
      if (readiness.score >= 100) {
        showToast("Export readiness is now 100% - ready for export documentation", "success");
      } else {
        showToast("Step completed", "success");
      }
    } catch (err: any) {
      showToast(err?.message ?? "Failed to complete step", "error");
    } finally {
      setCompletingId(null);
    }
  };

  if (isLoading) {
    return (
      <DashboardLayout variant="seller">
        <LoadingState label="Loading export readiness..." />
      </DashboardLayout>
    );
  }

  if (error || !readiness) {
    return (
      <DashboardLayout variant="seller">
        <ErrorState message={error ?? "Not found"} onRetry={load} />
      </DashboardLayout>
    );
  }

  const remaining = readiness.pendingActions.filter((a) => !a.complete);
  const isReady = readiness.score >= 100;

  return (
    <DashboardLayout variant="seller">
      <SectionHeading
        title="Export Readiness"
        subtitle={`Order ${id} \u2014 turning this order into a guided export workflow`}
      />

      <Card className="p-4 mb-6 bg-slate-50 border-slate-200">
        <ExportJourney
          currentStage={isReady ? "documents" : "export_ready"}
          stages={["order", "export_ready", "documents", "dnk", "customs", "transit", "delivered"]}
        />
      </Card>

      <div className="rounded-lg bg-brand-50 border border-brand-200 text-brand-800 text-sm px-4 py-3 mb-6">
        <strong>First time exporting?</strong> Don&apos;t worry &mdash; this
        page walks you through exactly what&apos;s left, in plain language.
      </div>

      <Card className={`p-6 ${isReady ? "border-brand-300" : ""}`}>
        <div className="flex items-end justify-between flex-wrap gap-3">
          <div>
            <p className="text-4xl font-semibold text-ink-950">{readiness.score}%</p>
            <p className="text-sm text-slate-500 mt-1">
              {isReady
                ? "All requirements complete. This order can now be exported."
                : `${remaining.length} step${remaining.length === 1 ? "" : "s"} remaining before this order can be exported.`}
            </p>
          </div>
          {isReady && (
            <Badge tone="green" className="text-sm px-3 py-1.5">
              {"\u2713"} 100% EXPORT READY
            </Badge>
          )}
        </div>
        <div className="mt-4">
          <ProgressBar value={readiness.score} />
        </div>

        <div className="grid sm:grid-cols-2 gap-3 mt-6">
          {categoryOrder.map((key) => {
            const cat = readiness.breakdown[key];
            return (
              <div
                key={key}
                className="flex items-center justify-between rounded-lg border border-slate-200 px-4 py-3"
              >
                <span className="text-sm font-medium text-ink-950">{cat.label}</span>
                <Badge tone={cat.complete ? "green" : "amber"}>
                  {cat.score}% {cat.complete ? "\u2713" : "\u26A0"}
                </Badge>
              </div>
            );
          })}
        </div>
      </Card>

      <Card className="p-6 mt-6">
        <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-4">
          What&apos;s missing
        </h3>
        {remaining.length === 0 ? (
          <p className="text-sm text-brand-700 font-medium">
            {"\u2713"} Nothing left to complete. This order is ready to move to
            export documentation.
          </p>
        ) : (
          <div className="space-y-4">
            {remaining.map((action) => (
              <div
                key={action.id}
                className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-4"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-amber-800">
                      {"\u26A0"} {action.label.toUpperCase()}
                    </p>
                    <p className="text-sm text-amber-800 mt-2">
                      <span className="font-medium">Status:</span> {action.description}
                    </p>
                    <p className="text-xs text-amber-700 mt-2">
                      <span className="font-medium">Why it matters:</span>{" "}
                      {action.whyItMatters}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    onClick={() => handleComplete(action.id)}
                    disabled={completingId === action.id}
                    className="shrink-0"
                  >
                    {completingId === action.id ? "..." : "Complete"}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      <div className="flex items-center justify-between mt-6">
        <Link to={`/seller/orders/${id}`} className="text-sm text-slate-500 hover:text-ink-950">
          &larr; Back to order
        </Link>
        {isReady && (
          <div className="flex gap-3">
            <Button variant="outline" onClick={() => navigate(`/seller/orders/${id}/dnk`)}>
              Select DNK
            </Button>
            <Button onClick={() => navigate(`/seller/orders/${id}/documents`)}>
              Generate Documents
            </Button>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
