// ============================================================================
// AI Product Listing Assistant.
//
// Lets the seller generate (or regenerate) an international-ready listing
// from their basic product info, edit the result inline, then continue to
// preview/publish. Falls back to mock content automatically if no LLM key
// is configured on the backend - the UI doesn't need to know which path
// was used, though we do surface the source (LLM vs mock) for transparency.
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
import { productApi } from "../../api/endpoints";
import { AIListingContent, Product } from "../../api/types";
import { useToast } from "../../context/ToastContext";

export default function AIListingAssistant() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [product, setProduct] = useState<Product | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState<AIListingContent | null>(null);

  const load = async () => {
    if (!id) return;
    setIsLoading(true);
    setError(null);
    try {
      const { product } = await productApi.getById(id);
      setProduct(product);
      setDraft(product.aiListing ?? null);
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

  const generate = async () => {
    if (!id) return;
    setIsGenerating(true);
    try {
      const { product } = await productApi.generateAIListing(id);
      setProduct(product);
      setDraft(product.aiListing ?? null);
      setIsEditing(false);
      showToast(
        product.aiListing?.source === "llm"
          ? "AI listing generated"
          : "AI listing generated (mock fallback - no LLM key configured)",
        "success"
      );
    } catch (err: any) {
      showToast(err?.message ?? "Failed to generate listing", "error");
    } finally {
      setIsGenerating(false);
    }
  };

  const saveEdits = async () => {
    if (!id || !draft) return;
    try {
      const { product } = await productApi.updateAIListing(id, draft);
      setProduct(product);
      setIsEditing(false);
      showToast("Listing updated", "success");
    } catch (err: any) {
      showToast(err?.message ?? "Failed to save edits", "error");
    }
  };

  const handlePublishFlow = () => {
    navigate(`/seller/products/${id}/preview`);
  };

  if (isLoading) {
    return (
      <DashboardLayout variant="seller">
        <LoadingState label="Loading product..." />
      </DashboardLayout>
    );
  }

  if (error || !product) {
    return (
      <DashboardLayout variant="seller">
        <ErrorState message={error ?? "Product not found"} onRetry={load} />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout variant="seller">
      <SectionHeading
        title="AI Listing Assistant"
        subtitle={`Turning "${product.name}" into an international-ready listing`}
      />

      <div className="grid lg:grid-cols-2 gap-6">
        <Card className="p-6">
          <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wide">
            Your input
          </h3>
          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex justify-between">
              <dt className="text-slate-500">Product name</dt>
              <dd className="text-ink-950 font-medium">{product.name}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Category</dt>
              <dd className="text-ink-950 font-medium">{product.category}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Origin</dt>
              <dd className="text-ink-950 font-medium">{product.origin}</dd>
            </div>
            <div>
              <dt className="text-slate-500 mb-1">Description</dt>
              <dd className="text-ink-950">{product.description || "—"}</dd>
            </div>
          </dl>

          <div className="mt-6 flex gap-3">
            <Button onClick={generate} disabled={isGenerating}>
              {isGenerating
                ? "Generating..."
                : product.aiListing
                ? "Regenerate"
                : "Generate AI Listing"}
            </Button>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wide">
              AI-generated listing
            </h3>
            {product.aiListing && (
              <Badge tone={product.aiListing.source === "llm" ? "blue" : "slate"}>
                {product.aiListing.source === "llm" ? "LLM generated" : "Mock (demo) content"}
              </Badge>
            )}
          </div>

          {!draft && (
            <p className="text-sm text-slate-500 mt-4">
              Click &quot;Generate AI Listing&quot; to create an international
              title, description and keywords from your input.
            </p>
          )}

          {draft && !isEditing && (
            <div className="mt-4 space-y-4 text-sm">
              <div>
                <p className="text-xs text-slate-400 uppercase mb-1">Title</p>
                <p className="text-ink-950 font-medium">{draft.title}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400 uppercase mb-1">Description</p>
                <p className="text-ink-950">{draft.description}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400 uppercase mb-1">Short description</p>
                <p className="text-ink-950">{draft.shortDescription}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400 uppercase mb-1">Keywords</p>
                <div className="flex flex-wrap gap-1.5 mt-1">
                  {draft.keywords.map((k) => (
                    <Badge key={k} tone="slate">
                      {k}
                    </Badge>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-xs text-slate-400 uppercase mb-1">Highlights</p>
                <ul className="list-disc list-inside text-ink-950 space-y-0.5">
                  {draft.highlights.map((h) => (
                    <li key={h}>{h}</li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="text-xs text-slate-400 uppercase mb-1">Suggested category</p>
                <p className="text-ink-950">{draft.suggestedCategory}</p>
              </div>

              <div className="flex gap-3 pt-2">
                <Button variant="outline" onClick={() => setIsEditing(true)}>
                  Edit
                </Button>
                <Button onClick={handlePublishFlow}>Continue to Preview</Button>
              </div>
            </div>
          )}

          {draft && isEditing && (
            <div className="mt-4 space-y-4 text-sm">
              <div>
                <label className="text-xs text-slate-400 uppercase mb-1 block">Title</label>
                <input
                  value={draft.title}
                  onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>
              <div>
                <label className="text-xs text-slate-400 uppercase mb-1 block">
                  Description
                </label>
                <textarea
                  value={draft.description}
                  onChange={(e) => setDraft({ ...draft, description: e.target.value })}
                  rows={3}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>
              <div>
                <label className="text-xs text-slate-400 uppercase mb-1 block">
                  Short description
                </label>
                <input
                  value={draft.shortDescription}
                  onChange={(e) => setDraft({ ...draft, shortDescription: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>
              <div>
                <label className="text-xs text-slate-400 uppercase mb-1 block">
                  Keywords (comma separated)
                </label>
                <input
                  value={draft.keywords.join(", ")}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      keywords: e.target.value.split(",").map((k) => k.trim()).filter(Boolean),
                    })
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>
              <div>
                <label className="text-xs text-slate-400 uppercase mb-1 block">
                  Highlights (one per line)
                </label>
                <textarea
                  value={draft.highlights.join("\n")}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      highlights: e.target.value.split("\n").filter(Boolean),
                    })
                  }
                  rows={4}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <Button variant="outline" onClick={() => setIsEditing(false)}>
                  Cancel
                </Button>
                <Button onClick={saveEdits}>Save changes</Button>
              </div>
            </div>
          )}
        </Card>
      </div>

      <div className="mt-6">
        <Link to="/seller/products" className="text-sm text-slate-500 hover:text-ink-950">
          &larr; Back to products
        </Link>
      </div>
    </DashboardLayout>
  );
}
