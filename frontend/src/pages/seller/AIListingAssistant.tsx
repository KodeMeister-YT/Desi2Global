// ============================================================================
// AI Product Listing Assistant.
//
// Lets the seller generate (or regenerate) an international-ready listing
// from their basic product info, translate a local-language description,
// improve just the description, edit every section inline, then continue
// to preview/publish. Falls back to mock content automatically if no LLM
// key is configured on the backend - the UI doesn't need to know which
// path was used, though we do surface the source (LLM vs mock) for
// transparency.
//
// The seller always stays in control: nothing here publishes a product by
// itself - every AI output is a proposal the seller can edit or discard.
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
  const [isImproving, setIsImproving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editingSection, setEditingSection] = useState<string | null>(null);
  const [draft, setDraft] = useState<AIListingContent | null>(null);

  // Translation moment state. Pre-filled with the exact Gujarati example
  // from the project brief - this string intentionally matches the
  // KNOWN_DEMO_TRANSLATIONS lookup key in backend/src/services/aiService.ts
  // so the "translation moment" reliably demonstrates a real (not
  // fallback-placeholder) translation out of the box during a live demo.
  const [localText, setLocalText] = useState("હાથે બનાવેલી કચ્છી ભરતકામની બેગ");
  const [translation, setTranslation] = useState<string | null>(null);
  const [isTranslating, setIsTranslating] = useState(false);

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
      setEditingSection(null);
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

  const handleImproveDescription = async () => {
    if (!id) return;
    setIsImproving(true);
    try {
      const { product } = await productApi.improveDescription(id);
      setProduct(product);
      setDraft(product.aiListing ?? null);
      showToast("Description improved", "success");
    } catch (err: any) {
      showToast(err?.message ?? "Failed to improve description", "error");
    } finally {
      setIsImproving(false);
    }
  };

  const handleTranslate = async () => {
    if (!id || !localText.trim()) return;
    setIsTranslating(true);
    try {
      const { translation } = await productApi.translate(id, localText);
      setTranslation(translation);
    } catch (err: any) {
      showToast(err?.message ?? "Translation failed", "error");
    } finally {
      setIsTranslating(false);
    }
  };

  const useTranslationInListing = () => {
    if (!translation || !draft) return;
    setDraft({ ...draft, title: translation });
    showToast("Translation applied to the title. You can still edit it.", "success");
  };

  const saveSection = async (updates: Partial<AIListingContent>) => {
    if (!id || !draft) return;
    const merged = { ...draft, ...updates };
    setDraft(merged);
    try {
      const { product } = await productApi.updateAIListing(id, updates);
      setProduct(product);
      setEditingSection(null);
      showToast("Saved", "success");
    } catch (err: any) {
      showToast(err?.message ?? "Failed to save section", "error");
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
        action={<Badge tone="slate">AI-assisted &middot; Seller remains in control</Badge>}
      />

      <div className="grid lg:grid-cols-2 gap-6">
        {/* -------------------------------------------------------------- */}
        {/* Left column: seller input + translation moment                */}
        {/* -------------------------------------------------------------- */}
        <div className="space-y-6">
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
              {product.material && (
                <div className="flex justify-between">
                  <dt className="text-slate-500">Material</dt>
                  <dd className="text-ink-950 font-medium">{product.material}</dd>
                </div>
              )}
              <div>
                <dt className="text-slate-500 mb-1">Description</dt>
                <dd className="text-ink-950">{product.description || "\u2014"}</dd>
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
            <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wide">
              AI Translation
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Write a description in your own language and see it translated
              for an international listing.
            </p>

            <div className="mt-4">
              <label className="text-xs text-slate-400 uppercase mb-1 block">
                Local description
              </label>
              <textarea
                value={localText}
                onChange={(e) => setLocalText(e.target.value)}
                rows={2}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
              <Button
                size="sm"
                variant="outline"
                className="mt-2"
                onClick={handleTranslate}
                disabled={isTranslating || !localText.trim()}
              >
                {isTranslating ? "Translating..." : "Translate"}
              </Button>
            </div>

            {translation && (
              <div className="mt-4 rounded-lg bg-brand-50 border border-brand-200 px-4 py-3">
                <p className="text-xs text-brand-700 uppercase font-medium mb-1">
                  AI Translation
                </p>
                <p className="text-sm text-ink-950">{translation}</p>
                <Button
                  size="sm"
                  className="mt-3"
                  onClick={useTranslationInListing}
                  disabled={!draft}
                >
                  Use in Listing
                </Button>
              </div>
            )}
          </Card>
        </div>

        {/* -------------------------------------------------------------- */}
        {/* Right column: structured, editable AI result                  */}
        {/* -------------------------------------------------------------- */}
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
              title, description, keywords and craft story from your input.
            </p>
          )}

          {draft && (
            <div className="mt-4 space-y-3">
              <ListingSection
                label="Product Title"
                value={draft.title}
                isEditing={editingSection === "title"}
                onEdit={() => setEditingSection("title")}
                onCancel={() => setEditingSection(null)}
                onSave={(value) => saveSection({ title: value })}
                render={(v) => <p className="text-ink-950 font-medium">{v}</p>}
              />

              <ListingSection
                label="Short Description"
                value={draft.shortDescription}
                isEditing={editingSection === "shortDescription"}
                onEdit={() => setEditingSection("shortDescription")}
                onCancel={() => setEditingSection(null)}
                onSave={(value) => saveSection({ shortDescription: value })}
                render={(v) => <p className="text-ink-950">{v}</p>}
              />

              <ListingSection
                label="Full Description"
                value={draft.description}
                multiline
                isEditing={editingSection === "description"}
                onEdit={() => setEditingSection("description")}
                onCancel={() => setEditingSection(null)}
                onSave={(value) => saveSection({ description: value })}
                render={(v) => <p className="text-ink-950">{v}</p>}
                extraAction={
                  <button
                    className="text-xs font-medium text-brand-700 hover:text-brand-800 disabled:opacity-50"
                    onClick={handleImproveDescription}
                    disabled={isImproving}
                  >
                    {isImproving ? "Improving..." : "Improve Description"}
                  </button>
                }
              />

              <ListingSection
                label="Keywords"
                value={draft.keywords.join(", ")}
                isEditing={editingSection === "keywords"}
                onEdit={() => setEditingSection("keywords")}
                onCancel={() => setEditingSection(null)}
                onSave={(value) =>
                  saveSection({
                    keywords: value.split(",").map((k) => k.trim()).filter(Boolean),
                  })
                }
                render={() => (
                  <div className="flex flex-wrap gap-1.5">
                    {draft.keywords.map((k) => (
                      <Badge key={k} tone="slate">
                        {k}
                      </Badge>
                    ))}
                  </div>
                )}
              />

              <ListingSection
                label="Suggested Category"
                value={draft.suggestedCategory}
                isEditing={editingSection === "suggestedCategory"}
                onEdit={() => setEditingSection("suggestedCategory")}
                onCancel={() => setEditingSection(null)}
                onSave={(value) => saveSection({ suggestedCategory: value })}
                render={(v) => <p className="text-ink-950">{v}</p>}
              />

              <ListingSection
                label="Product Highlights"
                value={draft.highlights.join("\n")}
                multiline
                isEditing={editingSection === "highlights"}
                onEdit={() => setEditingSection("highlights")}
                onCancel={() => setEditingSection(null)}
                onSave={(value) =>
                  saveSection({ highlights: value.split("\n").filter(Boolean) })
                }
                render={() => (
                  <ul className="list-disc list-inside text-ink-950 space-y-0.5">
                    {draft.highlights.map((h) => (
                      <li key={h}>{h}</li>
                    ))}
                  </ul>
                )}
              />

              <ListingSection
                label="Craft Story"
                value={draft.craftStory}
                multiline
                isEditing={editingSection === "craftStory"}
                onEdit={() => setEditingSection("craftStory")}
                onCancel={() => setEditingSection(null)}
                onSave={(value) => saveSection({ craftStory: value })}
                render={(v) => <p className="text-ink-950">{v}</p>}
              />

              <ListingSection
                label="Material"
                value={draft.material ?? ""}
                isEditing={editingSection === "material"}
                onEdit={() => setEditingSection("material")}
                onCancel={() => setEditingSection(null)}
                onSave={(value) => saveSection({ material: value })}
                render={(v) => <p className="text-ink-950">{v || "\u2014"}</p>}
              />

              <div className="flex gap-3 pt-4 border-t border-slate-100 mt-2">
                <Button onClick={handlePublishFlow}>Continue to Preview</Button>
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

// ============================================================================
// ListingSection
//
// One structured, independently editable section of the AI listing (title,
// description, keywords, etc). Shows a read view by default; clicking Edit
// swaps to an inline input/textarea with Save/Cancel, so the seller edits
// one field at a time instead of one giant form.
// ============================================================================

function ListingSection({
  label,
  value,
  render,
  isEditing,
  onEdit,
  onCancel,
  onSave,
  multiline = false,
  extraAction,
}: {
  label: string;
  value: string;
  render: (value: string) => React.ReactNode;
  isEditing: boolean;
  onEdit: () => void;
  onCancel: () => void;
  onSave: (value: string) => void;
  multiline?: boolean;
  extraAction?: React.ReactNode;
}) {
  const [localValue, setLocalValue] = useState(value);

  useEffect(() => {
    setLocalValue(value);
  }, [value, isEditing]);

  return (
    <div className="rounded-lg border border-slate-200 px-4 py-3">
      <div className="flex items-center justify-between mb-1.5">
        <p className="text-xs text-slate-400 uppercase font-medium">{label}</p>
        <div className="flex items-center gap-3">
          {!isEditing && extraAction}
          {!isEditing ? (
            <button
              className="text-xs font-medium text-brand-700 hover:text-brand-800"
              onClick={onEdit}
            >
              Edit
            </button>
          ) : null}
        </div>
      </div>

      {!isEditing ? (
        render(value)
      ) : (
        <div>
          {multiline ? (
            <textarea
              value={localValue}
              onChange={(e) => setLocalValue(e.target.value)}
              rows={4}
              autoFocus
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          ) : (
            <input
              value={localValue}
              onChange={(e) => setLocalValue(e.target.value)}
              autoFocus
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          )}
          <div className="flex gap-2 mt-2">
            <button
              className="text-xs font-medium text-slate-500 hover:text-ink-950"
              onClick={onCancel}
            >
              Cancel
            </button>
            <button
              className="text-xs font-medium text-brand-700 hover:text-brand-800"
              onClick={() => onSave(localValue)}
            >
              Save
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
