// ============================================================================
// Thin fetch-based API client. All backend calls go through here so the rest
// of the app never touches raw fetch/URL details.
//
// BASE_URL resolution:
// - Local dev: defaults to "/api", which Vite's dev server proxies to the
//   backend (see vite.config.ts).
// - Production (Vercel): set VITE_API_URL to the deployed backend's URL
//   (e.g. https://dnk-backend.vercel.app/api). See root README for details.
// ============================================================================

const configuredUrl = import.meta.env.VITE_API_URL as string | undefined;
const BASE_URL = configuredUrl ? configuredUrl.replace(/\/$/, "") : "/api";

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const response = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });

  const isJson = response.headers
    .get("content-type")
    ?.includes("application/json");
  const data = isJson ? await response.json() : undefined;

  if (!response.ok) {
    const message =
      (data && (data.error || data.message)) ||
      `Request failed with status ${response.status}`;
    throw new ApiError(message, response.status);
  }

  return data as T;
}

export const api = {
  get: <T>(path: string) => request<T>(path, { method: "GET" }),
  post: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: "POST", body: body ? JSON.stringify(body) : undefined }),
  patch: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: "PATCH", body: body ? JSON.stringify(body) : undefined }),
};
