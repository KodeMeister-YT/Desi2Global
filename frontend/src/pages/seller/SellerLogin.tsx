// ============================================================================
// Seller login / onboarding page.
// ============================================================================

import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { PublicLayout } from "../../components/Layout";
import { Button, Card } from "../../components/ui";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";

export default function SellerLogin() {
  const { loginAsDemo, loginWithEmail } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [email, setEmail] = useState("meena.ben@demo.dnk");
  const [isLoading, setIsLoading] = useState(false);

  const handleDemo = async () => {
    setIsLoading(true);
    try {
      await loginAsDemo("seller");
      showToast("Signed in as Meena Ben (Meena Handicrafts)", "success");
      navigate("/seller/dashboard");
    } catch {
      showToast("Could not log in. Is the backend running?", "error");
    } finally {
      setIsLoading(false);
    }
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const user = await loginWithEmail(email);
      if (user.role !== "seller") {
        showToast("This email is not registered as a seller.", "error");
        return;
      }
      showToast(`Welcome back, ${user.name}`, "success");
      navigate("/seller/dashboard");
    } catch (err: any) {
      showToast(err?.message ?? "Login failed", "error");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <PublicLayout>
      <div className="max-w-md mx-auto px-6 py-16">
        <h1 className="text-2xl font-semibold text-ink-950">Seller Login</h1>
        <p className="text-sm text-slate-500 mt-2">
          Sign in to manage your products, orders and export shipments.
        </p>

        <Card className="p-6 mt-6">
          <Button className="w-full" onClick={handleDemo} disabled={isLoading}>
            Try Seller Demo (Meena Ben)
          </Button>
          <div className="flex items-center gap-3 my-5">
            <div className="flex-1 h-px bg-slate-200" />
            <span className="text-xs text-slate-400">OR</span>
            <div className="flex-1 h-px bg-slate-200" />
          </div>
          <form onSubmit={handleEmailLogin} className="space-y-3">
            <div>
              <label className="text-sm font-medium text-ink-950">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                placeholder="you@example.com"
              />
            </div>
            <Button
              type="submit"
              variant="outline"
              className="w-full"
              disabled={isLoading}
            >
              Continue with email
            </Button>
          </form>
          <p className="text-xs text-slate-400 mt-4">
            This is a hackathon demo &mdash; there are no passwords. Any seeded
            seller email will sign you in directly.
          </p>
        </Card>
      </div>
    </PublicLayout>
  );
}
