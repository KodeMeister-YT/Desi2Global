// ============================================================================
// product routes: seller product CRUD + AI listing generation + publish
// ============================================================================

import { Router } from "express";
import { store } from "../data/store";
import { generateListing, generateMockListing } from "../services/aiService";
import { randomId } from "../utils/ids";
import { getSellerProfileByUserId, withSeller } from "../services/lookupService";
import { Product, ProductDimensions } from "../models/types";

export const productsRouter = Router();

// List all products for a seller (by sellerId or userId).
productsRouter.get("/", (req, res) => {
  const { sellerId, userId } = req.query as {
    sellerId?: string;
    userId?: string;
  };

  let effectiveSellerId = sellerId;
  if (!effectiveSellerId && userId) {
    effectiveSellerId = getSellerProfileByUserId(userId)?.id;
  }

  const products = effectiveSellerId
    ? store.products.filter((p) => p.sellerId === effectiveSellerId)
    : store.products;

  res.json({ products });
});

productsRouter.get("/:id", (req, res) => {
  const product = store.products.find((p) => p.id === req.params.id);
  if (!product) return res.status(404).json({ error: "Product not found" });
  res.json({ product: withSeller(product) });
});

// Create a draft product (before AI listing / publish).
productsRouter.post("/", (req, res) => {
  const {
    sellerId,
    name,
    category,
    description,
    price,
    weight,
    dimensions,
    origin,
    quantity,
    images,
  } = req.body as {
    sellerId: string;
    name: string;
    category: string;
    description: string;
    price: number;
    weight: number;
    dimensions?: ProductDimensions;
    origin: string;
    quantity: number;
    images?: string[];
  };

  if (!sellerId || !name || !category || !price) {
    return res.status(400).json({
      error: "sellerId, name, category and price are required",
    });
  }

  const product: Product = {
    id: randomId("product"),
    sellerId,
    name,
    category,
    description: description || "",
    price: Number(price),
    weight: Number(weight) || 0,
    dimensions: dimensions || { length: 0, width: 0, height: 0 },
    origin: origin || "",
    quantity: Number(quantity) || 0,
    images: images && images.length > 0 ? images : ["/images/products/placeholder.svg"],
    status: "draft",
    createdAt: new Date().toISOString(),
  };

  store.products.push(product);
  res.status(201).json({ product });
});

// Generate (or regenerate) AI listing content for a product.
productsRouter.post("/:id/ai-listing", async (req, res) => {
  const product = store.products.find((p) => p.id === req.params.id);
  if (!product) return res.status(404).json({ error: "Product not found" });

  try {
    const listing = await generateListing({
      name: product.name,
      category: product.category,
      description: product.description,
      origin: product.origin,
      price: product.price,
    });

    product.aiListing = listing;
    product.status = "ai_generated";

    res.json({ product });
  } catch (err) {
    // Should not normally happen since generateListing already falls back
    // internally, but guard anyway so the demo never hard-fails here.
    product.aiListing = generateMockListing({
      name: product.name,
      category: product.category,
      description: product.description,
      origin: product.origin,
      price: product.price,
    });
    product.status = "ai_generated";
    res.json({ product });
  }
});

// Allow the seller to edit the AI-generated content before publishing.
productsRouter.patch("/:id/ai-listing", (req, res) => {
  const product = store.products.find((p) => p.id === req.params.id);
  if (!product) return res.status(404).json({ error: "Product not found" });
  if (!product.aiListing) {
    return res.status(400).json({ error: "No AI listing to edit yet" });
  }

  const { title, description, shortDescription, keywords, highlights, suggestedCategory } =
    req.body as Partial<{
      title: string;
      description: string;
      shortDescription: string;
      keywords: string[];
      highlights: string[];
      suggestedCategory: string;
    }>;

  product.aiListing = {
    ...product.aiListing,
    title: title ?? product.aiListing.title,
    description: description ?? product.aiListing.description,
    shortDescription: shortDescription ?? product.aiListing.shortDescription,
    keywords: keywords ?? product.aiListing.keywords,
    highlights: highlights ?? product.aiListing.highlights,
    suggestedCategory: suggestedCategory ?? product.aiListing.suggestedCategory,
  };

  res.json({ product });
});

// Publish the product to the marketplace.
productsRouter.post("/:id/publish", (req, res) => {
  const product = store.products.find((p) => p.id === req.params.id);
  if (!product) return res.status(404).json({ error: "Product not found" });

  product.status = "published";
  res.json({ product });
});
