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

export function getSupabaseConfigStatus() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || "";
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() || "";
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() || "";
  const key = serviceKey || anonKey;

  return {
    configured: Boolean(url && key),
    hasUrl: Boolean(url),
    hasServiceKey: Boolean(serviceKey),
    hasAnonKey: Boolean(anonKey),
    url,
    key,
  };
}

/**
 * Returns a stateless serverless Supabase client configured for Next.js API routes.
 */
export function getSupabaseServerClient() {
  const config = getSupabaseConfigStatus();
  if (!config.configured) {
    throw new ScenarioStoreError(
      "SUPABASE_NOT_CONFIGURED",
      503,
      "Supabase PostgreSQL is not configured. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY (or NEXT_PUBLIC_SUPABASE_ANON_KEY) in environment variables."
    );
  }

  return createClient(config.url, config.key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}
