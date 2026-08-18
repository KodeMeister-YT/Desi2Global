// ============================================================================
// Landing page: hero, value props, flow diagram, demo mode buttons.
// ============================================================================

import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { PublicLayout } from "../components/Layout";
import { Button, Card } from "../components/ui";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { UserRole } from "../api/types";

const flowSteps = [
  "Artisan",
  "AI Listing",
  "Global Buyer",
  "Export Ready",
  "DNK",
  "Delivered",
];

const valueProps = [
  {
    title: "International Marketplace",
    description:
      "A dedicated storefront for Indian artisan goods, built for overseas buyers rather than a generic domestic marketplace.",
  },
  {
    title: "AI-Assisted Selling",
    description:
      "Create international-ready listings without technical or export expertise.",
  },
  {
    title: "Seller Trust Layer",
    description:
      "Verification, product origin and shipment history build buyer confidence before they ever click buy.",
  },
  {
    title: "Export Readiness Engine",
    description:
      "Every order is scored across 5 categories with plain-language steps to close, not a wall of customs jargon.",
  },
  {
    title: "DNK Integration Architecture",
    description:
      "A clean handoff layer to the DNK export network, ready to plug into real government systems later.",
  },
  {
    title: "Transparent Economics",
    description:
      "Product price, shipping and a low flat platform fee are shown to both buyer and seller - no hidden commissions.",
  },
];

export default function LandingPage() {
  const navigate = useNavigate();
  const { loginAsDemo } = useAuth();
  const { showToast } = useToast();
  const [loadingRole, setLoadingRole] = useState<UserRole | null>(null);

  const handleDemoLogin = async (role: UserRole) => {
    setLoadingRole(role);
    try {
      await loginAsDemo(role);
      showToast(`Signed in with the ${role} demo account`, "success");
      if (role === "seller") navigate("/seller/dashboard");
      else if (role === "admin") navigate("/admin");
      else navigate("/marketplace");
    } catch (err) {
      showToast("Could not start demo session. Is the backend running?", "error");
    } finally {
      setLoadingRole(null);
    }
  };

  return (
    <PublicLayout>
      <section className="max-w-6xl mx-auto px-6 pt-16 pb-14 md:pt-24 md:pb-20">
        <div className="max-w-3xl">
          <span className="inline-block text-xs font-semibold tracking-wide uppercase text-brand-700 bg-brand-50 border border-brand-200 rounded-full px-3 py-1 mb-6">
            Prototype for SIH1413 &middot; Dak Ghar Niryat Kendra
          </span>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-ink-950 leading-[1.1]">
            From Local Craft
            <br />
            to Global Customers.
          </h1>
          <p className="mt-6 text-lg text-slate-600 max-w-2xl">
            An assisted digital export marketplace connecting India&apos;s
            artisans and MSMEs with international buyers through the trusted
            DNK ecosystem.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Button size="lg" onClick={() => navigate("/seller/login")}>
              Start Selling Globally
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => navigate("/marketplace")}
            >
              Explore Marketplace
            </Button>
          </div>
        </div>

        <div className="mt-16 overflow-x-auto">
          <div className="flex items-center gap-3 min-w-max py-2">
            {flowSteps.map((step, idx) => (
              <React.Fragment key={step}>
                <div className="px-4 py-2.5 rounded-lg bg-white border border-slate-200 text-sm font-medium text-ink-950 shadow-card whitespace-nowrap">
                  {step}
                </div>
                {idx < flowSteps.length - 1 && (
                  <span className="text-slate-300">&rarr;</span>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 py-14 border-t border-slate-200">
        <div className="max-w-2xl mb-10">
          <h2 className="text-xl font-semibold text-ink-950">
            What makes this different from a marketplace + tracking page
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            We are not replacing DNK. We're building the digital bridge that
            helps India's smallest sellers reach international buyers and
            become export-ready, then connects those orders into the DNK
            ecosystem.
          </p>
        </div>
        <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-6">
          {valueProps.map((vp) => (
            <Card key={vp.title} className="p-6">
              <h3 className="font-semibold text-ink-950">{vp.title}</h3>
              <p className="mt-2 text-sm text-slate-600">{vp.description}</p>
            </Card>
          ))}
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 py-14 border-t border-slate-200">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-3 mb-6">
          <div>
            <h2 className="text-xl font-semibold text-ink-950">
              Try the demo instantly
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Jump straight into a seeded demo account &mdash; no signup needed.
            </p>
          </div>
        </div>
        <div className="grid sm:grid-cols-3 gap-4">
          <Card className="p-6 flex flex-col">
            <h3 className="font-semibold text-ink-950">Try Seller Demo</h3>
            <p className="text-sm text-slate-500 mt-1 flex-1">
              Sign in as Meena Ben, an artisan from Kutch, Gujarat.
            </p>
            <Button
              className="mt-4"
              onClick={() => handleDemoLogin("seller")}
              disabled={loadingRole === "seller"}
            >
              {loadingRole === "seller" ? "Signing in..." : "Try Seller Demo"}
            </Button>
          </Card>
          <Card className="p-6 flex flex-col">
            <h3 className="font-semibold text-ink-950">Try Buyer Demo</h3>
            <p className="text-sm text-slate-500 mt-1 flex-1">
              Sign in as Sarah Williams, an international buyer from the USA.
            </p>
            <Button
              className="mt-4"
              variant="secondary"
              onClick={() => handleDemoLogin("buyer")}
              disabled={loadingRole === "buyer"}
            >
              {loadingRole === "buyer" ? "Signing in..." : "Try Buyer Demo"}
            </Button>
          </Card>
          <Card className="p-6 flex flex-col">
            <h3 className="font-semibold text-ink-950">Try Admin Demo</h3>
            <p className="text-sm text-slate-500 mt-1 flex-1">
              Sign in as the DNK Operator to manage shipments.
            </p>
            <Button
              className="mt-4"
              variant="outline"
              onClick={() => handleDemoLogin("admin")}
              disabled={loadingRole === "admin"}
            >
              {loadingRole === "admin" ? "Signing in..." : "Try Admin Demo"}
            </Button>
          </Card>
        </div>
      </section>
    </PublicLayout>
  );
}
