// ============================================================================
// Server entry point.
// ============================================================================

import "dotenv/config";
import express from "express";
import cors from "cors";
import { seedDatabase } from "./data/seed";
import { authRouter } from "./routes/auth";
import { productsRouter } from "./routes/products";
import { marketplaceRouter } from "./routes/marketplace";
import { ordersRouter } from "./routes/orders";
import { sellersRouter } from "./routes/sellers";
import { adminRouter } from "./routes/admin";

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

// Seed the in-memory store with demo data on startup.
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

app.use((_req, res) => {
  res.status(404).json({ error: "Not found" });
});

app.listen(PORT, () => {
  console.log(`DNK backend prototype listening on http://localhost:${PORT}`);
});
