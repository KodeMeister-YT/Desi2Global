// ============================================================================
// Vercel serverless entry point.
//
// Any file under /api becomes a serverless function on Vercel. This one
// simply exports the shared Express app (see ../src/app.ts) - Vercel's
// Node.js runtime supports exporting an Express app instance directly as
// the request handler, so no adapter code is needed here.
//
// IMPORTANT: see the "Deploying to Vercel" section in the root README for
// the caveat about the in-memory data store on serverless infrastructure.
// ============================================================================

import { app } from "../src/app";

export default app;
