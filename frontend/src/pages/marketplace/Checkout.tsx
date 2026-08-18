// ============================================================================
// Buyer Checkout page.
//
// Payment is simulated - clicking "Place Order" always succeeds and
// generates a demo order ID. Shows a transparent pricing breakdown.
// ============================================================================

import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { PublicLayout } from "../../components/Layout";
import {
  Button,
  Card,
  ErrorState,
  LoadingState,
  SectionHeading,
  formatINR,
} from "../../components/ui";
import { marketplaceApi, orderApi } from "../../api/endpoints";
import { Product } from "../../api/types";
import { DEMO_BUYER_EMAIL, DEMO_BUYER_NAME, DEMO_BUYER_USER_ID } from "../../api/demoAccounts";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";

const COUNTRIES = [
  "United States",
  "United Kingdom",
  "Canada",
  "Australia",
  "Germany",
  "United Arab Emirates",
  "Singapore",
];

export default function Checkout() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [product, setProduct] = useState<Product | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isPlacing, setIsPlacing] = useState(false);

  const [name, setName] = useState(user?.role === "buyer" ? user.name : DEMO_BUYER_NAME);
  const [email, setEmail] = useState(
    user?.role === "buyer" ? user.email : DEMO_BUYER_EMAIL
  );
  const [country, setCountry] = useState("United States");
  const [address, setAddress] = useState("123 Main St, Austin, TX, USA");
  const [quantity, setQuantity] = useState(1);

  const load = async () => {
    if (!id) return;
    setIsLoading(true);
    setError(null);
    try {
      const { product } = await marketplaceApi.getProduct(id);
      setProduct(product);
    } catch (err: any) {
      setError(err?.message ?? "Failed to load product");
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
        <LoadingState label="Loading checkout..." />
      </PublicLayout>
    );
  }

  if (error || !product) {
    return (
      <PublicLayout>
        <ErrorState message={error ?? "Product not found"} onRetry={load} />
      </PublicLayout>
    );
  }

  const productPrice = product.price * quantity;
  const shippingEstimate = Math.round((500 + product.weight * quantity * 350) / 10) * 10;
  const platformFee = 50;
  const totalEstimate = productPrice + shippingEstimate + platformFee;
  const sellerEarnings = productPrice - platformFee;

  const handlePlaceOrder = async () => {
    if (!name || !email || !address) {
      showToast("Please fill in your name, email and address", "error");
      return;
    }
    setIsPlacing(true);
    try {
      const buyerId = user?.role === "buyer" ? user.id : DEMO_BUYER_USER_ID;
      const { order } = await orderApi.create({
        buyerId,
        productId: product.id,
        quantity,
        destinationCountry: country,
        buyerName: name,
        buyerEmail: email,
        buyerAddress: address,
      });
      showToast(`Order placed! ${order.id}`, "success");
      navigate(`/buyer/orders/${order.id}`);
    } catch (err: any) {
      showToast(err?.message ?? "Failed to place order", "error");
    } finally {
      setIsPlacing(false);
    }
  };

  return (
    <PublicLayout>
      <div className="max-w-4xl mx-auto px-6 py-10">
        <SectionHeading title="Checkout" subtitle={product.aiListing?.title ?? product.name} />

        <div className="grid md:grid-cols-3 gap-6">
          <Card className="p-6 md:col-span-2">
            <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-4">
              Shipping Details
            </h3>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-ink-950">Full name</label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-ink-950">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-ink-950">Country</label>
                <select
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                >
                  {COUNTRIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-sm font-medium text-ink-950">Address</label>
                <textarea
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  rows={2}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-ink-950">Quantity</label>
                <input
                  type="number"
                  min={1}
                  max={product.quantity}
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, Number(e.target.value)))}
                  className="mt-1 w-32 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-4">
              Order Summary
            </h3>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-slate-500">Product ({quantity}x)</dt>
                <dd className="text-ink-950">{formatINR(productPrice)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">International shipping</dt>
                <dd className="text-ink-950">{formatINR(shippingEstimate)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Platform fee</dt>
                <dd className="text-ink-950">{formatINR(platformFee)}</dd>
              </div>
              <div className="flex justify-between pt-2 border-t border-slate-100 font-semibold">
                <dt className="text-ink-950">Total</dt>
                <dd className="text-ink-950">{formatINR(totalEstimate)}</dd>
              </div>
            </dl>

            <p className="text-[11px] text-slate-400 mt-3">
              Transparent pricing &mdash; no hidden marketplace commission in
              this prototype.
            </p>

            <div className="mt-4 pt-4 border-t border-slate-100 text-xs text-slate-500 space-y-1">
              <p className="font-medium text-slate-600">Seller earnings</p>
              <div className="flex justify-between">
                <span>Product value</span>
                <span>{formatINR(productPrice)}</span>
              </div>
              <div className="flex justify-between">
                <span>Platform fee</span>
                <span>-{formatINR(platformFee)}</span>
              </div>
              <div className="flex justify-between font-medium text-slate-700">
                <span>Seller receives</span>
                <span>{formatINR(sellerEarnings)}</span>
              </div>
            </div>

            <Button
              className="w-full mt-6"
              size="lg"
              onClick={handlePlaceOrder}
              disabled={isPlacing}
            >
              {isPlacing ? "Placing order..." : "Place Order"}
            </Button>
            <p className="text-[11px] text-slate-400 mt-2 text-center">
              Payment is simulated for this prototype.
            </p>
          </Card>
        </div>
      </div>
    </PublicLayout>
  );
}
