// ============================================================================
// Seller Shipment Tracking page.
// ============================================================================

import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { DashboardLayout } from "../../components/Layout";
import { Badge, Card, ErrorState, LoadingState, SectionHeading } from "../../components/ui";
import { Timeline } from "../../components/Timeline";
import { shipmentApi } from "../../api/endpoints";
import { DNKShipment, TimelineStage } from "../../api/types";

// Reached via /seller/shipments/:id. Fetches directly from the
// shipment-scoped tracking endpoint (GET /api/shipments/:id/tracking)
// rather than the admin-only shipments listing, so this page only ever
// sees the one shipment it's asking about.

export default function ShipmentTrackingPage() {
  const { id } = useParams<{ id: string }>();
  const [shipment, setShipment] = useState<DNKShipment | null>(null);
  const [timeline, setTimeline] = useState<TimelineStage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    if (!id) return;
    setIsLoading(true);
    setError(null);
    try {
      const tracking = await shipmentApi.getTracking(id);
      setShipment(tracking.shipment);
      setTimeline(tracking.timeline);
    } catch (err: any) {
      setError(err?.message ?? "Failed to load tracking");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (isLoading) {
    return (
      <DashboardLayout variant="seller">
        <LoadingState label="Loading tracking..." />
      </DashboardLayout>
    );
  }

  if (error || !shipment) {
    return (
      <DashboardLayout variant="seller">
        <ErrorState message={error ?? "Not found"} onRetry={load} />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout variant="seller">
      <SectionHeading
        title="Shipment Tracking"
        subtitle={`Tracking ID: ${shipment.trackingId}`}
        action={<Badge tone="blue">PBE {shipment.pbeNumber}</Badge>}
      />

      <Card className="p-6 max-w-2xl">
        <Timeline stages={timeline} />
      </Card>
    </DashboardLayout>
  );
}
