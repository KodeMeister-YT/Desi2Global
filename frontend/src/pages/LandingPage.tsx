// ============================================================================
// Landing page: hero, value props, flow diagram, demo mode buttons.
// ============================================================================

import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { PublicLayout } from "../components/Layout";
import { Button, Card } from "../components/ui";
import { ExportJourney, SHORT_JOURNEY } from "../components/ExportJourney";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { UserRole } from "../api/types";

const impactMetrics = [
  {
    area: "Seller Onboarding",
    traditional: "Hours / days of paperwork",
    target: "Under 15 minutes to a published listing",
  },
  {
    area: "Product Listing",
    traditional: "Manual, seller writes everything alone",
    target: "AI-assisted, seller stays in control",
  },
  {
    area: "Export Readiness",
    traditional: "Confusing, scattered requirements",
    target: "One guided dashboard with plain-language steps",
  },
  {
    area: "Buyer Trust",
    traditional: "Unknown seller, no verification",
    target: "Structured, verified seller profile",
  },
  {
    area: "Export Visibility",
    traditional: "Fragmented across systems",
    target: "One order timeline, start to delivered",
  },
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
      "Turn basic product information into an international-ready listing.",
  },
  {
    title: "Trusted Sellers",
    description:
      "Verification, origin and shipment credibility help international buyers purchase with confidence.",
  },
  {
    title: "Export Readiness",
    description:
      "Turn an international order into a guided export workflow.",
  },
  {
    title: "DNK-Enabled",
    description:
      "Connect the digital marketplace to India's existing postal export backbone.",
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
            From Local Artisan
            <br />
            to Global Customer.
          </h1>
          <p className="mt-6 text-lg text-slate-600 max-w-2xl">
            An assisted digital export marketplace helping India&apos;s
            smallest sellers reach international buyers and connect their
            orders to the trusted DNK export ecosystem.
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

        <div className="mt-16">
          <ExportJourney stages={SHORT_JOURNEY} />
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 py-14 border-t border-slate-200">
        <div className="max-w-2xl mb-10">
          <h2 className="text-xl font-semibold text-ink-950">Why DESI2GLOBAL?</h2>
          <p className="mt-2 text-sm text-slate-600">
            We are not replacing DNK. DESI2GLOBAL is the digital marketplace
            and export-assistance layer around DNK &mdash; helping India&apos;s
            smallest sellers reach international buyers, become export-ready,
            and connect those orders to the DNK ecosystem.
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
        <div className="max-w-2xl mb-8">
          <h2 className="text-xl font-semibold text-ink-950">
            What we&apos;re designing toward
          </h2>
          <p className="text-xs text-slate-400 mt-2">
            Prototype targets / design goals &mdash; not measured real-world
            results.
          </p>
        </div>
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-slate-500">
                <th className="px-4 py-3 font-medium">Area</th>
                <th className="px-4 py-3 font-medium">Traditional approach</th>
                <th className="px-4 py-3 font-medium">DESI2GLOBAL target</th>
              </tr>
            </thead>
            <tbody>
              {impactMetrics.map((m) => (
                <tr key={m.area} className="border-b border-slate-100 last:border-0">
                  <td className="px-4 py-3 font-medium text-ink-950">{m.area}</td>
                  <td className="px-4 py-3 text-slate-500">{m.traditional}</td>
                  <td className="px-4 py-3 text-brand-700 font-medium">{m.target}</td>
                </tr>
              ))}
            </tbody>
          </table>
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
