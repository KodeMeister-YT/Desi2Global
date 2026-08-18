// ============================================================================
// Seller dashboard: summary cards + recent orders.
// ============================================================================

import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { DashboardLayout } from "../../components/Layout";
import {
  Card,
  ErrorState,
  LoadingState,
  ProgressBar,
  SectionHeading,
  StatusPill,
  formatINR,
} from "../../components/ui";
import { useAuth } from "../../context/AuthContext";
import { sellerApi } from "../../api/endpoints";
import { SellerDashboardSummary } from "../../api/types";

function StatCard({
  label,
  value,
  hint,
}: {
  label: string;
  value: React.ReactNode;
  hint?: string;
}) {
  return (
    <Card className="p-5">
      <p className="text-sm text-slate-500">{label}</p>
      <p className="text-2xl font-semibold text-ink-950 mt-1">{value}</p>
      {hint && <p className="text-xs text-slate-400 mt-1">{hint}</p>}
    </Card>
  );
}

export default function SellerDashboard() {
  const { sellerProfile } = useAuth();
  const [summary, setSummary] = useState<SellerDashboardSummary | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const load = async () => {
    if (!sellerProfile) return;
    setIsLoading(true);
    setError(null);
    try {
      const data = await sellerApi.dashboard(sellerProfile.id);
      setSummary(data);
    } catch (err: any) {
      setError(err?.message ?? "Failed to load dashboard");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sellerProfile?.id]);

  return (
    <DashboardLayout variant="seller">
      <SectionHeading
        title={`Welcome back, ${sellerProfile?.businessName ?? "Seller"}`}
        subtitle={sellerProfile?.location}
      />

      {isLoading && <LoadingState label="Loading dashboard..." />}
      {!isLoading && error && <ErrorState message={error} onRetry={load} />}

      {!isLoading && !error && summary && (
        <>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard label="Total Products" value={summary.totalProducts} />
            <StatCard label="Active Orders" value={summary.activeOrders} />
            <StatCard
              label="Successful Shipments"
              value={summary.successfulShipments}
            />
            <StatCard
              label="Pending Export Actions"
              value={summary.pendingExportActions}
              hint={summary.pendingExportActions > 0 ? "Needs your attention" : "All caught up"}
            />
          </div>

          <div className="grid lg:grid-cols-3 gap-6 mt-6">
            <Card className="p-6 lg:col-span-1">
              <p className="text-sm text-slate-500">Average Export Readiness</p>
              <p className="text-3xl font-semibold text-ink-950 mt-2">
                {summary.exportReadinessAvg}%
              </p>
              <div className="mt-3">
                <ProgressBar value={summary.exportReadinessAvg} />
              </div>
              <p className="text-xs text-slate-400 mt-3">
                Across all active international orders.
              </p>
            </Card>

            <Card className="p-6 lg:col-span-2">
              <SectionHeading
                title="Recent Orders"
                action={
                  <Link
                    to="/seller/orders"
                    className="text-sm font-medium text-brand-700 hover:text-brand-800"
                  >
                    View all
                  </Link>
                }
              />
              {summary.recentOrders.length === 0 ? (
                <p className="text-sm text-slate-500">
                  No orders yet. Once your products are published, orders
                  will appear here.
                </p>
              ) : (
                <div className="space-y-3">
                  {summary.recentOrders.map((order) => (
                    <Link
                      key={order.id}
                      to={`/seller/orders/${order.id}`}
                      className="flex items-center justify-between gap-4 rounded-lg border border-slate-200 px-4 py-3 hover:border-brand-300 hover:bg-brand-50/40 transition-colors"
                    >
                      <div>
                        <p className="text-sm font-medium text-ink-950">
                          {order.productName}
                        </p>
                        <p className="text-xs text-slate-400 mt-0.5">
                          {order.id} &middot; {order.destination}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium text-ink-950">
                          {formatINR(order.totalAmount)}
                        </p>
                        <div className="mt-1">
                          <StatusPill status={order.status} />
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </Card>
          </div>
        </>
      )}
    </DashboardLayout>
  );
}
