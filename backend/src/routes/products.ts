// ============================================================================
// product routes: seller product CRUD + AI listing generation + publish
// ============================================================================

import { Router } from "express";
import { store } from "../data/store";
import {
  generateListing,
  generateMockListing,
  improveDescription,
  translateToEnglish,
} from "../services/aiService";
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
    material,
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
    material?: string;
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
    material: material || undefined,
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

// Allow the seller to edit basic product fields before/after AI listing
// generation (e.g. correcting the material or description they typed).
productsRouter.patch("/:id", (req, res) => {
  const product = store.products.find((p) => p.id === req.params.id);
  if (!product) return res.status(404).json({ error: "Product not found" });

  const { name, category, description, material, origin, price, weight, quantity } =
    req.body as Partial<{
      name: string;
      category: string;
      description: string;
      material: string;
      origin: string;
      price: number;
      weight: number;
      quantity: number;
    }>;

  if (name !== undefined) product.name = name;
  if (category !== undefined) product.category = category;
  if (description !== undefined) product.description = description;
  if (material !== undefined) product.material = material;
  if (origin !== undefined) product.origin = origin;
  if (price !== undefined) product.price = Number(price);
  if (weight !== undefined) product.weight = Number(weight);
  if (quantity !== undefined) product.quantity = Number(quantity);

  res.json({ product });
});

// Generate (or regenerate) AI listing content for a product.
productsRouter.post("/:id/ai-listing", async (req, res) => {
  const product = store.products.find((p) => p.id === req.params.id);
  if (!product) return res.status(404).json({ error: "Product not found" });

  const aiInput = {
    name: product.name,
    category: product.category,
    description: product.description,
    origin: product.origin,
    price: product.price,
    material: product.material,
  };

  try {
    const listing = await generateListing(aiInput);
    product.aiListing = listing;
    product.status = "ai_generated";
    res.json({ product });
  } catch (err) {
    // Should not normally happen since generateListing already falls back
    // internally, but guard anyway so the demo never hard-fails here.
    product.aiListing = generateMockListing(aiInput);
    product.status = "ai_generated";
    res.json({ product });
  }
});

// "Improve Description" - rewrites just the description field, keeping
// everything else in the AI listing as-is. Lets the seller iterate on one
// section instead of always regenerating the whole listing.
productsRouter.post("/:id/ai-listing/improve", async (req, res) => {
  const product = store.products.find((p) => p.id === req.params.id);
  if (!product) return res.status(404).json({ error: "Product not found" });
  if (!product.aiListing) {
    return res.status(400).json({ error: "No AI listing to improve yet" });
  }

  const improved = await improveDescription(product.aiListing.description, {
    name: product.name,
    origin: product.origin,
  });

  product.aiListing = { ...product.aiListing, description: improved };
  res.json({ product });
});

// Translates seller-provided local-language text into English. Does not
// modify the product - the frontend decides whether to drop the result
// into the listing (the "translation moment" / "Use in Listing" action).
productsRouter.post("/:id/translate", async (req, res) => {
  const product = store.products.find((p) => p.id === req.params.id);
  if (!product) return res.status(404).json({ error: "Product not found" });

  const { text } = req.body as { text?: string };
  if (!text || !text.trim()) {
    return res.status(400).json({ error: "text is required" });
  }

  const translation = await translateToEnglish(text);
  res.json({ original: text, translation });
});

// Allow the seller to edit the AI-generated content before publishing.
productsRouter.patch("/:id/ai-listing", (req, res) => {
  const product = store.products.find((p) => p.id === req.params.id);
  if (!product) return res.status(404).json({ error: "Product not found" });
  if (!product.aiListing) {
    return res.status(400).json({ error: "No AI listing to edit yet" });
  }

  const {
    title,
    description,
    shortDescription,
    keywords,
    highlights,
    suggestedCategory,
    craftStory,
    material,
  } = req.body as Partial<{
    title: string;
    description: string;
    shortDescription: string;
    keywords: string[];
    highlights: string[];
    suggestedCategory: string;
    craftStory: string;
    material: string;
  }>;

  product.aiListing = {
    ...product.aiListing,
    title: title ?? product.aiListing.title,
    description: description ?? product.aiListing.description,
    shortDescription: shortDescription ?? product.aiListing.shortDescription,
    keywords: keywords ?? product.aiListing.keywords,
    highlights: highlights ?? product.aiListing.highlights,
    suggestedCategory: suggestedCategory ?? product.aiListing.suggestedCategory,
    craftStory: craftStory ?? product.aiListing.craftStory,
    material: material ?? product.aiListing.material,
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
