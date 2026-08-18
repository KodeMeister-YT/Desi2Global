// ============================================================================
// Buyer Orders list.
// ============================================================================

import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { PublicLayout } from "../../components/Layout";
import {
  Card,
  EmptyState,
  ErrorState,
  LoadingState,
  SectionHeading,
  StatusPill,
  formatINR,
} from "../../components/ui";
import { orderApi } from "../../api/endpoints";
import { OrderDetail } from "../../api/types";
import { DEMO_BUYER_USER_ID } from "../../api/demoAccounts";
import { useAuth } from "../../context/AuthContext";

export default function BuyerOrders() {
  const { user } = useAuth();
  const buyerId = user?.role === "buyer" ? user.id : DEMO_BUYER_USER_ID;
  const [orders, setOrders] = useState<OrderDetail[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const { orders } = await orderApi.listByBuyer(buyerId);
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
  }, [buyerId]);

  return (
    <PublicLayout>
      <div className="max-w-4xl mx-auto px-6 py-10">
        <SectionHeading title="My Orders" subtitle="Track your international purchases." />

        {isLoading && <LoadingState label="Loading orders..." />}
        {!isLoading && error && <ErrorState message={error} onRetry={load} />}
        {!isLoading && !error && orders.length === 0 && (
          <EmptyState
            title="No orders yet"
            description="Once you place an order in the marketplace, it will show up here."
          />
        )}

        {!isLoading && !error && orders.length > 0 && (
          <div className="space-y-4">
            {orders.map(({ order, product }) => (
              <Link key={order.id} to={`/buyer/orders/${order.id}`}>
                <Card className="p-5 flex items-center gap-4 hover:border-brand-300 transition-colors">
                  {product && (
                    <img
                      src={product.images[0]}
                      alt={product.name}
                      className="h-16 w-16 rounded-lg object-cover bg-slate-100 shrink-0"
                    />
                  )}
                  <div className="flex-1">
                    <p className="font-medium text-ink-950 text-sm">{product?.name}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{order.id}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-ink-950">
                      {formatINR(order.totalAmount)}
                    </p>
                    <div className="mt-1">
                      <StatusPill status={order.status} />
                    </div>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </PublicLayout>
  );
}
