// ============================================================================
// documentService
//
// Simulates generation of export documentation. Produces demo document
// records (NOT real government/customs documents) that the seller can
// "generate" once export readiness reaches 100%.
// ============================================================================

import { store } from "../data/store";
import { DocumentType, ExportDocument } from "../models/types";
import { randomId } from "../utils/ids";

const DOCUMENT_DEFINITIONS: { type: DocumentType; label: string }[] = [
  { type: "commercial_invoice", label: "Commercial Invoice" },
  { type: "export_declaration", label: "Export Declaration" },
  { type: "product_details", label: "Product Details" },
  { type: "buyer_details", label: "Buyer Details" },
  { type: "shipping_information", label: "Shipping Information" },
];

export function getDocumentsForOrder(orderId: string): ExportDocument[] {
  return store.documents.filter((d) => d.orderId === orderId);
}

/**
 * Generates the full document set for an order. Idempotent - calling it
 * again simply returns the already-generated documents.
 */
export function generateDocuments(orderId: string): ExportDocument[] {
  const existing = getDocumentsForOrder(orderId);
  if (existing.length > 0) {
    return existing.map((doc) => {
      doc.status = "generated";
      doc.generatedAt = doc.generatedAt ?? new Date().toISOString();
      return doc;
    });
  }

  const generatedAt = new Date().toISOString();
  const docs: ExportDocument[] = DOCUMENT_DEFINITIONS.map((def) => ({
    id: randomId("doc"),
    orderId,
    type: def.type,
    label: def.label,
    status: "generated",
    generatedAt,
  }));

  store.documents.push(...docs);
  return docs;
}
