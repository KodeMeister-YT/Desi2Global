// ============================================================================
// Buyer login page (demo).
// ============================================================================

import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { PublicLayout } from "../../components/Layout";
import { Button, Card } from "../../components/ui";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";

export default function BuyerLogin() {
  const { loginAsDemo } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);

  const handleDemo = async () => {
    setIsLoading(true);
    try {
      await loginAsDemo("buyer");
      showToast("Signed in as Sarah Williams (USA)", "success");
      navigate("/marketplace");
    } catch {
      showToast("Could not log in. Is the backend running?", "error");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <PublicLayout>
      <div className="max-w-md mx-auto px-6 py-16">
        <h1 className="text-2xl font-semibold text-ink-950">Buyer Login</h1>
        <p className="text-sm text-slate-500 mt-2">
          Sign in to browse the marketplace and track your orders.
        </p>
        <Card className="p-6 mt-6">
          <Button className="w-full" onClick={handleDemo} disabled={isLoading}>
            {isLoading ? "Signing in..." : "Try Buyer Demo (Sarah Williams)"}
          </Button>
          <p className="text-xs text-slate-400 mt-4">
            This is a hackathon demo - checkout works without signing in too.
          </p>
        </Card>
      </div>
    </PublicLayout>
  );
}
