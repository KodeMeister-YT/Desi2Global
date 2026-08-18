// ============================================================================
// Domain models for the DNK Export Marketplace prototype (SIH1413).
// These are in-memory TypeScript models. In a production system these would
// map to Postgres/Supabase tables, but for the MVP we keep everything as
// plain typed objects backed by the in-memory store in `data/store.ts`.
// ============================================================================

export type UserRole = "seller" | "buyer" | "admin";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: string;
}

export type VerificationStatus = "unverified" | "pending" | "verified";

export interface SellerProfile {
  id: string;
  userId: string;
  businessName: string;
  location: string; // e.g. "Kutch, Gujarat, India"
  bio?: string;
  // Short label for the seller's primary craft/specialty, e.g. "Traditional
  // Kutch Embroidery". Shown on the Seller Trust Profile under Product
  // Origin so buyers see the craft, not just a verification badge.
  craftFocus?: string;
  verificationStatus: VerificationStatus;
  trustStatus: "not_ready" | "export_ready";
  successfulShipments: number;
  totalOrders: number;
  sellerSince: string; // year, e.g. "2026"
  verification: Verification;
}

export interface Verification {
  identityVerified: boolean;
  businessDetailsVerified: boolean;
  productOriginDeclared: boolean;
  exportEligible: boolean;
}

export type ProductStatus = "draft" | "ai_generated" | "published";

export interface ProductDimensions {
  length: number; // cm
  width: number; // cm
  height: number; // cm
}

export interface AIListingContent {
  title: string;
  description: string;
  shortDescription: string;
  keywords: string[];
  suggestedCategory: string;
  highlights: string[];
  // Short "craft story" paragraph emphasizing artisan identity, regional
  // craft and authenticity - shown on product details as a differentiator
  // from a generic e-commerce listing.
  craftStory: string;
  // Material/technique summary (e.g. "Cotton base fabric with hand
  // embroidery thread and mirror work"). Optional because older/mock
  // listings generated before this field existed may not have it.
  material?: string;
  generatedAt: string;
  source: "llm" | "mock";
}

export interface Product {
  id: string;
  sellerId: string;
  name: string;
  category: string;
  description: string;
  // Material the product is made from, as declared by the seller (e.g.
  // "Cotton, mirror work, thread embroidery"). Feeds into the AI listing's
  // craft story/material fields.
  material?: string;
  aiListing?: AIListingContent;
  price: number; // INR
  weight: number; // kg
  dimensions: ProductDimensions;
  origin: string;
  quantity: number;
  images: string[];
  status: ProductStatus;
  createdAt: string;
}

export type OrderStatus =
  | "placed"
  | "preparing_export"
  | "export_ready"
  | "documents_generated"
  | "dnk_created"
  | "in_transit"
  | "delivered";

export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  quantity: number;
  unitPrice: number;
}

export interface Order {
  id: string; // e.g. DNK-ORD-2026-001
  buyerId: string;
  sellerId: string;
  productId: string;
  quantity: number;
  destinationCountry: string;
  buyerName: string;
  buyerEmail: string;
  buyerAddress: string;
  productPrice: number;
  shippingEstimate: number;
  platformFee: number;
  totalAmount: number;
  sellerEarnings: number;
  status: OrderStatus;
  createdAt: string;
}

export interface ExportReadinessCategoryScore {
  label: string;
  score: number; // 0-100
  complete: boolean;
}

export interface ExportReadinessAction {
  id: string;
  label: string;
  description: string;
  // Plain-language reason this step matters, shown alongside the action so
  // a first-time exporter understands *why* it's required, not just that
  // it's required. Kept separate from `description` (which says what to
  // do) so the UI can show both without one giant paragraph.
  whyItMatters: string;
  category: keyof Pick<
    ExportReadinessBreakdown,
    "documentation" | "destinationRequirements" | "shippingInfo"
  >;
  complete: boolean;
}

export interface ExportReadinessBreakdown {
  sellerInfo: ExportReadinessCategoryScore;
  productInfo: ExportReadinessCategoryScore;
  shippingInfo: ExportReadinessCategoryScore;
  documentation: ExportReadinessCategoryScore;
  destinationRequirements: ExportReadinessCategoryScore;
}

export interface ExportReadiness {
  orderId: string;
  breakdown: ExportReadinessBreakdown;
  score: number; // overall 0-100
  status: "not_ready" | "in_progress" | "ready_for_dnk_submission";
  pendingActions: ExportReadinessAction[];
}

export type DocumentType =
  | "commercial_invoice"
  | "export_declaration"
  | "product_details"
  | "buyer_details"
  | "shipping_information";

export interface ExportDocument {
  id: string;
  orderId: string;
  type: DocumentType;
  label: string;
  status: "pending" | "generated";
  generatedAt?: string;
}

export type CustomsStatus = "pending" | "processing" | "cleared";
export type ShipmentStatus =
  | "submitted"
  | "parcel_accepted"
  | "customs_processing"
  | "international_transit"
  | "delivered";

export interface DNKShipment {
  id: string; // e.g. IND-DNK-001
  orderId: string;
  dnkLocation: string;
  dnkLocationState: string;
  pbeNumber: string;
  customsStatus: CustomsStatus;
  shipmentStatus: ShipmentStatus;
  trackingId: string;
  createdAt: string;
}

export interface TrackingEvent {
  id: string;
  shipmentId: string;
  status: string;
  location: string;
  description: string;
  timestamp: string;
  complete: boolean;
  current: boolean;
}

export interface DNKCentre {
  id: string;
  name: string;
  state: string;
  dnkEnabled: boolean;
  internationalShipping: boolean;
  trackingAvailable: boolean;
}
