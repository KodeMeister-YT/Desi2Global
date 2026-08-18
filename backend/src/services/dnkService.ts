// ============================================================================
// dnkService
//
// SIMULATION LAYER ONLY.
//
// This service represents the abstraction boundary between our platform and
// the real Dak Ghar Niryat Kendra / India Post / government export
// infrastructure:
//
//   Our Platform
//        |
//   DNK Integration Layer  <-- this file
//        |
//   Official DNK / Government APIs
//        |
//   ICEGATE / ICES / PFMS / EDPMS
//
// None of the lower layers are implemented or contacted. All responses
// below are simulated/mocked. In a real deployment, `createShipment` would
// call an authenticated government/DNK API and return real data - here it
// deterministically fabricates a plausible response so the demo flow works
// end-to-end without any external dependency.
// ============================================================================

import { store } from "../data/store";
import { DNKCentre, DNKShipment, Order } from "../models/types";
import { nextShipmentId, randomPbeNumber } from "../utils/ids";
import { seedTrackingTimeline } from "./trackingService";

export function listDNKCentres(): DNKCentre[] {
  return store.dnkCentres;
}

/**
 * Simulates submitting a shipment to the DNK / India Post export system.
 * Always succeeds for the demo. Returns a fabricated PBE number, shipment
 * ID and initial "Submitted" status, then seeds a tracking timeline.
 */
export function createShipment(order: Order, dnkCentreId: string): DNKShipment {
  const centre = store.dnkCentres.find((c) => c.id === dnkCentreId);
  if (!centre) {
    throw new Error(`Unknown DNK centre: ${dnkCentreId}`);
  }

  const existing = store.shipments.find((s) => s.orderId === order.id);
  if (existing) return existing;

  const shipmentId = nextShipmentId();

  const shipment: DNKShipment = {
    id: shipmentId,
    orderId: order.id,
    dnkLocation: centre.name,
    dnkLocationState: centre.state,
    pbeNumber: randomPbeNumber(),
    customsStatus: "pending",
    shipmentStatus: "submitted",
    trackingId: shipmentId,
    createdAt: new Date().toISOString(),
  };

  store.shipments.push(shipment);
  order.status = "dnk_created";

  seedTrackingTimeline(shipment);

  return shipment;
}

export function getShipmentByOrderId(orderId: string): DNKShipment | undefined {
  return store.shipments.find((s) => s.orderId === orderId);
}

export function getShipmentById(shipmentId: string): DNKShipment | undefined {
  return store.shipments.find((s) => s.id === shipmentId);
}
