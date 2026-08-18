// ============================================================================
// Marketplace Home / Product Discovery page.
// ============================================================================

import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { PublicLayout } from "../../components/Layout";
import {
  Badge,
  Card,
  EmptyState,
  ErrorState,
  LoadingState,
  formatINR,
} from "../../components/ui";
import { marketplaceApi } from "../../api/endpoints";
import { Product } from "../../api/types";

const ALL_CATEGORIES = [
  "All",
  "Handicrafts",
  "Textiles",
  "Home Decor",
  "Jewellery",
  "Traditional Art",
  "Regional Products",
];

export default function MarketplaceHome() {
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const { products } = await marketplaceApi.listProducts({
        search: search || undefined,
        category: category === "All" ? undefined : category,
      });
      setProducts(products);
    } catch (err: any) {
      setError(err?.message ?? "Failed to load marketplace");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    load();
  };

  return (
    <PublicLayout>
      <div className="max-w-6xl mx-auto px-6 py-10">
        <div className="mb-8">
          <h1 className="text-2xl font-semibold text-ink-950">
            International Marketplace
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Authentic handmade products from verified Indian artisans, ready
            for export.
          </p>
        </div>

        <form onSubmit={handleSearchSubmit} className="flex gap-3 mb-6">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products, keywords, or artisan craft..."
            className="flex-1 rounded-lg border border-slate-300 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
          <button
            type="submit"
            className="rounded-lg bg-ink-950 text-white text-sm font-medium px-5 py-2.5 hover:bg-ink-900"
          >
            Search
          </button>
        </form>

        <div className="flex gap-2 flex-wrap mb-8">
          {ALL_CATEGORIES.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`text-sm font-medium rounded-full px-4 py-1.5 border transition-colors ${
                category === c
                  ? "bg-brand-600 text-white border-brand-600"
                  : "bg-white text-slate-600 border-slate-200 hover:border-slate-300"
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        {isLoading && <LoadingState label="Loading products..." />}
        {!isLoading && error && <ErrorState message={error} onRetry={load} />}
        {!isLoading && !error && products.length === 0 && (
          <EmptyState
            title="No products found"
            description="Try a different search term or category."
          />
        )}

        {!isLoading && !error && products.length > 0 && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map((product) => (
              <Link key={product.id} to={`/product/${product.id}`}>
                <Card className="overflow-hidden h-full flex flex-col hover:shadow-elevated transition-shadow">
                  <img
                    src={product.images[0]}
                    alt={product.name}
                    className="h-48 w-full object-cover bg-slate-100"
                  />
                  <div className="p-4 flex flex-col flex-1">
                    <p className="text-xs text-slate-400">{product.category}</p>
                    <h3 className="font-medium text-ink-950 text-sm mt-1 line-clamp-2">
                      {product.aiListing?.title ?? product.name}
                    </h3>
                    {product.seller && (
                      <p className="text-xs text-slate-500 mt-1">
                        by {product.seller.businessName}
                      </p>
                    )}
                    <p className="text-sm font-semibold text-ink-950 mt-2">
                      {formatINR(product.price)}
                    </p>
                    <div className="flex items-center gap-1.5 mt-3 flex-wrap">
                      {product.seller?.verificationStatus === "verified" && (
                        <Badge tone="green">Verified Seller</Badge>
                      )}
                      <Badge tone="blue">DNK Enabled</Badge>
                      <Badge tone="slate">Tracking Available</Badge>
                    </div>
                    <div className="mt-auto pt-3 border-t border-slate-100 text-xs text-slate-400 space-y-0.5">
                      <p>Ships from {product.origin}</p>
                      <p>Estimated delivery: 10-18 days internationally</p>
                    </div>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </PublicLayout>
  );
}
