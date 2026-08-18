// ============================================================================
// Product Details page: full product info + prominent Seller Trust section.
// ============================================================================

import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { PublicLayout } from "../../components/Layout";
import {
  Badge,
  Card,
  Button,
  ErrorState,
  LoadingState,
  VerificationRow,
  formatINR,
} from "../../components/ui";
import { marketplaceApi } from "../../api/endpoints";
import { Product } from "../../api/types";

export default function ProductDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [product, setProduct] = useState<Product | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    if (!id) return;
    setIsLoading(true);
    setError(null);
    try {
      const { product } = await marketplaceApi.getProduct(id);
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

  if (isLoading) {
    return (
      <PublicLayout>
        <LoadingState label="Loading product..." />
      </PublicLayout>
    );
  }

  if (error || !product) {
    return (
      <PublicLayout>
        <ErrorState message={error ?? "Product not found"} onRetry={load} />
      </PublicLayout>
    );
  }

  const listing = product.aiListing;
  const seller = product.seller;

  return (
    <PublicLayout>
      <div className="max-w-6xl mx-auto px-6 py-10">
        <div className="grid lg:grid-cols-2 gap-10">
          <div>
            <img
              src={product.images[0]}
              alt={product.name}
              className="w-full h-96 object-cover rounded-xl bg-slate-100"
            />
          </div>

          <div>
            <p className="text-xs text-slate-400">{product.category}</p>
            <h1 className="text-2xl font-semibold text-ink-950 mt-1">
              {listing?.title ?? product.name}
            </h1>
            <p className="text-2xl font-semibold text-ink-950 mt-3">
              {formatINR(product.price)}
            </p>
            <p className="text-sm text-slate-600 mt-4">
              {listing?.description ?? product.description}
            </p>

            <dl className="grid grid-cols-2 gap-3 mt-5 text-sm border-t border-slate-100 pt-5">
              <div>
                <dt className="text-slate-400">Origin</dt>
                <dd className="text-ink-950 font-medium">{product.origin}</dd>
              </div>
              <div>
                <dt className="text-slate-400">Weight</dt>
                <dd className="text-ink-950 font-medium">{product.weight} kg</dd>
              </div>
              <div>
                <dt className="text-slate-400">Estimated delivery</dt>
                <dd className="text-ink-950 font-medium">10-18 days</dd>
              </div>
              <div>
                <dt className="text-slate-400">Shipping</dt>
                <dd className="text-ink-950 font-medium">Calculated at checkout</dd>
              </div>
            </dl>

            <div className="flex gap-2 mt-4">
              <Badge tone="blue">DNK Enabled</Badge>
              <Badge tone="slate">Tracking Available</Badge>
            </div>

            <Button
              size="lg"
              className="w-full mt-6"
              onClick={() => navigate(`/checkout/${product.id}`)}
            >
              Buy Now
            </Button>

            {(listing?.craftStory || product.material || listing?.material) && (
              <Card className="p-5 mt-6">
                <h3 className="text-sm font-semibold text-ink-950 uppercase tracking-wide mb-2">
                  Craft Story
                </h3>
                {listing?.craftStory && (
                  <p className="text-sm text-slate-600">{listing.craftStory}</p>
                )}
                {(product.material || listing?.material) && (
                  <p className="text-xs text-slate-400 mt-3">
                    Material: {listing?.material ?? product.material}
                  </p>
                )}
              </Card>
            )}

            {seller && (
              <Card className="p-5 mt-6 border-brand-200 bg-brand-50/30">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-semibold text-ink-950 uppercase tracking-wide">
                    Why you can trust this seller
                  </h3>
                  <Link
                    to={`/seller-profile/${seller.id}`}
                    className="text-xs font-medium text-brand-700 hover:text-brand-800"
                  >
                    View full profile &rarr;
                  </Link>
                </div>
                <div className="space-y-1.5">
                  <VerificationRow
                    label="Identity Verified"
                    done={seller.verification.identityVerified}
                  />
                  <VerificationRow
                    label="Business Details Verified"
                    done={seller.verification.businessDetailsVerified}
                  />
                  <VerificationRow
                    label="Product Origin Declared"
                    done={seller.verification.productOriginDeclared}
                    doneLabel="Declared"
                  />
                  <VerificationRow
                    label="Export Ready"
                    done={seller.verification.exportEligible}
                    doneLabel="Ready"
                  />
                </div>
                <div className="flex items-center gap-4 text-xs text-slate-500 mt-3 pt-3 border-t border-brand-100">
                  <span>Seller Since: {seller.sellerSince}</span>
                  <span>
                    Successful Shipments: {seller.successfulShipments}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 mt-2">
                  Demo/simulated verification values for this prototype.
                </p>
              </Card>
            )}

            <Card className="p-5 mt-6">
              <h3 className="text-sm font-semibold text-ink-950 uppercase tracking-wide mb-3">
                Before you buy
              </h3>
              <dl className="space-y-3 text-sm">
                <div>
                  <dt className="text-slate-500">Is this seller legitimate?</dt>
                  <dd className="text-ink-950 font-medium">
                    {"\u2192"} Identity verified
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">Is this product really from India?</dt>
                  <dd className="text-ink-950 font-medium">
                    {"\u2192"} Product origin declared
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">
                    Will this order enter an export workflow?
                  </dt>
                  <dd className="text-ink-950 font-medium">{"\u2192"} DNK-enabled export</dd>
                </div>
                <div>
                  <dt className="text-slate-500">Can I track it?</dt>
                  <dd className="text-ink-950 font-medium">
                    {"\u2192"} International tracking available
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">Who handles the export journey?</dt>
                  <dd className="text-ink-950 font-medium">
                    {"\u2192"} DNK / India Post export workflow (simulated in this prototype)
                  </dd>
                </div>
              </dl>
            </Card>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}
