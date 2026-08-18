// ============================================================================
// exportService
//
// The "Export Readiness Engine". When an international order is created,
// this service produces an assessment across five categories and a list of
// concrete, plain-language actions the seller must complete before the
// order can be handed off to DNK.
// ============================================================================

import { store } from "../data/store";
import {
  ExportReadiness,
  ExportReadinessAction,
  ExportReadinessBreakdown,
  Order,
} from "../models/types";

/**
 * Builds the initial export readiness assessment for a freshly created
 * order. Seller info and product info are assumed complete (the seller is
 * already verified and the product already published), but shipping,
 * documentation and destination requirements start out incomplete -
 * mirroring a real cross-border shipment that always needs a few extra
 * steps completed before it can be exported.
 */
export function createInitialReadiness(order: Order): ExportReadiness {
  const breakdown: ExportReadinessBreakdown = {
    sellerInfo: { label: "Seller Information", score: 100, complete: true },
    productInfo: { label: "Product Information", score: 100, complete: true },
    shippingInfo: { label: "Shipping Information", score: 90, complete: false },
    documentation: { label: "Documentation", score: 60, complete: false },
    destinationRequirements: {
      label: "Destination Requirements",
      score: 70,
      complete: false,
    },
  };

  const pendingActions: ExportReadinessAction[] = [
    {
      id: `${order.id}-action-invoice`,
      label: "Commercial invoice",
      description: "This order still needs a commercial invoice.",
      whyItMatters:
        "A commercial invoice tells customs officials what's inside the package and its value, so it can pass through international checkpoints without delay.",
      category: "documentation",
      complete: false,
    },
    {
      id: `${order.id}-action-destination`,
      label: "Destination information",
      description: `Delivery details for ${order.destinationCountry} still need to be confirmed.`,
      whyItMatters:
        "Every destination country has its own address format and delivery rules. Confirming this now avoids the shipment getting stuck once it leaves India.",
      category: "destinationRequirements",
      complete: false,
    },
    {
      id: `${order.id}-action-packaging`,
      label: "Packaging & weight confirmation",
      description: "The final packed weight and size still need to be confirmed.",
      whyItMatters:
        "Shipping cost and the customs declaration are both based on the actual packed weight and dimensions, not just the product's listed weight.",
      category: "shippingInfo",
      complete: false,
    },
  ];

  const readiness: ExportReadiness = {
    orderId: order.id,
    breakdown,
    score: computeScore(breakdown),
    status: "in_progress",
    pendingActions,
  };

  store.exportReadiness.push(readiness);
  return readiness;
}

export function getReadiness(orderId: string): ExportReadiness | undefined {
  return store.exportReadiness.find((r) => r.orderId === orderId);
}

/**
 * Marks a pending action complete, bumps the relevant category score to
 * 100%, and recomputes the overall readiness score/status.
 */
export function completeAction(
  orderId: string,
  actionId: string
): ExportReadiness | undefined {
  const readiness = getReadiness(orderId);
  if (!readiness) return undefined;

  const action = readiness.pendingActions.find((a) => a.id === actionId);
  if (!action || action.complete) return readiness;

  action.complete = true;

  // If all actions for this category are complete, mark the category 100%.
  const remainingInCategory = readiness.pendingActions.some(
    (a) => a.category === action.category && !a.complete
  );
  if (!remainingInCategory) {
    readiness.breakdown[action.category].score = 100;
    readiness.breakdown[action.category].complete = true;
  }

  readiness.score = computeScore(readiness.breakdown);
  readiness.status =
    readiness.score >= 100 ? "ready_for_dnk_submission" : "in_progress";

  // Reflect readiness on the order status for the seller orders list.
  const order = store.orders.find((o) => o.id === orderId);
  if (order && readiness.status === "ready_for_dnk_submission") {
    order.status = "export_ready";
  }

  return readiness;
}

function computeScore(breakdown: ExportReadinessBreakdown): number {
  const values = Object.values(breakdown).map((c) => c.score);
  const avg = values.reduce((sum, v) => sum + v, 0) / values.length;
  return Math.round(avg);
}
