// ============================================================================
// Seller Trust Profile page (buyer-facing).
// ============================================================================

import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { PublicLayout } from "../../components/Layout";
import { Card, ErrorState, LoadingState, SectionHeading } from "../../components/ui";
import { sellerApi } from "../../api/endpoints";
import { SellerProfile } from "../../api/types";

function TrustRow({ label, done }: { label: string; done: boolean }) {
  return (
    <div className="flex items-center justify-between rounded-lg border border-slate-200 px-4 py-3">
      <span className="text-sm font-medium text-ink-950">{label}</span>
      <span className={`text-sm font-medium ${done ? "text-brand-700" : "text-slate-400"}`}>
        {done ? "\u2713 Verified" : "\u25CB Pending"}
      </span>
    </div>
  );
}

export default function SellerTrustProfile() {
  const { id } = useParams<{ id: string }>();
  const [seller, setSeller] = useState<SellerProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    if (!id) return;
    setIsLoading(true);
    setError(null);
    try {
      const { seller } = await sellerApi.getById(id);
      setSeller(seller);
    } catch (err: any) {
      setError(err?.message ?? "Failed to load seller profile");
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
        <LoadingState label="Loading seller profile..." />
      </PublicLayout>
    );
  }

  if (error || !seller) {
    return (
      <PublicLayout>
        <ErrorState message={error ?? "Seller not found"} onRetry={load} />
      </PublicLayout>
    );
  }

  return (
    <PublicLayout>
      <div className="max-w-3xl mx-auto px-6 py-10">
        <SectionHeading
          title={seller.businessName}
          subtitle={seller.location}
        />

        <div className="bg-amber-50 border border-amber-200 text-amber-800 text-sm rounded-lg px-4 py-3 mb-6">
          These trust and verification values are <strong>demo / simulated</strong>{" "}
          for this prototype, not a live government verification result.
        </div>

        <Card className="p-6">
          <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-4">
            Trust Profile
          </h3>
          <div className="space-y-3">
            <TrustRow label="Verified Seller" done={seller.verificationStatus === "verified"} />
            <TrustRow label="Identity Verified" done={seller.verification.identityVerified} />
            <TrustRow
              label="Business Details Verified"
              done={seller.verification.businessDetailsVerified}
            />
            <TrustRow
              label="Origin Verified"
              done={seller.verification.productOriginDeclared}
            />
            <TrustRow label="Export Ready" done={seller.verification.exportEligible} />
          </div>

          <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t border-slate-100 text-center">
            <div>
              <p className="text-2xl font-semibold text-ink-950">{seller.totalOrders}</p>
              <p className="text-xs text-slate-400 mt-1">Previous orders</p>
            </div>
            <div>
              <p className="text-2xl font-semibold text-ink-950">
                {seller.successfulShipments}
              </p>
              <p className="text-xs text-slate-400 mt-1">Successful shipments</p>
            </div>
            <div>
              <p className="text-2xl font-semibold text-ink-950">{seller.sellerSince}</p>
              <p className="text-xs text-slate-400 mt-1">Seller since</p>
            </div>
          </div>
        </Card>

        {seller.bio && (
          <Card className="p-6 mt-6">
            <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-2">
              About
            </h3>
            <p className="text-sm text-slate-600">{seller.bio}</p>
          </Card>
        )}
      </div>
    </PublicLayout>
  );
}
