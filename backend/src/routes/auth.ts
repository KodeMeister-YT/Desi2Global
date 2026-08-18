// ============================================================================
// auth routes
//
// Simple demo authentication. No passwords, no sessions/JWTs - the client
// simply asks for one of the three demo accounts (or logs in with an email
// that matches a seeded user) and receives back the user + role. This is
// intentionally minimal: production-grade auth is explicitly out of scope
// for this MVP per the project brief.
// ============================================================================

import { Router } from "express";
import { store } from "../data/store";
import {
  DEMO_ADMIN_USER_ID,
  DEMO_BUYER_USER_ID,
  DEMO_SELLER_USER_ID,
} from "../data/seed";

export const authRouter = Router();

authRouter.post("/demo-login", (req, res) => {
  const { role } = req.body as { role?: string };

  const idByRole: Record<string, string> = {
    seller: DEMO_SELLER_USER_ID,
    buyer: DEMO_BUYER_USER_ID,
    admin: DEMO_ADMIN_USER_ID,
  };

  const userId = role && idByRole[role];
  if (!userId) {
    return res.status(400).json({ error: "role must be seller, buyer, or admin" });
  }

  const user = store.users.find((u) => u.id === userId);
  if (!user) {
    return res.status(404).json({ error: "Demo user not found" });
  }

  const sellerProfile =
    user.role === "seller"
      ? store.sellerProfiles.find((p) => p.userId === user.id)
      : undefined;

  res.json({ user, sellerProfile });
});

authRouter.post("/login", (req, res) => {
  const { email } = req.body as { email?: string };
  const user = store.users.find(
    (u) => u.email.toLowerCase() === (email || "").toLowerCase()
  );

  if (!user) {
    return res.status(404).json({
      error: "No account found for this email. Try one of the demo accounts.",
    });
  }

  const sellerProfile =
    user.role === "seller"
      ? store.sellerProfiles.find((p) => p.userId === user.id)
      : undefined;

  res.json({ user, sellerProfile });
});
