// ============================================================================
// Frontend copies of backend domain types (kept in sync manually - this is
// a small prototype without a shared package, see backend/src/models/types.ts
// for the source of truth).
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

export interface Verification {
  identityVerified: boolean;
  businessDetailsVerified: boolean;
  productOriginDeclared: boolean;
  exportEligible: boolean;
}

export interface SellerProfile {
  id: string;
  userId: string;
  businessName: string;
  location: string;
  bio?: string;
  craftFocus?: string;
  verificationStatus: VerificationStatus;
  trustStatus: "not_ready" | "export_ready";
  successfulShipments: number;
  totalOrders: number;
  sellerSince: string;
  verification: Verification;
}

export type ProductStatus = "draft" | "ai_generated" | "published";

export interface ProductDimensions {
  length: number;
  width: number;
  height: number;
}

export interface AIListingContent {
  title: string;
  description: string;
  shortDescription: string;
  keywords: string[];
  suggestedCategory: string;
  highlights: string[];
  craftStory: string;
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
  material?: string;
  aiListing?: AIListingContent;
  price: number;
  weight: number;
  dimensions: ProductDimensions;
  origin: string;
  quantity: number;
  images: string[];
  status: ProductStatus;
  createdAt: string;
  seller?: SellerProfile;
}

export type OrderStatus =
  | "placed"
  | "preparing_export"
  | "export_ready"
  | "documents_generated"
  | "dnk_created"
  | "in_transit"
  | "delivered";

export interface Order {
  id: string;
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
  score: number;
  complete: boolean;
}

export interface ExportReadinessAction {
  id: string;
  label: string;
  description: string;
  whyItMatters: string;
  category: "documentation" | "destinationRequirements" | "shippingInfo";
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
  score: number;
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
  id: string;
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

export interface TimelineStage {
  status: string;
  description: string;
  location: string | null;
  timestamp: string | null;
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

export interface OrderDetail {
  order: Order;
  product?: Product;
  seller?: SellerProfile;
  buyer?: User;
  readiness?: ExportReadiness;
  documents: ExportDocument[];
  shipment?: DNKShipment;
}

export interface SellerDashboardSummary {
  totalProducts: number;
  activeOrders: number;
  successfulShipments: number;
  pendingExportActions: number;
  exportReadinessAvg: number;
  recentOrders: {
    id: string;
    productName?: string;
    destination: string;
    totalAmount: number;
    status: OrderStatus;
    readinessScore: number;
  }[];
}
