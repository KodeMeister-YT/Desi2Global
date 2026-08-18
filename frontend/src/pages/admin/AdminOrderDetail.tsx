// ============================================================================
// Admin Order Detail page.
//
// Lets the DNK operator inspect an order end-to-end and advance the
// simulated shipment status, allowing the full flow to be demonstrated
// during judging.
// ============================================================================

import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { DashboardLayout } from "../../components/Layout";
import {
  Badge,
  Button,
  Card,
  ErrorState,
  LoadingState,
  SectionHeading,
  StatusPill,
  formatINR,
} from "../../components/ui";
import { Timeline } from "../../components/Timeline";
import { adminApi } from "../../api/endpoints";
import { OrderDetail, ShipmentStatus, TimelineStage } from "../../api/types";
import { useToast } from "../../context/ToastContext";

const ADVANCE_STEPS: { status: ShipmentStatus; label: string }[] = [
  { status: "parcel_accepted", label: "Mark Parcel Accepted" },
  { status: "customs_processing", label: "Mark Customs Processing" },
  { status: "international_transit", label: "Mark International Transit" },
  { status: "delivered", label: "Mark Delivered" },
];

export default function AdminOrderDetail() {
  const { id } = useParams<{ id: string }>();
  const { showToast } = useToast();
  const [detail, setDetail] = useState<(OrderDetail & { timeline: TimelineStage[] }) | null>(
    null
  );
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isAdvancing, setIsAdvancing] = useState<ShipmentStatus | null>(null);

  const load = async () => {
    if (!id) return;
    setIsLoading(true);
    setError(null);
    try {
      const data = await adminApi.getOrder(id);
      setDetail(data);
    } catch (err: any) {
      setError(err?.message ?? "Failed to load order");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleAdvance = async (status: ShipmentStatus) => {
    if (!detail?.shipment) return;
    setIsAdvancing(status);
    try {
      await adminApi.advanceShipment(detail.shipment.id, status);
      showToast(`Shipment status updated to ${status.replace("_", " ")}`, "success");
      await load();
    } catch (err: any) {
      showToast(err?.message ?? "Failed to update status", "error");
    } finally {
      setIsAdvancing(null);
    }
  };

  if (isLoading) {
    return (
      <DashboardLayout variant="admin">
        <LoadingState label="Loading order..." />
      </DashboardLayout>
    );
  }

  if (error || !detail) {
    return (
      <DashboardLayout variant="admin">
        <ErrorState message={error ?? "Order not found"} onRetry={load} />
      </DashboardLayout>
    );
  }

  const { order, product, seller, buyer, documents, shipment, timeline } = detail;
  const nextStepIndex = shipment
    ? ADVANCE_STEPS.findIndex((s) => s.status === shipment.shipmentStatus) + 1
    : -1;
  const nextStep = nextStepIndex >= 0 ? ADVANCE_STEPS[nextStepIndex] : undefined;

  return (
    <DashboardLayout variant="admin">
      <SectionHeading
        title={order.id}
        subtitle={`${product?.name ?? ""}`}
        action={<StatusPill status={order.status} />}
      />

      <div className="grid lg:grid-cols-2 gap-6">
        <Card className="p-6">
          <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-4">
            Order Info
          </h3>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-slate-500">Seller</dt>
              <dd className="text-ink-950 font-medium">{seller?.businessName}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Product</dt>
              <dd className="text-ink-950 font-medium">{product?.name}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Buyer</dt>
              <dd className="text-ink-950 font-medium">{buyer?.name}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Destination</dt>
              <dd className="text-ink-950 font-medium">{order.destinationCountry}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Order value</dt>
              <dd className="text-ink-950 font-medium">{formatINR(order.totalAmount)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Documents</dt>
              <dd className="text-ink-950 font-medium">
                {documents.length > 0 ? `${documents.length} generated` : "Not generated"}
              </dd>
            </div>
          </dl>

          {shipment && (
            <div className="mt-5 pt-5 border-t border-slate-100">
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-sm font-semibold text-slate-500 uppercase tracking-wide">
                  Shipment
                </h4>
                <Badge tone="blue">Simulation / Prototype</Badge>
              </div>
              <dl className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <dt className="text-slate-500">Shipment ID</dt>
                  <dd className="text-ink-950 font-mono">{shipment.id}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-500">PBE Number</dt>
                  <dd className="text-ink-950 font-mono">{shipment.pbeNumber}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-500">DNK</dt>
                  <dd className="text-ink-950">{shipment.dnkLocation}</dd>
                </div>
              </dl>

              <div className="flex flex-wrap gap-2 mt-4">
                {ADVANCE_STEPS.map((step) => {
                  // The backend only allows advancing exactly one stage at a
                  // time (no skipping, no going backward), so only the
                  // immediate next stage button should be clickable.
                  const isNextStep = step.status === nextStep?.status;
                  return (
                    <Button
                      key={step.status}
                      size="sm"
                      variant={isNextStep ? "primary" : "outline"}
                      disabled={!isNextStep || isAdvancing !== null}
                      onClick={() => handleAdvance(step.status)}
                    >
                      {isAdvancing === step.status ? "Updating..." : step.label}
                    </Button>
                  );
                })}
              </div>
              {!nextStep && (
                <p className="text-xs text-slate-400 mt-3">
                  This shipment has completed all stages.
                </p>
              )}
            </div>
          )}
        </Card>

        <Card className="p-6">
          <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-4">
            Tracking Timeline
          </h3>
          {timeline.length > 0 ? (
            <Timeline stages={timeline} />
          ) : (
            <p className="text-sm text-slate-500">
              No shipment created for this order yet.
            </p>
          )}
        </Card>
      </div>
    </DashboardLayout>
  );
}
