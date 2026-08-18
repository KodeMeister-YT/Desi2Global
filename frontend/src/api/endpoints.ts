// ============================================================================
// Typed endpoint wrappers grouped by resource. Keeps route strings in one
// place and gives every call site a typed response.
// ============================================================================

import { api } from "./client";
import {
  AIListingContent,
  DNKCentre,
  DNKShipment,
  ExportDocument,
  ExportReadiness,
  Order,
  OrderDetail,
  Product,
  SellerDashboardSummary,
  SellerProfile,
  TimelineStage,
  TrackingEvent,
  User,
} from "./types";

// ---------------------------------------------------------------------------
// Auth
// ---------------------------------------------------------------------------
export const authApi = {
  demoLogin: (role: "seller" | "buyer" | "admin") =>
    api.post<{ user: User; sellerProfile?: SellerProfile }>("/auth/demo-login", { role }),
  login: (email: string) =>
    api.post<{ user: User; sellerProfile?: SellerProfile }>("/auth/login", { email }),
};

// ---------------------------------------------------------------------------
// Sellers
// ---------------------------------------------------------------------------
export const sellerApi = {
  getById: (id: string) => api.get<{ seller: SellerProfile }>(`/sellers/${id}`),
  getByUserId: (userId: string) =>
    api.get<{ seller: SellerProfile }>(`/sellers/by-user/${userId}`),
  verify: (id: string) =>
    api.post<{ seller: SellerProfile }>(`/sellers/${id}/verify`),
  dashboard: (id: string) =>
    api.get<SellerDashboardSummary>(`/sellers/${id}/dashboard`),
};

// ---------------------------------------------------------------------------
// Products
// ---------------------------------------------------------------------------
export interface CreateProductInput {
  sellerId: string;
  name: string;
  category: string;
  description: string;
  material?: string;
  price: number;
  weight: number;
  dimensions?: { length: number; width: number; height: number };
  origin: string;
  quantity: number;
  images?: string[];
}

export const productApi = {
  listBySeller: (sellerId: string) =>
    api.get<{ products: Product[] }>(`/products?sellerId=${sellerId}`),
  getById: (id: string) => api.get<{ product: Product }>(`/products/${id}`),
  create: (input: CreateProductInput) =>
    api.post<{ product: Product }>("/products", input),
  update: (
    productId: string,
    updates: Partial<
      Pick<Product, "name" | "category" | "description" | "material" | "origin" | "price" | "weight" | "quantity">
    >
  ) => api.patch<{ product: Product }>(`/products/${productId}`, updates),
  generateAIListing: (productId: string) =>
    api.post<{ product: Product }>(`/products/${productId}/ai-listing`),
  updateAIListing: (productId: string, updates: Partial<AIListingContent>) =>
    api.patch<{ product: Product }>(`/products/${productId}/ai-listing`, updates),
  improveDescription: (productId: string) =>
    api.post<{ product: Product }>(`/products/${productId}/ai-listing/improve`),
  translate: (productId: string, text: string) =>
    api.post<{ original: string; translation: string }>(`/products/${productId}/translate`, {
      text,
    }),
  publish: (productId: string) =>
    api.post<{ product: Product }>(`/products/${productId}/publish`),
};

// ---------------------------------------------------------------------------
// Marketplace
// ---------------------------------------------------------------------------
export const marketplaceApi = {
  listProducts: (params?: { search?: string; category?: string }) => {
    const query = new URLSearchParams();
    if (params?.search) query.set("search", params.search);
    if (params?.category) query.set("category", params.category);
    const qs = query.toString();
    return api.get<{ products: Product[] }>(`/marketplace/products${qs ? `?${qs}` : ""}`);
  },
  categories: () => api.get<{ categories: string[] }>("/marketplace/categories"),
  getProduct: (id: string) =>
    api.get<{ product: Product }>(`/marketplace/products/${id}`),
};

// ---------------------------------------------------------------------------
// Orders
// ---------------------------------------------------------------------------
export interface CreateOrderInput {
  buyerId: string;
  productId: string;
  quantity: number;
  destinationCountry: string;
  buyerName: string;
  buyerEmail: string;
  buyerAddress: string;
}

export const orderApi = {
  create: (input: CreateOrderInput) =>
    api.post<{ order: Order; readiness: ExportReadiness }>("/orders", input),
  listBySeller: (sellerId: string) =>
    api.get<{ orders: OrderDetail[] }>(`/orders?sellerId=${sellerId}`),
  listByBuyer: (buyerId: string) =>
    api.get<{ orders: OrderDetail[] }>(`/orders?buyerId=${buyerId}`),
  getDetail: (orderId: string) => api.get<OrderDetail>(`/orders/${orderId}`),
  getReadiness: (orderId: string) =>
    api.get<{ readiness: ExportReadiness }>(`/orders/${orderId}/export-readiness`),
  completeAction: (orderId: string, actionId: string) =>
    api.post<{ readiness: ExportReadiness }>(
      `/orders/${orderId}/export-readiness/actions/${actionId}/complete`
    ),
  getDocuments: (orderId: string) =>
    api.get<{ documents: ExportDocument[] }>(`/orders/${orderId}/documents`),
  generateDocuments: (orderId: string) =>
    api.post<{ documents: ExportDocument[] }>(`/orders/${orderId}/documents/generate`),
  getDnkCentres: (orderId: string) =>
    api.get<{ centres: DNKCentre[] }>(`/orders/${orderId}/dnk-centres`),
  createShipment: (orderId: string, dnkCentreId: string) =>
    api.post<{ shipment: DNKShipment; timeline: TimelineStage[] }>(
      `/orders/${orderId}/dnk-shipment`,
      { dnkCentreId }
    ),
  getTracking: (orderId: string) =>
    api.get<{ shipment: DNKShipment; timeline: TimelineStage[]; events: TrackingEvent[] }>(
      `/orders/${orderId}/tracking`
    ),
};

// ---------------------------------------------------------------------------
// Admin
// ---------------------------------------------------------------------------
export const adminApi = {
  overview: () =>
    api.get<{
      exportOrders: number;
      pendingDocuments: number;
      dnkShipments: number;
      customsPending: number;
      delivered: number;
    }>("/admin/overview"),
  listShipments: () =>
    api.get<{
      shipments: {
        shipment: DNKShipment;
        order?: Order;
        productName?: string;
        sellerName?: string;
      }[];
    }>("/admin/shipments"),
  getOrder: (orderId: string) =>
    api.get<OrderDetail & { timeline: TimelineStage[] }>(`/admin/orders/${orderId}`),
  advanceShipment: (
    shipmentId: string,
    status: DNKShipment["shipmentStatus"],
    location?: string
  ) =>
    api.post<{ shipment: DNKShipment; event: TrackingEvent; timeline: TimelineStage[] }>(
      `/admin/shipments/${shipmentId}/advance`,
      { status, location }
    ),
};

// ---------------------------------------------------------------------------
// Shipments (read-only, scoped to a single shipment - used by the seller's
// shipment tracking page which only has a shipment ID, not an order ID)
// ---------------------------------------------------------------------------
export const shipmentApi = {
  getTracking: (shipmentId: string) =>
    api.get<{ shipment: DNKShipment; timeline: TimelineStage[]; events: TrackingEvent[] }>(
      `/shipments/${shipmentId}/tracking`
    ),
};

export const systemApi = {
  resetDemo: () => api.post<{ status: string }>("/reset-demo"),
};
