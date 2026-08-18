// ============================================================================
// lookupService
//
// Small helper functions for joining data across the in-memory store
// (e.g. attaching seller info to a product, or building the full order
// detail view used by seller/buyer/admin screens). Keeping these joins in
// one place avoids repeating them across route handlers.
// ============================================================================

import { store } from "../data/store";
import { Order, Product, SellerProfile } from "../models/types";

export function getSellerProfileById(sellerId: string): SellerProfile | undefined {
  return store.sellerProfiles.find((s) => s.id === sellerId);
}

export function getSellerProfileByUserId(userId: string): SellerProfile | undefined {
  return store.sellerProfiles.find((s) => s.userId === userId);
}

export function getUserById(userId: string) {
  return store.users.find((u) => u.id === userId);
}

export function withSeller(product: Product) {
  const seller = getSellerProfileById(product.sellerId);
  return { ...product, seller };
}

export function getProductWithSeller(productId: string) {
  const product = store.products.find((p) => p.id === productId);
  if (!product) return undefined;
  return withSeller(product);
}

export function getOrderDetail(order: Order) {
  const product = store.products.find((p) => p.id === order.productId);
  const seller = getSellerProfileById(order.sellerId);
  const buyer = getUserById(order.buyerId);
  const readiness = store.exportReadiness.find((r) => r.orderId === order.id);
  const documents = store.documents.filter((d) => d.orderId === order.id);
  const shipment = store.shipments.find((s) => s.orderId === order.id);

  return {
    order,
    product,
    seller,
    buyer,
    readiness,
    documents,
    shipment,
  };
}
