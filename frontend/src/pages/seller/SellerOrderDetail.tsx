// ============================================================================
// Seller Order Detail page.
//
// Acts as the hub for the P0 export flow: shows order info, export
// readiness summary, and links out to the dedicated
// export-readiness / documents / dnk / tracking sub-pages (matching the
// routes required by the spec).
// ============================================================================

import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { DashboardLayout } from "../../components/Layout";
import {
  Badge,
  Button,
  Card,
  ErrorState,
  LoadingState,
  ProgressBar,
  SectionHeading,
  StatusPill,
  formatINR,
} from "../../components/ui";
import { orderApi } from "../../api/endpoints";
import { OrderDetail } from "../../api/types";

export default function SellerOrderDetail() {
  const { id } = useParams<{ id: string }>();
  const [detail, setDetail] = useState<OrderDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    if (!id) return;
    setIsLoading(true);
    setError(null);
    try {
      const data = await orderApi.getDetail(id);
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

  if (isLoading) {
    return (
      <DashboardLayout variant="seller">
        <LoadingState label="Loading order..." />
      </DashboardLayout>
    );
  }

  if (error || !detail) {
    return (
      <DashboardLayout variant="seller">
        <ErrorState message={error ?? "Order not found"} onRetry={load} />
      </DashboardLayout>
    );
  }

  const { order, product, buyer, readiness, documents, shipment } = detail;
  const readinessScore = readiness?.score ?? 0;
  const isFullyReady = readinessScore >= 100;
  const documentsGenerated = documents.length > 0;

  return (
    <DashboardLayout variant="seller">
      <SectionHeading
        title={order.id}
        subtitle={`Placed ${new Date(order.createdAt).toLocaleDateString("en-IN")}`}
        action={<StatusPill status={order.status} />}
      />

      <div className="grid lg:grid-cols-3 gap-6">
        <Card className="p-6 lg:col-span-2">
          <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wide">
            Order details
          </h3>
          <div className="flex gap-4 mt-4">
            {product && (
              <img
                src={product.images[0]}
                alt={product.name}
                className="h-20 w-20 rounded-lg object-cover bg-slate-100 shrink-0"
              />
            )}
            <div>
              <p className="font-medium text-ink-950">{product?.name}</p>
              <p className="text-sm text-slate-500 mt-0.5">
                Qty {order.quantity} &middot; {order.destinationCountry}
              </p>
              <p className="text-sm text-slate-500 mt-0.5">Buyer: {buyer?.name}</p>
            </div>
          </div>

          <dl className="grid grid-cols-2 gap-3 mt-5 text-sm border-t border-slate-100 pt-5">
            <div>
              <dt className="text-slate-400">Product price</dt>
              <dd className="text-ink-950 font-medium">{formatINR(order.productPrice)}</dd>
            </div>
            <div>
              <dt className="text-slate-400">Shipping estimate</dt>
              <dd className="text-ink-950 font-medium">{formatINR(order.shippingEstimate)}</dd>
            </div>
            <div>
              <dt className="text-slate-400">Platform fee</dt>
              <dd className="text-ink-950 font-medium">{formatINR(order.platformFee)}</dd>
            </div>
            <div>
              <dt className="text-slate-400">Total paid by buyer</dt>
              <dd className="text-ink-950 font-medium">{formatINR(order.totalAmount)}</dd>
            </div>
            <div>
              <dt className="text-slate-400">Seller earnings</dt>
              <dd className="text-brand-700 font-semibold">
                {formatINR(order.sellerEarnings)}
              </dd>
            </div>
          </dl>
          <p className="text-[11px] text-slate-400 mt-3">
            Transparent pricing &mdash; no hidden marketplace commission in
            this prototype.
          </p>
        </Card>

        <Card className="p-6">
          <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wide">
            Export Readiness
          </h3>
          <p className="text-3xl font-semibold text-ink-950 mt-3">{readinessScore}%</p>
          <div className="mt-3">
            <ProgressBar value={readinessScore} />
          </div>
          <p className="text-xs text-slate-400 mt-2">
            {isFullyReady
              ? "100% export ready"
              : `${readiness?.pendingActions.filter((a) => !a.complete).length ?? 0} step(s) remaining before this order can be exported`}
          </p>
          <Link to={`/seller/orders/${order.id}/export-readiness`}>
            <Button variant="outline" className="w-full mt-4">
              View Export Readiness
            </Button>
          </Link>
        </Card>
      </div>

      <div className="grid sm:grid-cols-3 gap-4 mt-6">
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <h4 className="font-medium text-ink-950">Documents</h4>
            <Badge tone={documentsGenerated ? "green" : "slate"}>
              {documentsGenerated ? "Generated" : "Not generated"}
            </Badge>
          </div>
          <p className="text-sm text-slate-500 mt-2">
            Simulated export documentation for this shipment.
          </p>
          <Link to={`/seller/orders/${order.id}/documents`}>
            <Button size="sm" variant="outline" className="mt-3 w-full">
              Manage Documents
            </Button>
          </Link>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <h4 className="font-medium text-ink-950">DNK Shipment</h4>
            <Badge tone={shipment ? "green" : "slate"}>
              {shipment ? shipment.shipmentStatus.replace("_", " ") : "Not created"}
            </Badge>
          </div>
          <p className="text-sm text-slate-500 mt-2">
            {shipment ? `PBE ${shipment.pbeNumber}` : "Select a DNK centre to create a shipment."}
          </p>
          <Link to={`/seller/orders/${order.id}/dnk`}>
            <Button size="sm" variant="outline" className="mt-3 w-full">
              {shipment ? "View Shipment" : "Select DNK Centre"}
            </Button>
          </Link>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <h4 className="font-medium text-ink-950">Tracking</h4>
            <Badge tone={shipment ? "blue" : "slate"}>
              {shipment ? "Available" : "Not started"}
            </Badge>
          </div>
          <p className="text-sm text-slate-500 mt-2">
            Follow this shipment&apos;s journey to the buyer.
          </p>
          {shipment ? (
            <Link to={`/seller/shipments/${shipment.id}`}>
              <Button size="sm" variant="outline" className="mt-3 w-full">
                View Tracking
              </Button>
            </Link>
          ) : (
            <Button size="sm" variant="outline" className="mt-3 w-full" disabled>
              View Tracking
            </Button>
          )}
        </Card>
      </div>
    </DashboardLayout>
  );
}
