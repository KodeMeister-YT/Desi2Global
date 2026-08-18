// ============================================================================
// seller routes: profile, verification, dashboard summary stats
// ============================================================================

import { Router } from "express";
import { store } from "../data/store";
import { getSellerProfileByUserId } from "../services/lookupService";

export const sellersRouter = Router();

sellersRouter.get("/:id", (req, res) => {
  const seller = store.sellerProfiles.find((s) => s.id === req.params.id);
  if (!seller) return res.status(404).json({ error: "Seller not found" });
  res.json({ seller });
});

sellersRouter.get("/by-user/:userId", (req, res) => {
  const seller = getSellerProfileByUserId(req.params.userId);
  if (!seller) return res.status(404).json({ error: "Seller not found" });
  res.json({ seller });
});

// Simulated verification workflow. In a real system this would involve
// document upload + manual/government review. Here it simply flips the
// seller's verification flags to true.
sellersRouter.post("/:id/verify", (req, res) => {
  const seller = store.sellerProfiles.find((s) => s.id === req.params.id);
  if (!seller) return res.status(404).json({ error: "Seller not found" });

  seller.verification = {
    identityVerified: true,
    businessDetailsVerified: true,
    productOriginDeclared: true,
    exportEligible: true,
  };
  seller.verificationStatus = "verified";
  seller.trustStatus = "export_ready";

  res.json({ seller });
});

sellersRouter.get("/:id/dashboard", (req, res) => {
  const seller = store.sellerProfiles.find((s) => s.id === req.params.id);
  if (!seller) return res.status(404).json({ error: "Seller not found" });

  const products = store.products.filter((p) => p.sellerId === seller.id);
  const orders = store.orders.filter((o) => o.sellerId === seller.id);

  const activeOrders = orders.filter(
    (o) => o.status !== "delivered"
  ).length;
  const exportedOrders = orders.filter((o) => o.status === "delivered").length;
  const pendingExportActions = orders.filter((o) => {
    const readiness = store.exportReadiness.find((r) => r.orderId === o.id);
    return readiness && readiness.score < 100;
  }).length;

  const avgReadiness =
    orders.length > 0
      ? Math.round(
          orders.reduce((sum, o) => {
            const readiness = store.exportReadiness.find(
              (r) => r.orderId === o.id
            );
            return sum + (readiness?.score ?? 0);
          }, 0) / orders.length
        )
      : 0;

  const recentOrders = orders
    .slice()
    .reverse()
    .slice(0, 5)
    .map((o) => {
      const product = store.products.find((p) => p.id === o.productId);
      const readiness = store.exportReadiness.find((r) => r.orderId === o.id);
      return {
        id: o.id,
        productName: product?.name,
        destination: o.destinationCountry,
        totalAmount: o.totalAmount,
        status: o.status,
        readinessScore: readiness?.score ?? 0,
      };
    });

  res.json({
    totalProducts: products.length,
    activeOrders,
    successfulShipments: seller.successfulShipments + exportedOrders,
    pendingExportActions,
    exportReadinessAvg: avgReadiness,
    recentOrders,
  });
});
