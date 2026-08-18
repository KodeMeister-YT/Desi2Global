// ============================================================================
// Admin / DNK Operator login page (demo).
// ============================================================================

import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { PublicLayout } from "../../components/Layout";
import { Button, Card } from "../../components/ui";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";

export default function AdminLogin() {
  const { loginAsDemo } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);

  const handleDemo = async () => {
    setIsLoading(true);
    try {
      await loginAsDemo("admin");
      showToast("Signed in as DNK Operator", "success");
      navigate("/admin");
    } catch {
      showToast("Could not log in. Is the backend running?", "error");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <PublicLayout>
      <div className="max-w-md mx-auto px-6 py-16">
        <h1 className="text-2xl font-semibold text-ink-950">Admin Login</h1>
        <p className="text-sm text-slate-500 mt-2">
          Sign in as the DNK Operator to manage shipments and orders.
        </p>
        <Card className="p-6 mt-6">
          <Button className="w-full" onClick={handleDemo} disabled={isLoading}>
            {isLoading ? "Signing in..." : "Try Admin Demo (DNK Operator)"}
          </Button>
        </Card>
      </div>
    </PublicLayout>
  );
}
