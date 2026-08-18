// ============================================================================
// Product Preview page - final check before publishing to the marketplace.
// ============================================================================

import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { DashboardLayout } from "../../components/Layout";
import {
  Badge,
  Button,
  Card,
  ErrorState,
  LoadingState,
  SectionHeading,
  formatINR,
} from "../../components/ui";
import { productApi } from "../../api/endpoints";
import { Product } from "../../api/types";
import { useToast } from "../../context/ToastContext";

export default function ProductPreview() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [product, setProduct] = useState<Product | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isPublishing, setIsPublishing] = useState(false);

  const load = async () => {
    if (!id) return;
    setIsLoading(true);
    setError(null);
    try {
      const { product } = await productApi.getById(id);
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

  const handlePublish = async () => {
    if (!id) return;
    setIsPublishing(true);
    try {
      await productApi.publish(id);
      showToast("Product published to the marketplace", "success");
      navigate("/seller/products");
    } catch (err: any) {
      showToast(err?.message ?? "Failed to publish product", "error");
    } finally {
      setIsPublishing(false);
    }
  };

  if (isLoading) {
    return (
      <DashboardLayout variant="seller">
        <LoadingState label="Loading preview..." />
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

  const listing = product.aiListing;

  return (
    <DashboardLayout variant="seller">
      <SectionHeading
        title="Product Preview"
        subtitle="This is how buyers will see your product in the marketplace."
      />

      <Card className="max-w-3xl overflow-hidden">
        <img
          src={product.images[0]}
          alt={product.name}
          className="h-64 w-full object-cover bg-slate-100"
        />
        <div className="p-6">
          <Badge tone={product.status === "published" ? "green" : "amber"} className="capitalize mb-3">
            {product.status.replace("_", " ")}
          </Badge>
          <h1 className="text-xl font-semibold text-ink-950">
            {listing?.title ?? product.name}
          </h1>
          <p className="text-lg font-semibold text-ink-950 mt-2">
            {formatINR(product.price)}
          </p>
          <p className="text-sm text-slate-600 mt-3">
            {listing?.description ?? product.description}
          </p>

          <dl className="grid grid-cols-2 gap-3 mt-5 text-sm">
            <div>
              <dt className="text-slate-400">Origin</dt>
              <dd className="text-ink-950 font-medium">{product.origin}</dd>
            </div>
            <div>
              <dt className="text-slate-400">Weight</dt>
              <dd className="text-ink-950 font-medium">{product.weight} kg</dd>
            </div>
            <div>
              <dt className="text-slate-400">Category</dt>
              <dd className="text-ink-950 font-medium">
                {listing?.suggestedCategory ?? product.category}
              </dd>
            </div>
            <div>
              <dt className="text-slate-400">Available quantity</dt>
              <dd className="text-ink-950 font-medium">{product.quantity}</dd>
            </div>
          </dl>

          {listing && (
            <div className="mt-5">
              <p className="text-xs text-slate-400 uppercase mb-1.5">Keywords</p>
              <div className="flex flex-wrap gap-1.5">
                {listing.keywords.map((k) => (
                  <Badge key={k} tone="slate">
                    {k}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {listing?.craftStory && (
            <div className="mt-5 pt-5 border-t border-slate-100">
              <p className="text-xs text-slate-400 uppercase mb-1.5">Craft Story</p>
              <p className="text-sm text-slate-600">{listing.craftStory}</p>
              {listing.material && (
                <p className="text-xs text-slate-400 mt-2">Material: {listing.material}</p>
              )}
            </div>
          )}

          <div className="flex gap-3 mt-6">
            <Button
              variant="outline"
              onClick={() => navigate(`/seller/products/${id}/ai`)}
            >
              Back to editing
            </Button>
            {product.status !== "published" ? (
              <Button onClick={handlePublish} disabled={isPublishing}>
                {isPublishing ? "Publishing..." : "Publish Product"}
              </Button>
            ) : (
              <Button variant="secondary" onClick={() => navigate("/marketplace")}>
                View on Marketplace
              </Button>
            )}
          </div>
        </div>
      </Card>
    </DashboardLayout>
  );
}
