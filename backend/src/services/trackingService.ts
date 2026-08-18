// ============================================================================
// trackingService
//
// Manages the simulated shipment tracking timeline. Seeds an initial
// timeline when a DNK shipment is created, and allows the admin/DNK
// operator to advance the shipment through subsequent stages.
// ============================================================================

import { store } from "../data/store";
import {
  DNKShipment,
  ShipmentStatus,
  TrackingEvent,
} from "../models/types";
import { randomId } from "../utils/ids";

// Ordered stages of the shipment lifecycle, mirrored by the UI timeline.
const STAGE_ORDER: {
  status: ShipmentStatus;
  label: string;
  description: string;
}[] = [
  {
    status: "submitted",
    label: "DNK Shipment Created",
    description: "Shipment submitted to the DNK Integration Layer (simulated).",
  },
  {
    status: "parcel_accepted",
    label: "Parcel Accepted",
    description: "Parcel physically accepted at the DNK export centre.",
  },
  {
    status: "customs_processing",
    label: "Customs Processing",
    description: "Shipment submitted for customs processing.",
  },
  {
    status: "international_transit",
    label: "International Transit",
    description: "Parcel has left India and is in international transit.",
  },
  {
    status: "delivered",
    label: "Delivered",
    description: "Parcel delivered to the international buyer.",
  },
];

export function seedTrackingTimeline(shipment: DNKShipment) {
  const now = new Date();
  const first = STAGE_ORDER[0];

  const event: TrackingEvent = {
    id: randomId("evt"),
    shipmentId: shipment.id,
    status: first.label,
    location: `${shipment.dnkLocation}, ${shipment.dnkLocationState}`,
    description: first.description,
    timestamp: now.toISOString(),
    complete: true,
    current: false,
  };

  store.trackingEvents.push(event);
  recomputeCurrentFlag(shipment.id);
}

export function getTrackingEvents(shipmentId: string): TrackingEvent[] {
  return store.trackingEvents
    .filter((e) => e.shipmentId === shipmentId)
    .sort((a, b) => a.timestamp.localeCompare(b.timestamp));
}

/**
 * Advances a shipment to the given status (used by the admin/DNK operator
 * dashboard). Appends a new tracking event and updates the shipment's
 * status fields. Only allows moving forward through the defined stage
 * order.
 */
export function advanceShipmentStatus(
  shipment: DNKShipment,
  targetStatus: ShipmentStatus,
  location?: string
): TrackingEvent {
  const stage = STAGE_ORDER.find((s) => s.status === targetStatus);
  if (!stage) {
    throw new Error(`Unknown shipment status: ${targetStatus}`);
  }

  const currentIndex = STAGE_ORDER.findIndex(
    (s) => s.status === shipment.shipmentStatus
  );
  const targetIndex = STAGE_ORDER.findIndex((s) => s.status === targetStatus);
  if (targetIndex <= currentIndex) {
    throw new Error(
      `Cannot move shipment status backward or repeat a stage: already at "${shipment.shipmentStatus}", requested "${targetStatus}"`
    );
  }
  if (targetIndex > currentIndex + 1) {
    throw new Error(
      `Cannot skip shipment stages: current stage is "${shipment.shipmentStatus}", next allowed stage is "${STAGE_ORDER[currentIndex + 1].status}"`
    );
  }

  shipment.shipmentStatus = targetStatus;
  if (targetStatus === "customs_processing") {
    shipment.customsStatus = "processing";
  }
  if (targetStatus === "international_transit" || targetStatus === "delivered") {
    shipment.customsStatus = "cleared";
  }

  const event: TrackingEvent = {
    id: randomId("evt"),
    shipmentId: shipment.id,
    status: stage.label,
    location: location || `${shipment.dnkLocation}, ${shipment.dnkLocationState}`,
    description: stage.description,
    timestamp: new Date().toISOString(),
    complete: true,
    current: false,
  };

  store.trackingEvents.push(event);
  recomputeCurrentFlag(shipment.id);

  return event;
}

function recomputeCurrentFlag(shipmentId: string) {
  const events = getTrackingEvents(shipmentId);
  events.forEach((e, idx) => {
    e.current = idx === events.length - 1;
  });
}

/**
 * Returns the full timeline (both completed events and upcoming stages)
 * for rendering a complete step-by-step UI, including stages that haven't
 * happened yet.
 */
export function getFullTimeline(shipment: DNKShipment) {
  const events = getTrackingEvents(shipment.id);
  const reachedIndex = STAGE_ORDER.findIndex(
    (s) => s.status === shipment.shipmentStatus
  );

  return STAGE_ORDER.map((stage, idx) => {
    const matchingEvent = events.find((e) => e.status === stage.label);
    return {
      status: stage.label,
      description: stage.description,
      location: matchingEvent?.location ?? null,
      timestamp: matchingEvent?.timestamp ?? null,
      complete: idx < reachedIndex || idx === reachedIndex,
      current: idx === reachedIndex,
    };
  });
}
