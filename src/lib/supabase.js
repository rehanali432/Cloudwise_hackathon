import { createClient } from "@supabase/supabase-js";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export class ScenarioStoreError extends Error {
  constructor(code, status, message, details = null) {
    super(message);
    this.name = "ScenarioStoreError";
    this.code = code;
    this.status = status;
    this.details = details;
  }
}

export function isValidUuid(value) {
  return typeof value === "string" && UUID_REGEX.test(value.trim());
}

/**
 * Inspects server-side Supabase configuration without ever returning secret values.
 * Requires SUPABASE_SERVICE_ROLE_KEY strictly on the server (never NEXT_PUBLIC_*).
 */
export function getSupabaseConfigStatus() {
  const url =
    process.env.SUPABASE_URL?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ||
    "";
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() || "";

  return {
    configured: Boolean(url && serviceKey),
    hasUrl: Boolean(url),
    hasServiceKey: Boolean(serviceKey),
  };
}

/**
 * Returns a stateless serverless Supabase client authenticated with the
 * server-only SUPABASE_SERVICE_ROLE_KEY. Rejects browser-side execution.
 */
export function getSupabaseServerClient() {
  if (typeof window !== "undefined") {
    throw new ScenarioStoreError(
      "SERVER_ONLY_VIOLATION",
      500,
      "Supabase service-role client must only be used in server-side routes."
    );
  }

  const url =
    process.env.SUPABASE_URL?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ||
    "";
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() || "";

  if (!url || !serviceKey) {
    throw new ScenarioStoreError(
      "SUPABASE_NOT_CONFIGURED",
      503,
      "Supabase PostgreSQL is not configured on the server. Set SUPABASE_URL (or NEXT_PUBLIC_SUPABASE_URL) and SUPABASE_SERVICE_ROLE_KEY in .env.local or Vercel Environment Variables and restart/redeploy."
    );
  }

  return createClient(url, serviceKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}
