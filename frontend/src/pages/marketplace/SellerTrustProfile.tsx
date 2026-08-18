// ============================================================================
// Seller Trust Profile page (buyer-facing).
//
// This is the structured "why you can trust this seller" page - not a
// generic blue checkmark. It answers the buyer's actual questions before
// checkout: is this seller real, is the product really from India, will
// this order actually enter an export workflow, and can I track it.
// ============================================================================

import React, { useEffect, useState } from "react";
import { PublicLayout } from "../../components/Layout";
import { useParams } from "react-router-dom";
import {
  Badge,
  Card,
  ErrorState,
  LoadingState,
  SectionHeading,
  VerificationRow,
} from "../../components/ui";
import { sellerApi } from "../../api/endpoints";
import { SellerProfile } from "../../api/types";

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

  const isVerified = seller.verificationStatus === "verified";

  return (
    <PublicLayout>
      <div className="max-w-3xl mx-auto px-6 py-10">
        <SectionHeading
          title={seller.businessName}
          subtitle={seller.location}
          action={
            isVerified ? (
              <Badge tone="green" className="text-sm px-3 py-1.5">
                {"\u2713"} Verified Artisan
              </Badge>
            ) : (
              <Badge tone="slate">Verification pending</Badge>
            )
          }
        />

        <div className="bg-amber-50 border border-amber-200 text-amber-800 text-sm rounded-lg px-4 py-3 mb-6">
          These trust and verification values are <strong>demo / simulated</strong>{" "}
          for this prototype, not a live government verification result.
        </div>

        <Card className="p-6">
          <div className="space-y-3">
            <VerificationRow
              label="Identity Verified"
              done={seller.verification.identityVerified}
            />
            <VerificationRow
              label="Business Details Verified"
              done={seller.verification.businessDetailsVerified}
            />
            <VerificationRow
              label="Product Origin Declared"
              done={seller.verification.productOriginDeclared}
              doneLabel="Declared"
            />
            <VerificationRow
              label="Export Ready"
              done={seller.verification.exportEligible}
              doneLabel="Ready"
            />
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

        <Card className="p-6 mt-6">
          <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-4">
            Product Origin
          </h3>
          <dl className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <dt className="text-slate-400">Location</dt>
              <dd className="text-ink-950 font-medium">{seller.location}</dd>
            </div>
            {seller.craftFocus && (
              <div>
                <dt className="text-slate-400">Craft</dt>
                <dd className="text-ink-950 font-medium">{seller.craftFocus}</dd>
              </div>
            )}
          </dl>
        </Card>

        <Card className="p-6 mt-6">
          <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-4">
            Export Credibility
          </h3>
          <ul className="space-y-2 text-sm text-ink-950">
            <li>{"\u2713"} DNK-enabled export workflow</li>
            <li>{"\u2713"} Shipment tracking available</li>
            <li>{"\u2713"} Export readiness supported for every order</li>
          </ul>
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
