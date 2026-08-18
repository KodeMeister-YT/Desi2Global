// ============================================================================
// marketplace routes: buyer-facing product discovery
// ============================================================================

import { Router } from "express";
import { store } from "../data/store";
import { withSeller } from "../services/lookupService";

export const marketplaceRouter = Router();

marketplaceRouter.get("/products", (req, res) => {
  const { search, category } = req.query as {
    search?: string;
    category?: string;
  };

  let products = store.products.filter((p) => p.status === "published");

  if (category && category !== "All") {
    products = products.filter(
      (p) => p.category.toLowerCase() === category.toLowerCase()
    );
  }

  if (search) {
    const q = search.toLowerCase();
    products = products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.aiListing?.title.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.aiListing?.keywords.some((k) => k.toLowerCase().includes(q))
    );
  }

  res.json({ products: products.map(withSeller) });
});

marketplaceRouter.get("/categories", (_req, res) => {
  const categories = Array.from(
    new Set(store.products.map((p) => p.category))
  );
  res.json({ categories });
});

marketplaceRouter.get("/products/:id", (req, res) => {
  const product = store.products.find((p) => p.id === req.params.id);
  if (!product) return res.status(404).json({ error: "Product not found" });
  res.json({ product: withSeller(product) });
});
