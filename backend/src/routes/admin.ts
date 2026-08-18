// ============================================================================
// admin / DNK operator routes
// ============================================================================

import { Router } from "express";
import { store } from "../data/store";
import { getOrderDetail } from "../services/lookupService";
import { advanceShipmentStatus, getFullTimeline } from "../services/trackingService";
import { ShipmentStatus } from "../models/types";

export const adminRouter = Router();

adminRouter.get("/overview", (_req, res) => {
  const exportOrders = store.orders.length;
  const pendingDocuments = store.orders.filter((o) => {
    const docs = store.documents.filter((d) => d.orderId === o.id);
    return docs.length === 0;
  }).length;
  const dnkShipments = store.shipments.length;
  const customsPending = store.shipments.filter(
    (s) => s.customsStatus !== "cleared"
  ).length;
  const delivered = store.shipments.filter(
    (s) => s.shipmentStatus === "delivered"
  ).length;

  res.json({
    exportOrders,
    pendingDocuments,
    dnkShipments,
    customsPending,
    delivered,
  });
});

adminRouter.get("/shipments", (_req, res) => {
  const shipments = store.shipments.map((shipment) => {
    const order = store.orders.find((o) => o.id === shipment.orderId);
    const product = order
      ? store.products.find((p) => p.id === order.productId)
      : undefined;
    const seller = order
      ? store.sellerProfiles.find((s) => s.id === order.sellerId)
      : undefined;

    return {
      shipment,
      order,
      productName: product?.name,
      sellerName: seller?.businessName,
    };
  });

  res.json({ shipments: shipments.reverse() });
});

adminRouter.get("/orders/:id", (req, res) => {
  const order = store.orders.find((o) => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: "Order not found" });

  const detail = getOrderDetail(order);
  const timeline = detail.shipment ? getFullTimeline(detail.shipment) : [];

  res.json({ ...detail, timeline });
});

const VALID_STATUSES: ShipmentStatus[] = [
  "submitted",
  "parcel_accepted",
  "customs_processing",
  "international_transit",
  "delivered",
];

adminRouter.post("/shipments/:id/advance", (req, res) => {
  const shipment = store.shipments.find((s) => s.id === req.params.id);
  if (!shipment) return res.status(404).json({ error: "Shipment not found" });

  const { status, location } = req.body as {
    status: ShipmentStatus;
    location?: string;
  };

  if (!VALID_STATUSES.includes(status)) {
    return res.status(400).json({ error: "Invalid status" });
  }

  let event;
  try {
    event = advanceShipmentStatus(shipment, status, location);
  } catch (err) {
    return res.status(400).json({ error: (err as Error).message });
  }

  // Keep order.status in sync with every shipment stage, not just the
  // final ones - otherwise the order list/detail views show stale status
  // while the shipment has already moved on.
  const order = store.orders.find((o) => o.id === shipment.orderId);
  if (order) {
    if (status === "delivered") {
      order.status = "delivered";
      const seller = store.sellerProfiles.find((s) => s.id === order.sellerId);
      if (seller) seller.successfulShipments += 1;
    } else if (status === "international_transit") {
      order.status = "in_transit";
    } else {
      // parcel_accepted / customs_processing: the order is actively moving
      // through the DNK pipeline but hasn't reached international transit
      // or delivery yet.
      order.status = "dnk_created";
    }
  }

  res.json({ shipment, event, timeline: getFullTimeline(shipment) });
});
