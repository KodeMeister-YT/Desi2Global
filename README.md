# DNK Export Kendra — SIH1413 Prototype

**"From local artisan to global customer, with DNK as the trusted export backbone."**

A hackathon MVP for SIH1413 (Dak Ghar Niryat Kendra). It's a trusted digital
export marketplace and export-assistance platform that closes the gap between
*"I have a product"* and *"an international customer bought my product and it
was successfully exported."*

This is a **prototype**, not a production government system. It does **not**
rebuild the India Post/DNK portal, and does **not** connect to any real
customs, payment, or government infrastructure. All of that is simulated —
see [Simulated DNK Integration](#simulated-dnk-integration) below.

---

## Overview

The app follows one polished end-to-end journey:

```
Artisan → AI Listing → Global Buyer → Export Ready → DNK → Delivered
```

1. A seller (artisan) signs up, gets a simulated verification, and adds a
   handmade product.
2. An AI Listing Assistant turns basic product info into an
   international-ready listing (title, description, keywords, highlights).
   The seller can edit everything before publishing.
3. The product appears in the international marketplace, where buyers see
   the seller's trust profile (verification, origin, shipment history).
4. A buyer checks out (simulated payment) and an order is created.
5. The platform runs an **Export Readiness Engine** against the order,
   scoring it across 5 categories and listing exactly what's missing in
   plain language.
6. Once the seller completes the missing steps and readiness hits 100%,
   demo export documents are generated.
7. The seller picks a DNK/export centre and creates a **simulated** DNK
   shipment (PBE number, shipment ID).
8. Both the seller and the buyer can follow a tracking timeline as an
   admin/DNK operator advances the shipment through customs → transit →
   delivered.

## Tech stack

- **Frontend:** React + TypeScript + Vite + Tailwind CSS + React Router
- **Backend:** Node.js + Express + TypeScript
- **Data:** in-memory data store seeded on boot (see [Why an in-memory store](#why-an-in-memory-store-instead-of-supabasepostgres) below)
- **AI:** LLM-backed listing generator with an automatic mock fallback
- **Auth:** demo-only auth (seller/buyer/admin), no passwords

## Architecture

```
frontend/   React app (Vite dev server, proxies /api -> backend)
  vercel.json    SPA rewrite config for Vercel static hosting
backend/    Express API
  src/
    models/       TypeScript domain types
    data/          in-memory store + seed data
    services/      business logic, one file per concern:
      aiService.ts          - AI listing generation (LLM or mock)
      exportService.ts      - Export Readiness Engine
      documentService.ts    - simulated document generation
      dnkService.ts         - DNK Integration Layer (simulated)
      trackingService.ts    - shipment tracking timeline
      pricingService.ts     - transparent pricing/fee calculation
      lookupService.ts       - cross-entity joins (product+seller, order detail, etc.)
    routes/        Express routers per resource (auth, products, marketplace,
                    orders, sellers, admin)
    app.ts         Express app definition (no .listen()) - shared by both
                    the local dev server and the Vercel serverless function
    server.ts      local dev entry point (calls app.listen())
  api/
    index.ts       Vercel serverless entry point (exports the same app)
  vercel.json      routes all requests to api/index.ts
```

The backend is built as a set of **service abstractions** so any of them
(especially `dnkService`) could be swapped for a real integration later
without touching the routes or the frontend.

### Why an in-memory store instead of Supabase/Postgres?

The brief allows either, with a fallback to a mock data/service layer if DB
setup becomes a blocker. To keep the hackathon demo 100% reliable with zero
setup friction (no DB credentials, no migrations, no risk of a flaky
connection during judging), this MVP uses a typed in-memory store
(`backend/src/data/store.ts`) seeded on every server boot
(`backend/src/data/seed.ts`). All reads/writes go through service functions,
so replacing this with real Postgres/Supabase later is a matter of
re-implementing `store.ts` and the service functions — no route or UI code
would need to change.

## Features

- **Seller:** login/onboarding, dashboard (products, orders, shipments,
  pending export actions, average export readiness), simulated
  verification workflow, add product, AI Listing Assistant (generate /
  edit / regenerate / publish), product preview, order list & detail.
- **Export flow:** Export Readiness Engine (5-category breakdown, plain-
  language missing steps), simulated Export Documents (commercial invoice,
  export declaration, product/buyer/shipping details), DNK centre
  selection, simulated DNK shipment creation (PBE number), shipment
  tracking timeline.
- **Marketplace (buyer):** search + category filters, product cards with
  seller verification / DNK-enabled / tracking-available indicators,
  product details page with a prominent Seller Trust section, standalone
  seller trust profile page, checkout with a transparent price breakdown
  (product + shipping + flat platform fee, plus seller earnings), buyer
  order list and buyer-friendly tracking (no customs jargon).
- **Admin / DNK operator:** overview stats (export orders, pending
  documents, DNK shipments, customs pending, delivered), shipments list,
  order detail with buttons to advance the simulated shipment status
  (parcel accepted → customs processing → international transit →
  delivered), which immediately reflects on both seller and buyer tracking
  views.
- **Demo mode:** "Try Seller / Buyer / Admin Demo" buttons on the landing
  page and each login page log straight into a seeded account, no signup
  required.

## Setup

Requires Node.js 18+.

### Backend

```powershell
cd backend
npm install
npm run dev      # starts on http://localhost:4000, seeds demo data on boot
```

Other backend scripts: `npm run build` (tsc), `npm start` (run compiled
`dist/server.js`), `npm run typecheck`.

### Frontend

```powershell
cd frontend
npm install
npm run dev      # starts on http://localhost:5173, proxies /api to :4000
```

Other frontend scripts: `npm run build` (typecheck + production build),
`npm run preview`, `npm run typecheck`.

Open `http://localhost:5173` with the backend running — the frontend's Vite
dev server proxies all `/api/*` requests to the backend, so no CORS
configuration or extra setup is required.

### Resetting demo data

`POST http://localhost:4000/api/reset-demo` reseeds the in-memory store
(useful mid-demo if judges want to see the flow again from a clean state).
Restarting the backend also reseeds automatically.

## Deploying to Vercel

This repo is a monorepo with two independently deployable apps, so it
deploys to Vercel as **two separate Vercel projects** — one for
`backend/`, one for `frontend/`. Each has its own `vercel.json`.

### 1. Deploy the backend

1. In the Vercel dashboard, **Add New Project** → import this repo.
2. Set **Root Directory** to `backend`.
3. Framework preset: "Other" (Vercel will detect `vercel.json` and use
   `@vercel/node` to build `api/index.ts` as a serverless function).
4. Add environment variables (Project Settings → Environment Variables):
   - `OPENAI_API_KEY` — optional, see below.
   - `OPENAI_MODEL` — optional, defaults to `gpt-4o-mini`.
   - `CORS_ORIGIN` — set to your frontend's deployed URL once you have it
     (e.g. `https://dnk-frontend.vercel.app`). You can leave it unset for
     the first deploy and come back to set it after step 2.
5. Deploy. Note the resulting URL, e.g. `https://dnk-backend.vercel.app`.
6. Verify it: `https://dnk-backend.vercel.app/api/health` should return
   `{"status":"ok", ...}`.

### 2. Deploy the frontend

1. **Add New Project** again → import the same repo.
2. Set **Root Directory** to `frontend`.
3. Framework preset: Vite (auto-detected). Build command `npm run build`,
   output directory `dist` (Vercel fills these in automatically).
4. Add environment variable:
   - `VITE_API_URL` = `https://dnk-backend.vercel.app/api` (your backend
     URL from step 1, with `/api` appended).
5. Deploy. Note the resulting URL, e.g. `https://dnk-frontend.vercel.app`.
6. Go back to the **backend** project's `CORS_ORIGIN` env var and set it
   to this frontend URL, then redeploy the backend (or trigger a redeploy
   from the dashboard) so CORS is locked down to just your frontend.

Once both are deployed, open the frontend URL — demo mode buttons, the
marketplace, and the full seller → buyer → export → DNK → tracking flow
all work exactly as they do locally, since both talk to the same API
contract.

### Important caveat: in-memory data on serverless

The backend's data store (`backend/src/data/store.ts`) is a plain
in-memory object, reseeded on every cold start (see
[Why an in-memory store](#why-an-in-memory-store-instead-of-supabasepostgres)
above). On Vercel's serverless platform this has real consequences beyond
local dev:

- Each serverless function instance has its own memory. If Vercel scales
  to multiple concurrent instances (e.g. under load, or simply because
  requests land on different warm instances), an order placed against one
  instance may not be visible from another.
- Instances go cold and reseed after periods of inactivity, so data
  created earlier can simply disappear.

For a single judge/demo user clicking through the flow in one browser
session shortly after opening the site, this is generally fine in
practice, but it is **not** a durable multi-user deployment. If you need
that, swap `store.ts` for real Postgres/Supabase (the service-layer
architecture was deliberately built so only `store.ts` and the services
that touch it need to change — routes and the frontend are unaffected).

## Environment variables

Backend (`backend/.env` locally, or Vercel Project Settings in production
— see `backend/.env.example`):

| Variable | Default | Purpose |
|---|---|---|
| `PORT` | `4000` | Backend HTTP port (local dev only; ignored on Vercel) |
| `OPENAI_API_KEY` | _(none)_ | If set, the AI Listing Assistant calls the OpenAI Chat Completions API. If unset, or if the call fails for any reason, it automatically falls back to a realistic mock listing generator — the demo never breaks due to a missing/invalid key. |
| `OPENAI_MODEL` | `gpt-4o-mini` | Model used when `OPENAI_API_KEY` is set |
| `CORS_ORIGIN` | `*` | Origin allowed to call the API. Set to your deployed frontend's URL in production. |

Frontend (`frontend/.env` locally, or Vercel Project Settings in
production — see `frontend/.env.example`):

| Variable | Default | Purpose |
|---|---|---|
| `VITE_API_URL` | _(unset → `/api`)_ | Base URL of the backend API. Leave unset for local dev (Vite proxies `/api` to `localhost:4000`). Required in production: set to your deployed backend URL + `/api`. |

## Demo accounts

There are no passwords. Each role has a "Try demo" button that logs
straight in:

| Role | Name | How to log in |
|---|---|---|
| Seller | Meena Ben (Meena Handicrafts, Kutch, Gujarat) | Landing page → "Try Seller Demo", or `/seller/login` |
| Buyer | Sarah Williams (USA) | Landing page → "Try Buyer Demo", or `/buyer/login` |
| Admin / DNK Operator | DNK Operator | Landing page → "Try Admin Demo", or `/admin/login` |

The seller login page also accepts any seeded seller email (e.g.
`ravi.kumar@demo.dnk`, `lakshmi.devi@demo.dnk`) with no password.

The marketplace is seeded with 5 products across 3 sellers (handicrafts,
home decor, textiles, jewellery) so it looks populated from first load.

## Simulated DNK integration

**No real government or customs system is contacted anywhere in this
project.** The brief explicitly excludes real ICEGATE, ICES, PFMS, EDPMS,
India Post APIs, and real customs infrastructure — this prototype respects
that boundary end to end.

The abstraction is:

```
Our Platform
     |
DNK Integration Layer     <-- backend/src/services/dnkService.ts (this is as far as it goes)
     |
Official DNK / Government APIs      <-- NOT implemented
     |
ICEGATE / ICES / PFMS / EDPMS       <-- NOT implemented
```

`dnkService.createShipment(order, dnkCentreId)` fabricates a plausible
response (PBE number, shipment ID, "Submitted" status) instead of calling
any external system. `trackingService.ts` seeds and advances a shipment
timeline in memory; an admin manually advances it through the lifecycle
(parcel accepted → customs processing → international transit →
delivered) to demonstrate the full flow during judging.

Every screen that shows DNK/customs/export document data is labelled in the
UI as demo/simulated/prototype content, and the shipment creation screen
carries an explicit "Simulation / Prototype" badge.

## What's intentionally out of scope

Per the project brief, this MVP does not implement: real customs/ICEGATE/
PFMS/EDPMS/India Post integration, real payment processing, real KYC/
identity verification, a real tax engine, a full country-by-country
regulatory database, logistics optimization, a generic chatbot, a social
network, or a reviews system. Seller/product verification, export
readiness scoring, document generation, and DNK shipment/tracking are all
simulated so the one core export journey can be demonstrated end to end
without any external dependency.
