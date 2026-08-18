// ============================================================================
// Local dev / traditional server entry point.
//
// On Vercel, api/index.ts is used instead (it imports the same `app` from
// ./app and exports it as a serverless function handler - no .listen()).
// ============================================================================

import "dotenv/config";
import { app } from "./app";

const PORT = process.env.PORT || 4000;

app.listen(PORT, () => {
  console.log(`DNK backend prototype listening on http://localhost:${PORT}`);
});
