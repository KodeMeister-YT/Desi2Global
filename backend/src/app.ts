// ============================================================================
// Express app definition (no .listen() here).
//
// Split out from server.ts so the same app can be used both by the local
// dev server (server.ts, which calls app.listen) and by the Vercel
// serverless entry point (api/index.ts, which just exports this app).
// ============================================================================

import express from "express";
import cors from "cors";
import { seedDatabase } from "./data/seed";
import { authRouter } from "./routes/auth";
import { productsRouter } from "./routes/products";
import { marketplaceRouter } from "./routes/marketplace";
import { ordersRouter } from "./routes/orders";
import { sellersRouter } from "./routes/sellers";
import { adminRouter } from "./routes/admin";
import { shipmentsRouter } from "./routes/shipments";

export const app = express();

app.use(cors({ origin: process.env.CORS_ORIGIN || "*" }));
app.use(express.json());

// Seed the in-memory store with demo data on module load (server start /
// serverless cold start).
//
// IMPORTANT (serverless caveat): on Vercel this store lives in the memory
// of a single serverless function instance. It resets on cold start and
// is NOT guaranteed to be shared across concurrent invocations if Vercel
// spins up more than one instance under load. For a solo/sequential demo
// this is generally fine, but it is not a durable database - see the
// README for details and for how to swap in real Postgres/Supabase.
seedDatabase();

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", mode: "prototype", note: "SIH1413 DNK MVP backend" });
});

// Reset demo data at any point during a demo/judging session.
app.post("/api/reset-demo", (_req, res) => {
  seedDatabase();
  res.json({ status: "reset" });
});

app.use("/api/auth", authRouter);
app.use("/api/products", productsRouter);
app.use("/api/marketplace", marketplaceRouter);
app.use("/api/orders", ordersRouter);
app.use("/api/sellers", sellersRouter);
app.use("/api/admin", adminRouter);
app.use("/api/shipments", shipmentsRouter);

app.use((_req, res) => {
  res.status(404).json({ error: "Not found" });
});

// Centralized error handler. Any synchronous throw or next(err) call from a
// route handler that wasn't already caught locally ends up here instead of
// leaking Express's default HTML/stack-trace error page.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error("[unhandled error]", err);
  res.status(500).json({ error: "Internal server error" });
});
