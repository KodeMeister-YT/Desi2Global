// ============================================================================
// Seller product list.
// ============================================================================

import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { DashboardLayout } from "../../components/Layout";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorState,
  LoadingState,
  SectionHeading,
  formatINR,
} from "../../components/ui";
import { useAuth } from "../../context/AuthContext";
import { productApi } from "../../api/endpoints";
import { Product } from "../../api/types";

const statusTone: Record<Product["status"], "slate" | "amber" | "green"> = {
  draft: "slate",
  ai_generated: "amber",
  published: "green",
};

export default function SellerProducts() {
  const { sellerProfile } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    if (!sellerProfile) return;
    setIsLoading(true);
    setError(null);
    try {
      const { products } = await productApi.listBySeller(sellerProfile.id);
      setProducts(products);
    } catch (err: any) {
      setError(err?.message ?? "Failed to load products");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sellerProfile?.id]);

  return (
    <DashboardLayout variant="seller">
      <SectionHeading
        title="Products"
        subtitle="Manage your product catalogue and listings."
        action={
          <Link to="/seller/products/new">
            <Button>Add Product</Button>
          </Link>
        }
      />

      {isLoading && <LoadingState label="Loading products..." />}
      {!isLoading && error && <ErrorState message={error} onRetry={load} />}

      {!isLoading && !error && products.length === 0 && (
        <EmptyState
          title="No products yet"
          description="Add your first handmade product to get started with AI-assisted listing."
          action={
            <Link to="/seller/products/new">
              <Button>Add your first product</Button>
            </Link>
          }
        />
      )}

      {!isLoading && !error && products.length > 0 && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {products.map((product) => (
            <Card key={product.id} className="overflow-hidden flex flex-col">
              <img
                src={product.images[0]}
                alt={product.name}
                className="h-40 w-full object-cover bg-slate-100"
              />
              <div className="p-4 flex flex-col flex-1">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-medium text-ink-950 text-sm">
                    {product.aiListing?.title ?? product.name}
                  </h3>
                  <Badge tone={statusTone[product.status]} className="capitalize shrink-0">
                    {product.status.replace("_", " ")}
                  </Badge>
                </div>
                <p className="text-xs text-slate-400 mt-1">{product.category}</p>
                <p className="text-sm font-semibold text-ink-950 mt-2">
                  {formatINR(product.price)}
                </p>
                <div className="mt-auto pt-4 flex gap-2">
                  {product.status === "draft" && (
                    <Link
                      to={`/seller/products/${product.id}/ai`}
                      className="text-sm font-medium text-brand-700 hover:text-brand-800"
                    >
                      Generate AI Listing &rarr;
                    </Link>
                  )}
                  {product.status !== "draft" && (
                    <Link
                      to={`/seller/products/${product.id}/ai`}
                      className="text-sm font-medium text-brand-700 hover:text-brand-800"
                    >
                      Edit listing &rarr;
                    </Link>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
