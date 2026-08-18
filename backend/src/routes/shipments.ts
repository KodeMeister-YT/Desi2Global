// ============================================================================
// shipment routes
//
// Lets any caller with a shipment ID (e.g. the seller's shipment tracking
// page, reached via /seller/shipments/:shipmentId) fetch that shipment's
// tracking timeline directly - without needing to go through the
// admin-only shipments listing (which would expose every seller's
// shipments, not just the caller's).
// ============================================================================

import { Router } from "express";
import { getFullTimeline, getTrackingEvents } from "../services/trackingService";
import { getShipmentById } from "../services/dnkService";

export const shipmentsRouter = Router();

shipmentsRouter.get("/:id/tracking", (req, res) => {
  const shipment = getShipmentById(req.params.id);
  if (!shipment) return res.status(404).json({ error: "Shipment not found" });

  res.json({
    shipment,
    timeline: getFullTimeline(shipment),
    events: getTrackingEvents(shipment.id),
  });
});
