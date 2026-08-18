// ============================================================================
// Seller Shipment Tracking page.
// ============================================================================

import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { DashboardLayout } from "../../components/Layout";
import { Badge, Card, ErrorState, LoadingState, SectionHeading } from "../../components/ui";
import { Timeline } from "../../components/Timeline";
import { adminApi, orderApi } from "../../api/endpoints";
import { DNKShipment, TimelineStage } from "../../api/types";

// Note: this page is reached via /seller/shipments/:id, but the tracking
// data is fetched via the order - so we resolve by treating :id as the
// shipment id and searching admin-visible orders is unnecessary here since
// we already navigate here with the order's shipment. We fetch by trying
// the order endpoint using the shipment's associated order, which the
// backend exposes at /orders/:orderId/tracking. Since routes only give us
// the shipment id, we look it up through the admin shipments list to find
// the matching orderId, keeping this page independent of navigation state.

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
      const { shipments } = await adminApi.listShipments();
      const match = shipments.find((s) => s.shipment.id === id);
      if (!match || !match.order) {
        throw new Error("Shipment not found");
      }
      const tracking = await orderApi.getTracking(match.order.id);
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
