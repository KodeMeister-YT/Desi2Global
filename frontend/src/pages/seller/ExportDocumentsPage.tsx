// ============================================================================
// Export Documents page.
//
// Simulated document generation. Documents are clearly labelled as DEMO
// export documents, not official government paperwork.
// ============================================================================

import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { DashboardLayout } from "../../components/Layout";
import {
  Badge,
  Button,
  Card,
  ErrorState,
  LoadingState,
  SectionHeading,
} from "../../components/ui";
import { orderApi } from "../../api/endpoints";
import { ExportDocument, ExportReadiness } from "../../api/types";
import { useToast } from "../../context/ToastContext";

const DOC_ICONS: Record<string, string> = {
  commercial_invoice: "\uD83D\uDCC4",
  export_declaration: "\uD83D\uDCCB",
  product_details: "\uD83D\uDCE6",
  buyer_details: "\uD83D\uDC64",
  shipping_information: "\uD83D\uDE9A",
};

export default function ExportDocumentsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [documents, setDocuments] = useState<ExportDocument[]>([]);
  const [readiness, setReadiness] = useState<ExportReadiness | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    if (!id) return;
    setIsLoading(true);
    setError(null);
    try {
      const [{ documents }, { readiness }] = await Promise.all([
        orderApi.getDocuments(id),
        orderApi.getReadiness(id),
      ]);
      setDocuments(documents);
      setReadiness(readiness);
    } catch (err: any) {
      setError(err?.message ?? "Failed to load documents");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleGenerate = async () => {
    if (!id) return;
    setIsGenerating(true);
    try {
      const { documents } = await orderApi.generateDocuments(id);
      setDocuments(documents);
      showToast("Export documents generated (demo)", "success");
    } catch (err: any) {
      showToast(err?.message ?? "Failed to generate documents", "error");
    } finally {
      setIsGenerating(false);
    }
  };

  if (isLoading) {
    return (
      <DashboardLayout variant="seller">
        <LoadingState label="Loading documents..." />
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

  const readinessNotReady = (readiness?.score ?? 0) < 100;
  const hasDocuments = documents.length > 0;

  return (
    <DashboardLayout variant="seller">
      <SectionHeading title="Export Documentation" subtitle={`Order ${id}`} />

      <div className="bg-amber-50 border border-amber-200 text-amber-800 text-sm rounded-lg px-4 py-3 mb-6">
        These are <strong>demo export documents</strong> generated for this
        prototype. They are not official government or customs
        documentation.
      </div>

      {readinessNotReady && !hasDocuments && (
        <Card className="p-6 mb-6 border-amber-200 bg-amber-50/40">
          <p className="text-sm text-amber-800">
            Export readiness must reach 100% before documents can be
            generated.
          </p>
          <Link
            to={`/seller/orders/${id}/export-readiness`}
            className="text-sm font-medium text-brand-700 hover:text-brand-800 mt-2 inline-block"
          >
            Go to Export Readiness &rarr;
          </Link>
        </Card>
      )}

      {!hasDocuments ? (
        <Card className="p-6">
          <p className="text-sm text-slate-600">
            Generate the standard document set required for this export
            shipment: commercial invoice, export declaration, product
            details, buyer details, and shipping information.
          </p>
          <Button
            className="mt-4"
            onClick={handleGenerate}
            disabled={isGenerating || readinessNotReady}
          >
            {isGenerating ? "Generating..." : "Generate Documents"}
          </Button>
        </Card>
      ) : (
        <>
          <div className="grid sm:grid-cols-2 gap-4">
            {documents.map((doc) => (
              <Card key={doc.id} className="p-5 flex items-start gap-3">
                <span className="text-2xl">{DOC_ICONS[doc.type] ?? "\uD83D\uDCC4"}</span>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <p className="font-medium text-ink-950 text-sm">{doc.label}</p>
                    <Badge tone="green">Generated</Badge>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">
                    {doc.generatedAt &&
                      new Date(doc.generatedAt).toLocaleString("en-IN")}
                  </p>
                  <button
                    className="text-xs font-medium text-brand-700 hover:text-brand-800 mt-2"
                    onClick={() =>
                      showToast(
                        "Preview/download isn't wired up in this prototype - document generation is simulated.",
                        "info"
                      )
                    }
                  >
                    Preview (demo)
                  </button>
                </div>
              </Card>
            ))}
          </div>

          <div className="flex items-center justify-between mt-6">
            <Link
              to={`/seller/orders/${id}`}
              className="text-sm text-slate-500 hover:text-ink-950"
            >
              &larr; Back to order
            </Link>
            <Button onClick={() => navigate(`/seller/orders/${id}/dnk`)}>
              Continue to DNK Selection
            </Button>
          </div>
        </>
      )}
    </DashboardLayout>
  );
}
