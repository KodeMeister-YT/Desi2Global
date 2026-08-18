// ============================================================================
// order routes: checkout, seller order list/detail, export readiness,
// documents, DNK shipment creation - the P0 "second half" of the demo flow.
// ============================================================================

import { Router } from "express";
import { store } from "../data/store";
import { Order } from "../models/types";
import { nextOrderId } from "../utils/ids";
import { calculatePricing } from "../services/pricingService";
import {
  completeAction,
  createInitialReadiness,
  getReadiness,
} from "../services/exportService";
import {
  generateDocuments,
  getDocumentsForOrder,
} from "../services/documentService";
import { createShipment, getShipmentByOrderId, listDNKCentres } from "../services/dnkService";
import { getFullTimeline, getTrackingEvents } from "../services/trackingService";
import { getOrderDetail, getSellerProfileByUserId } from "../services/lookupService";

export const ordersRouter = Router();

// ---------------------------------------------------------------------------
// Checkout / order creation
// ---------------------------------------------------------------------------
ordersRouter.post("/", (req, res) => {
  const {
    buyerId,
    productId,
    quantity,
    destinationCountry,
    buyerName,
    buyerEmail,
    buyerAddress,
  } = req.body as {
    buyerId: string;
    productId: string;
    quantity: number;
    destinationCountry: string;
    buyerName: string;
    buyerEmail: string;
    buyerAddress: string;
  };

  const product = store.products.find((p) => p.id === productId);
  if (!product) return res.status(404).json({ error: "Product not found" });

  if (!buyerName || !buyerEmail || !buyerAddress || !destinationCountry) {
    return res.status(400).json({
      error: "buyerName, buyerEmail, buyerAddress and destinationCountry are required",
    });
  }

  const parsedQty = Number(quantity);
  if (!Number.isFinite(parsedQty) || !Number.isInteger(parsedQty) || parsedQty < 1) {
    return res.status(400).json({ error: "quantity must be a positive whole number" });
  }
  if (parsedQty > product.quantity) {
    return res.status(400).json({
      error: `Only ${product.quantity} unit(s) of this product are available`,
    });
  }
  const qty = parsedQty;
  const pricing = calculatePricing(product.price, qty, product.weight);

  const order: Order = {
    id: nextOrderId(),
    buyerId,
    sellerId: product.sellerId,
    productId,
    quantity: qty,
    destinationCountry,
    buyerName,
    buyerEmail,
    buyerAddress,
    ...pricing,
    status: "placed",
    createdAt: new Date().toISOString(),
  };

  store.orders.push(order);
  product.quantity -= qty;

  // Immediately generate the export readiness assessment for this order.
  createInitialReadiness(order);
  order.status = "preparing_export";

  // Bump seller's total order count for the trust profile.
  const seller = store.sellerProfiles.find((s) => s.id === product.sellerId);
  if (seller) seller.totalOrders += 1;

  res.status(201).json({ order, readiness: getReadiness(order.id) });
});

// ---------------------------------------------------------------------------
// Seller order list
// ---------------------------------------------------------------------------
ordersRouter.get("/", (req, res) => {
  const { sellerId, userId, buyerId } = req.query as {
    sellerId?: string;
    userId?: string;
    buyerId?: string;
  };

  let effectiveSellerId = sellerId;
  if (!effectiveSellerId && userId) {
    effectiveSellerId = getSellerProfileByUserId(userId)?.id;
  }

  let orders = store.orders;
  if (effectiveSellerId) {
    orders = orders.filter((o) => o.sellerId === effectiveSellerId);
  }
  if (buyerId) {
    orders = orders.filter((o) => o.buyerId === buyerId);
  }

  const detailed = orders
    .slice()
    .reverse()
    .map((o) => {
      const detail = getOrderDetail(o);
      return {
        ...detail,
        readinessScore: detail.readiness?.score ?? 0,
      };
    });

  res.json({ orders: detailed });
});

// ---------------------------------------------------------------------------
// Order detail (seller/buyer/admin all use this)
// ---------------------------------------------------------------------------
ordersRouter.get("/:id", (req, res) => {
  const order = store.orders.find((o) => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: "Order not found" });
  res.json(getOrderDetail(order));
});

// ---------------------------------------------------------------------------
// Export readiness
// ---------------------------------------------------------------------------
ordersRouter.get("/:id/export-readiness", (req, res) => {
  const readiness = getReadiness(req.params.id);
  if (!readiness) return res.status(404).json({ error: "Readiness not found" });
  res.json({ readiness });
});

ordersRouter.post("/:id/export-readiness/actions/:actionId/complete", (req, res) => {
  const readiness = completeAction(req.params.id, req.params.actionId);
  if (!readiness) return res.status(404).json({ error: "Readiness or action not found" });
  res.json({ readiness });
});

// ---------------------------------------------------------------------------
// Export documents
// ---------------------------------------------------------------------------
ordersRouter.get("/:id/documents", (req, res) => {
  res.json({ documents: getDocumentsForOrder(req.params.id) });
});

ordersRouter.post("/:id/documents/generate", (req, res) => {
  const order = store.orders.find((o) => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: "Order not found" });

  const readiness = getReadiness(order.id);
  if (!readiness || readiness.score < 100) {
    return res.status(400).json({
      error: "Export readiness must be 100% before documents can be generated",
    });
  }

  const documents = generateDocuments(order.id);
  order.status = "documents_generated";
  res.json({ documents });
});

// ---------------------------------------------------------------------------
// DNK centre selection + shipment creation
// ---------------------------------------------------------------------------
ordersRouter.get("/:id/dnk-centres", (_req, res) => {
  res.json({ centres: listDNKCentres() });
});

ordersRouter.post("/:id/dnk-shipment", (req, res) => {
  const order = store.orders.find((o) => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: "Order not found" });

  const { dnkCentreId } = req.body as { dnkCentreId: string };
  if (!dnkCentreId) {
    return res.status(400).json({ error: "dnkCentreId is required" });
  }

  const documents = getDocumentsForOrder(order.id);
  if (documents.length === 0) {
    return res.status(400).json({
      error: "Export documents must be generated before creating a DNK shipment",
    });
  }

  try {
    const shipment = createShipment(order, dnkCentreId);
    res.status(201).json({ shipment, timeline: getFullTimeline(shipment) });
  } catch (err) {
    res.status(400).json({ error: (err as Error).message });
  }
});

// ---------------------------------------------------------------------------
// Tracking (used by seller, buyer, admin)
// ---------------------------------------------------------------------------
ordersRouter.get("/:id/tracking", (req, res) => {
  const order = store.orders.find((o) => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: "Order not found" });

  const shipment = getShipmentByOrderId(order.id);
  if (!shipment) {
    return res.status(404).json({ error: "No shipment created for this order yet" });
  }

  res.json({
    shipment,
    timeline: getFullTimeline(shipment),
    events: getTrackingEvents(shipment.id),
  });
});


