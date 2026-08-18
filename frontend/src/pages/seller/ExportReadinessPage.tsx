// ============================================================================
// Export Readiness page.
//
// Shows the breakdown across five categories and a plain-language list of
// pending actions the seller must complete before the order reaches 100%
// and becomes eligible for DNK submission.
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
        showToast("Export readiness is now 100% - ready for DNK submission", "success");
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
        subtitle={`Order ${id}`}
      />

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
          <div className="space-y-3">
            {remaining.map((action) => (
              <div
                key={action.id}
                className="flex items-start justify-between gap-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3"
              >
                <div>
                  <p className="text-sm font-medium text-amber-800">
                    {"\u26A0"} {action.label}
                  </p>
                  <p className="text-xs text-amber-700 mt-1">{action.description}</p>
                </div>
                <Button
                  size="sm"
                  onClick={() => handleComplete(action.id)}
                  disabled={completingId === action.id}
                >
                  {completingId === action.id ? "..." : "Complete"}
                </Button>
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
          <Button onClick={() => navigate(`/seller/orders/${id}/documents`)}>
            Continue to Export Documents
          </Button>
        )}
      </div>
    </DashboardLayout>
  );
}
