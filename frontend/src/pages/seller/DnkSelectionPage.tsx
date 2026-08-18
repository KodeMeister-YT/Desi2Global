// ============================================================================
// DNK Selection page.
//
// Lets the seller pick an export centre and simulate creating a DNK
// shipment. Clearly labelled as a simulation - see dnkService on the
// backend for the abstraction boundary.
// ============================================================================

import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { DashboardLayout } from "../../components/Layout";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorState,
  LoadingState,
  SectionHeading,
} from "../../components/ui";
import { orderApi } from "../../api/endpoints";
import { DNKCentre, DNKShipment, ExportDocument } from "../../api/types";
import { useToast } from "../../context/ToastContext";

export default function DnkSelectionPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [centres, setCentres] = useState<DNKCentre[]>([]);
  const [documents, setDocuments] = useState<ExportDocument[]>([]);
  const [shipment, setShipment] = useState<DNKShipment | null>(null);
  const [selectedCentre, setSelectedCentre] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    if (!id) return;
    setIsLoading(true);
    setError(null);
    try {
      const [{ centres }, { documents }, detail] = await Promise.all([
        orderApi.getDnkCentres(id),
        orderApi.getDocuments(id),
        orderApi.getDetail(id),
      ]);
      setCentres(centres);
      setDocuments(documents);
      setShipment(detail.shipment ?? null);
      // Only default the selection the first time centres load - don't
      // clobber a selection the seller already made if load() re-runs
      // (e.g. after an error retry).
      setSelectedCentre((prev) => prev ?? (centres.length > 0 ? centres[0].id : null));
    } catch (err: any) {
      setError(err?.message ?? "Failed to load DNK centres");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleCreateShipment = async () => {
    if (!id || !selectedCentre) return;
    setIsCreating(true);
    try {
      const { shipment } = await orderApi.createShipment(id, selectedCentre);
      setShipment(shipment);
      showToast("DNK shipment created (simulated)", "success");
    } catch (err: any) {
      showToast(err?.message ?? "Failed to create shipment", "error");
    } finally {
      setIsCreating(false);
    }
  };

  if (isLoading) {
    return (
      <DashboardLayout variant="seller">
        <LoadingState label="Loading DNK centres..." />
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout variant="seller">
        <ErrorState message={error} onRetry={load} />
      </DashboardLayout>
    );
  }

  const documentsReady = documents.length > 0;

  return (
    <DashboardLayout variant="seller">
      <SectionHeading title="DNK Selection" subtitle={`Order ${id}`} />

      <Card className="p-5 mb-6 bg-slate-50 border-slate-200">
        <div className="flex items-center justify-center mb-3">
          <Badge tone="amber" className="text-xs px-3 py-1">
            SIMULATION &mdash; NOT A LIVE GOVERNMENT CONNECTION
          </Badge>
        </div>
        <div className="flex flex-col items-center gap-1.5 text-xs font-mono text-slate-500 text-center">
          <p>DESI2GLOBAL Marketplace</p>
          <p className="text-slate-300">&darr;</p>
          <p>Export Engine</p>
          <p className="text-slate-300">&darr;</p>
          <p>Integration / API Layer</p>
          <p className="text-slate-300">&darr;</p>
          <div className="border-2 border-dashed border-amber-300 bg-amber-50 rounded-lg px-4 py-2.5 my-1">
            <p className="text-amber-800 font-semibold">SIMULATED DNK INTEGRATION</p>
            <p className="text-amber-700 text-[11px] mt-0.5">
              Prototype / Demo only &mdash; no live government API used
            </p>
          </div>
          <p className="text-slate-300">&darr;</p>
          <p>Future Authorized Integration</p>
          <p className="text-slate-300">&darr;</p>
          <p>ICEGATE / ICES / PFMS / EDPMS</p>
          <p className="text-slate-400 text-[10px] normal-case font-sans">
            (not implemented in this prototype)
          </p>
        </div>
        <p className="text-xs text-slate-400 text-center mt-3">
          This prototype simulates the DNK Integration Layer only. No real
          government systems are contacted.
        </p>
      </Card>

      {!documentsReady && (
        <Card className="p-6 mb-6 border-amber-200 bg-amber-50/40">
          <p className="text-sm text-amber-800">
            Export documents must be generated before selecting a DNK centre.
          </p>
          <Link
            to={`/seller/orders/${id}/documents`}
            className="text-sm font-medium text-brand-700 hover:text-brand-800 mt-2 inline-block"
          >
            Go to Export Documents &rarr;
          </Link>
        </Card>
      )}

      {!shipment && centres.length === 0 && (
        <Card>
          <EmptyState
            title="No DNK export centres available"
            description="No export centres are configured right now. Please try again later."
            action={
              <Button variant="outline" onClick={load}>
                Retry
              </Button>
            }
          />
        </Card>
      )}

      {!shipment && centres.length > 0 ? (
        <Card className="p-6">
          <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-4">
            Select Export Centre
          </h3>
          <div className="grid sm:grid-cols-2 gap-3">
            {centres.map((centre) => (
              <button
                key={centre.id}
                onClick={() => setSelectedCentre(centre.id)}
                className={`text-left rounded-lg border px-4 py-3.5 transition-colors ${
                  selectedCentre === centre.id
                    ? "border-brand-500 bg-brand-50"
                    : "border-slate-200 hover:border-slate-300"
                }`}
              >
                <p className="font-medium text-ink-950 text-sm">{centre.name}</p>
                <p className="text-xs text-slate-500 mt-0.5">{centre.state}</p>
                <div className="flex gap-1.5 mt-2">
                  {centre.dnkEnabled && <Badge tone="green">DNK Enabled</Badge>}
                  {centre.internationalShipping && (
                    <Badge tone="blue">International Shipping</Badge>
                  )}
                  {centre.trackingAvailable && (
                    <Badge tone="slate">Tracking Available</Badge>
                  )}
                </div>
              </button>
            ))}
          </div>

          <Button
            className="mt-6"
            onClick={handleCreateShipment}
            disabled={!selectedCentre || isCreating || !documentsReady}
          >
            {isCreating ? "Creating..." : "Create DNK Shipment"}
          </Button>
        </Card>
      ) : null}

      {shipment && (
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wide">
              Shipment created
            </h3>
            <Badge tone="blue">Simulation / Prototype</Badge>
          </div>
          <dl className="grid sm:grid-cols-2 gap-4 text-sm">
            <div>
              <dt className="text-slate-400">Selected DNK</dt>
              <dd className="text-ink-950 font-medium">{shipment.dnkLocation}</dd>
            </div>
            <div>
              <dt className="text-slate-400">Status</dt>
              <dd className="text-ink-950 font-medium">DNK-enabled (simulated)</dd>
            </div>
            <div>
              <dt className="text-slate-400">Shipment ID</dt>
              <dd className="text-ink-950 font-medium font-mono">{shipment.id}</dd>
            </div>
            <div>
              <dt className="text-slate-400">PBE Number</dt>
              <dd className="text-ink-950 font-medium font-mono">{shipment.pbeNumber}</dd>
            </div>
            <div>
              <dt className="text-slate-400">Customs</dt>
              <dd className="text-ink-950 font-medium capitalize">
                {shipment.customsStatus}
              </dd>
            </div>
            <div>
              <dt className="text-slate-400">Integration</dt>
              <dd className="text-ink-950 font-medium">Prototype / Simulated</dd>
            </div>
          </dl>

          <p className="text-xs text-slate-400 mt-4">
            Ready for future authorized DNK/API integration.
          </p>

          <Button
            className="mt-4"
            onClick={() => navigate(`/seller/shipments/${shipment.id}`)}
          >
            View Tracking Timeline
          </Button>
        </Card>
      )}

      <div className="mt-6">
        <Link to={`/seller/orders/${id}`} className="text-sm text-slate-500 hover:text-ink-950">
          &larr; Back to order
        </Link>
      </div>
    </DashboardLayout>
  );
}
