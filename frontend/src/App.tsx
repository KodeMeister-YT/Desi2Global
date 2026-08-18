// ============================================================================
// App routes.
// ============================================================================

import React from "react";
import { Route, Routes } from "react-router-dom";
import LandingPage from "./pages/LandingPage";

import SellerLogin from "./pages/seller/SellerLogin";
import SellerDashboard from "./pages/seller/SellerDashboard";
import SellerVerification from "./pages/seller/SellerVerification";
import SellerProducts from "./pages/seller/SellerProducts";
import AddProduct from "./pages/seller/AddProduct";
import AIListingAssistant from "./pages/seller/AIListingAssistant";
import ProductPreview from "./pages/seller/ProductPreview";
import SellerOrders from "./pages/seller/SellerOrders";
import SellerOrderDetail from "./pages/seller/SellerOrderDetail";
import ExportReadinessPage from "./pages/seller/ExportReadinessPage";
import ExportDocumentsPage from "./pages/seller/ExportDocumentsPage";
import DnkSelectionPage from "./pages/seller/DnkSelectionPage";
import ShipmentTrackingPage from "./pages/seller/ShipmentTrackingPage";

import MarketplaceHome from "./pages/marketplace/MarketplaceHome";
import ProductDetails from "./pages/marketplace/ProductDetails";
import SellerTrustProfile from "./pages/marketplace/SellerTrustProfile";
import Checkout from "./pages/marketplace/Checkout";

import BuyerLogin from "./pages/buyer/BuyerLogin";
import BuyerOrders from "./pages/buyer/BuyerOrders";
import BuyerOrderTracking from "./pages/buyer/BuyerOrderTracking";

import AdminLogin from "./pages/admin/AdminLogin";
import AdminOverview from "./pages/admin/AdminOverview";
import AdminShipments from "./pages/admin/AdminShipments";
import AdminOrderDetail from "./pages/admin/AdminOrderDetail";

import { ProtectedRoute } from "./components/ProtectedRoute";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />

      {/* Marketplace / buyer public routes */}
      <Route path="/marketplace" element={<MarketplaceHome />} />
      <Route path="/product/:id" element={<ProductDetails />} />
      <Route path="/seller-profile/:id" element={<SellerTrustProfile />} />
      <Route path="/checkout/:id" element={<Checkout />} />

      {/* Buyer auth + orders */}
      <Route path="/buyer/login" element={<BuyerLogin />} />
      <Route
        path="/buyer/orders"
        element={
          <ProtectedRoute role="buyer">
            <BuyerOrders />
          </ProtectedRoute>
        }
      />
      <Route path="/buyer/orders/:id" element={<BuyerOrderTracking />} />

      {/* Seller */}
      <Route path="/seller/login" element={<SellerLogin />} />
      <Route
        path="/seller/dashboard"
        element={
          <ProtectedRoute role="seller">
            <SellerDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/seller/verification"
        element={
          <ProtectedRoute role="seller">
            <SellerVerification />
          </ProtectedRoute>
        }
      />
      <Route
        path="/seller/products"
        element={
          <ProtectedRoute role="seller">
            <SellerProducts />
          </ProtectedRoute>
        }
      />
      <Route
        path="/seller/products/new"
        element={
          <ProtectedRoute role="seller">
            <AddProduct />
          </ProtectedRoute>
        }
      />
      <Route
        path="/seller/products/:id/ai"
        element={
          <ProtectedRoute role="seller">
            <AIListingAssistant />
          </ProtectedRoute>
        }
      />
      <Route
        path="/seller/products/:id/preview"
        element={
          <ProtectedRoute role="seller">
            <ProductPreview />
          </ProtectedRoute>
        }
      />
      <Route
        path="/seller/orders"
        element={
          <ProtectedRoute role="seller">
            <SellerOrders />
          </ProtectedRoute>
        }
      />
      <Route
        path="/seller/orders/:id"
        element={
          <ProtectedRoute role="seller">
            <SellerOrderDetail />
          </ProtectedRoute>
        }
      />
      <Route
        path="/seller/orders/:id/export-readiness"
        element={
          <ProtectedRoute role="seller">
            <ExportReadinessPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/seller/orders/:id/documents"
        element={
          <ProtectedRoute role="seller">
            <ExportDocumentsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/seller/orders/:id/dnk"
        element={
          <ProtectedRoute role="seller">
            <DnkSelectionPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/seller/shipments/:id"
        element={
          <ProtectedRoute role="seller">
            <ShipmentTrackingPage />
          </ProtectedRoute>
        }
      />

      {/* Admin */}
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route
        path="/admin"
        element={
          <ProtectedRoute role="admin">
            <AdminOverview />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/shipments"
        element={
          <ProtectedRoute role="admin">
            <AdminShipments />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/orders/:id"
        element={
          <ProtectedRoute role="admin">
            <AdminOrderDetail />
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<LandingPage />} />
    </Routes>
  );
}
