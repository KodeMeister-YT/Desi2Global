// ============================================================================
// Seller verification workflow. Simulated - clearly labelled as a demo
// verification state, not real government/KYC verification.
// ============================================================================

import React, { useState } from "react";
import { DashboardLayout } from "../../components/Layout";
import { Button, Card, SectionHeading, VerificationRow } from "../../components/ui";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { sellerApi } from "../../api/endpoints";

export default function SellerVerification() {
  const { sellerProfile, refreshSellerProfile } = useAuth();
  const { showToast } = useToast();
  const [isVerifying, setIsVerifying] = useState(false);

  const handleVerify = async () => {
    if (!sellerProfile) return;
    setIsVerifying(true);
    try {
      await sellerApi.verify(sellerProfile.id);
      await refreshSellerProfile();
      showToast("Seller profile marked as verified (simulated)", "success");
    } catch {
      showToast("Verification failed", "error");
    } finally {
      setIsVerifying(false);
    }
  };

  const v = sellerProfile?.verification;
  const allVerified =
    v?.identityVerified &&
    v?.businessDetailsVerified &&
    v?.productOriginDeclared &&
    v?.exportEligible;

  return (
    <DashboardLayout variant="seller">
      <SectionHeading
        title="Seller Verification"
        subtitle="Build buyer trust by completing your verification profile."
      />

      <div className="bg-amber-50 border border-amber-200 text-amber-800 text-sm rounded-lg px-4 py-3 mb-6">
        This is a <strong>prototype / demo verification state</strong>. No real
        government identity or business verification is performed by this
        application.
      </div>

      <Card className="p-6 max-w-2xl">
        <div className="space-y-3">
          <VerificationRow
            label="Identity Verification"
            done={!!v?.identityVerified}
            doneLabel="Verified"
          />
          <VerificationRow
            label="Business Details"
            done={!!v?.businessDetailsVerified}
            doneLabel="Verified"
          />
          <VerificationRow
            label="Product Origin"
            done={!!v?.productOriginDeclared}
            doneLabel="Declared"
          />
          <VerificationRow
            label="Export Eligibility"
            done={!!v?.exportEligible}
            doneLabel="Ready"
          />
        </div>

        {!allVerified ? (
          <Button className="mt-6" onClick={handleVerify} disabled={isVerifying}>
            {isVerifying ? "Verifying..." : "Complete Demo Verification"}
          </Button>
        ) : (
          <p className="mt-6 text-sm text-brand-700 font-medium">
            Your profile is fully verified (demo). You&apos;re ready to sell
            internationally.
          </p>
        )}
      </Card>
    </DashboardLayout>
  );
}
