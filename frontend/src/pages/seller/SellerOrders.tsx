// ============================================================================
// Seller Orders list.
// ============================================================================

import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { DashboardLayout } from "../../components/Layout";
import {
  EmptyState,
  ErrorState,
  LoadingState,
  SectionHeading,
  StatusPill,
  formatINR,
} from "../../components/ui";
import { useAuth } from "../../context/AuthContext";
import { orderApi } from "../../api/endpoints";
import { OrderDetail } from "../../api/types";

export default function SellerOrders() {
  const { sellerProfile } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState<OrderDetail[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    if (!sellerProfile) return;
    setIsLoading(true);
    setError(null);
    try {
      const { orders } = await orderApi.listBySeller(sellerProfile.id);
      setOrders(orders);
    } catch (err: any) {
      setError(err?.message ?? "Failed to load orders");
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
        title="Orders"
        subtitle="International orders for your products and their export status."
      />

      {isLoading && <LoadingState label="Loading orders..." />}
      {!isLoading && error && <ErrorState message={error} onRetry={load} />}

      {!isLoading && !error && orders.length === 0 && (
        <EmptyState
          title="No orders yet"
          description="Once a buyer purchases one of your published products, it will appear here."
        />
      )}

      {!isLoading && !error && orders.length > 0 && (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-slate-500">
                <th className="px-4 py-3 font-medium">Order ID</th>
                <th className="px-4 py-3 font-medium">Product</th>
                <th className="px-4 py-3 font-medium">Buyer</th>
                <th className="px-4 py-3 font-medium">Destination</th>
                <th className="px-4 py-3 font-medium">Order Value</th>
                <th className="px-4 py-3 font-medium">Export Readiness</th>
                <th className="px-4 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.map(({ order, product, buyer, readiness }) => (
                <tr
                  key={order.id}
                  className="border-b border-slate-100 last:border-0 hover:bg-slate-50 cursor-pointer"
                  onClick={() => navigate(`/seller/orders/${order.id}`)}
                >
                  <td className="px-4 py-3">
                    <Link
                      to={`/seller/orders/${order.id}`}
                      className="font-medium text-brand-700 hover:text-brand-800"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {order.id}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-ink-950">{product?.name}</td>
                  <td className="px-4 py-3 text-slate-500">{buyer?.name}</td>
                  <td className="px-4 py-3 text-slate-500">{order.destinationCountry}</td>
                  <td className="px-4 py-3 font-medium text-ink-950">
                    {formatINR(order.totalAmount)}
                  </td>
                  <td className="px-4 py-3 text-slate-500">
                    {readiness?.score ?? 0}%
                  </td>
                  <td className="px-4 py-3">
                    <StatusPill status={order.status} />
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
