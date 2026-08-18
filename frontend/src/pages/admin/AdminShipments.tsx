// ============================================================================
// Admin Shipments list.
// ============================================================================

import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { DashboardLayout } from "../../components/Layout";
import {
  Badge,
  EmptyState,
  ErrorState,
  LoadingState,
  SectionHeading,
  StatusPill,
} from "../../components/ui";
import { adminApi } from "../../api/endpoints";
import { DNKShipment, Order } from "../../api/types";

interface ShipmentRow {
  shipment: DNKShipment;
  order?: Order;
  productName?: string;
  sellerName?: string;
}

export default function AdminShipments() {
  const [rows, setRows] = useState<ShipmentRow[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const { shipments } = await adminApi.listShipments();
      setRows(shipments);
    } catch (err: any) {
      setError(err?.message ?? "Failed to load shipments");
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
        title="DNK Shipments"
        subtitle="All simulated shipments created across the platform."
      />

      {isLoading && <LoadingState label="Loading shipments..." />}
      {!isLoading && error && <ErrorState message={error} onRetry={load} />}
      {!isLoading && !error && rows.length === 0 && (
        <EmptyState
          title="No shipments yet"
          description="Shipments will appear here once a seller creates a DNK shipment for an order."
        />
      )}

      {!isLoading && !error && rows.length > 0 && (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-slate-500">
                <th className="px-4 py-3 font-medium">Shipment ID</th>
                <th className="px-4 py-3 font-medium">Order</th>
                <th className="px-4 py-3 font-medium">Product</th>
                <th className="px-4 py-3 font-medium">Seller</th>
                <th className="px-4 py-3 font-medium">DNK</th>
                <th className="px-4 py-3 font-medium">Customs</th>
                <th className="px-4 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ shipment, order, productName, sellerName }) => (
                <tr
                  key={shipment.id}
                  className="border-b border-slate-100 last:border-0 hover:bg-slate-50"
                >
                  <td className="px-4 py-3 font-mono text-xs text-ink-950">
                    {shipment.id}
                  </td>
                  <td className="px-4 py-3">
                    {order && (
                      <Link
                        to={`/admin/orders/${order.id}`}
                        className="font-medium text-brand-700 hover:text-brand-800"
                      >
                        {order.id}
                      </Link>
                    )}
                  </td>
                  <td className="px-4 py-3 text-ink-950">{productName}</td>
                  <td className="px-4 py-3 text-slate-500">{sellerName}</td>
                  <td className="px-4 py-3 text-slate-500">{shipment.dnkLocation}</td>
                  <td className="px-4 py-3">
                    <Badge tone={shipment.customsStatus === "cleared" ? "green" : "amber"} className="capitalize">
                      {shipment.customsStatus}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <StatusPill status={shipment.shipmentStatus} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </DashboardLayout>
  );
}
