// ============================================================================
// Admin Dashboard Overview.
// ============================================================================

import React, { useEffect, useState } from "react";
import { DashboardLayout } from "../../components/Layout";
import { Card, ErrorState, LoadingState, SectionHeading } from "../../components/ui";
import { adminApi } from "../../api/endpoints";

interface Overview {
  exportOrders: number;
  pendingDocuments: number;
  dnkShipments: number;
  customsPending: number;
  delivered: number;
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <Card className="p-5">
      <p className="text-sm text-slate-500">{label}</p>
      <p className="text-2xl font-semibold text-ink-950 mt-1">{value}</p>
    </Card>
  );
}

export default function AdminOverview() {
  const [overview, setOverview] = useState<Overview | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await adminApi.overview();
      setOverview(data);
    } catch (err: any) {
      setError(err?.message ?? "Failed to load overview");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <DashboardLayout variant="admin">
      <SectionHeading
        title="DNK Operator Dashboard"
        subtitle="Overview of export orders and shipments across the platform."
      />

      {isLoading && <LoadingState label="Loading overview..." />}
      {!isLoading && error && <ErrorState message={error} onRetry={load} />}

      {!isLoading && !error && overview && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <StatCard label="Export Orders" value={overview.exportOrders} />
          <StatCard label="Pending Documents" value={overview.pendingDocuments} />
          <StatCard label="DNK Shipments" value={overview.dnkShipments} />
          <StatCard label="Customs Pending" value={overview.customsPending} />
          <StatCard label="Delivered" value={overview.delivered} />
        </div>
      )}
    </DashboardLayout>
  );
}
