// ============================================================================
// Buyer Order Tracking page.
//
// Buyer-friendly framing - avoids customs terminology and translates the
// shipment's internal status into simple confirmation checkpoints, per the
// project brief ("buyer should NOT need to understand customs terminology").
// ============================================================================

import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { PublicLayout } from "../../components/Layout";
import {
  Card,
  ErrorState,
  LoadingState,
  SectionHeading,
  formatINR,
} from "../../components/ui";
import { orderApi } from "../../api/endpoints";
import { OrderDetail, TimelineStage } from "../../api/types";

// Maps the internal shipment stage index to a buyer-friendly checklist.
const BUYER_STEPS = [
  "Order confirmed",
  "Seller verified",
  "Export documents completed",
  "Shipment accepted by DNK",
  "Customs processing",
  "International transit",
  "Delivered",
];

export default function BuyerOrderTracking() {
  const { id } = useParams<{ id: string }>();
  const [detail, setDetail] = useState<OrderDetail | null>(null);
  const [timeline, setTimeline] = useState<TimelineStage[] | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    if (!id) return;
    setIsLoading(true);
    setError(null);
    try {
      const data = await orderApi.getDetail(id);
      setDetail(data);
      if (data.shipment) {
        const tracking = await orderApi.getTracking(id);
        setTimeline(tracking.timeline);
      }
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

  if (isLoading) {
    return (
      <PublicLayout>
        <LoadingState label="Loading your order..." />
      </PublicLayout>
    );
  }

  if (error || !detail) {
    return (
      <PublicLayout>
        <ErrorState message={error ?? "Order not found"} onRetry={load} />
      </PublicLayout>
    );
  }

  const { order, product, documents, shipment } = detail;

  const SHIPMENT_STAGE_ORDER = [
    "submitted",
    "parcel_accepted",
    "customs_processing",
    "international_transit",
    "delivered",
  ];

  const shipmentPastStage = (stage: string) => {
    if (!shipment) return false;
    const currentIdx = SHIPMENT_STAGE_ORDER.indexOf(shipment.shipmentStatus);
    const stageIdx = SHIPMENT_STAGE_ORDER.indexOf(stage);
    // Guard against an unrecognized status value (shouldn't happen given
    // the closed ShipmentStatus union, but avoids a false "-1 >= -1" match).
    if (currentIdx === -1 || stageIdx === -1) return false;
    return currentIdx >= stageIdx;
  };

  // Build buyer-friendly step completion flags based on the actual order
  // state, without exposing internal customs/documentation jargon.
  const stepsComplete = [
    true, // order confirmed - always true once an order exists
    true, // seller verified - sellers are always demo-verified in this MVP
    documents.length > 0,
    !!shipment,
    shipmentPastStage("customs_processing"),
    shipmentPastStage("international_transit"),
    shipmentPastStage("delivered"),
  ];

  // index of first incomplete step = current step
  const currentIndex = stepsComplete.findIndex((c) => !c);

  return (
    <PublicLayout>
      <div className="max-w-2xl mx-auto px-6 py-10">
        <SectionHeading title="Your Order" subtitle={order.id} />

        <Card className="p-6 flex items-center gap-4 mb-6">
          {product && (
            <img
              src={product.images[0]}
              alt={product.name}
              className="h-16 w-16 rounded-lg object-cover bg-slate-100"
            />
          )}
          <div>
            <p className="font-medium text-ink-950">{product?.name}</p>
            <p className="text-sm text-slate-500 mt-0.5">
              {formatINR(order.totalAmount)} &middot; Qty {order.quantity}
            </p>
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-4">
            Order Status
          </h3>
          <ul className="space-y-3">
            {BUYER_STEPS.map((label, idx) => {
              const complete = stepsComplete[idx];
              const isCurrent = idx === currentIndex;
              return (
                <li key={label} className="flex items-center gap-3">
                  <span
                    className={`h-6 w-6 rounded-full flex items-center justify-center text-xs shrink-0 ${
                      complete
                        ? "bg-brand-600 text-white"
                        : isCurrent
                        ? "bg-amber-500 text-white"
                        : "bg-slate-100 text-slate-400"
                    }`}
                  >
                    {complete ? "\u2713" : isCurrent ? "\u25CF" : "\u25CB"}
                  </span>
                  <span
                    className={`text-sm ${
                      complete || isCurrent
                        ? "text-ink-950 font-medium"
                        : "text-slate-400"
                    }`}
                  >
                    {label}
                  </span>
                </li>
              );
            })}
          </ul>

          {shipment && (
            <div className="mt-6 pt-6 border-t border-slate-100 text-sm">
              <p className="text-slate-500">
                Tracking ID: <span className="text-ink-950 font-medium">{shipment.trackingId}</span>
              </p>
            </div>
          )}
        </Card>
      </div>
    </PublicLayout>
  );
}
