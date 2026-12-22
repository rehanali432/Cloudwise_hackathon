import crypto from "node:crypto";
import { ScenarioStoreError } from "./supabase.js";

export const ADMIN_API_KEY_HEADER = "x-admin-key";

function sha256Buffer(value) {
  return crypto.createHash("sha256").update(String(value)).digest();
}

/**
 * Checks whether the server-side admin key for scenario mutations is configured.
 * Never returns the secret value itself.
 */
export function getAdminKeyConfigStatus() {
  const key = process.env.CLOUDWISE_ADMIN_API_KEY?.trim() || "";
  return {
    configured: Boolean(key),
  };
}

/**
 * Reads an admin key from either the x-admin-key header or Authorization Bearer token.
 */
export function extractAdminKey(request) {
  if (!request?.headers) return "";
  const direct = request.headers.get(ADMIN_API_KEY_HEADER)?.trim();
  if (direct) return direct;

  const auth = request.headers.get("authorization")?.trim() || "";
  if (auth.toLowerCase().startsWith("bearer ")) {
    return auth.slice(7).trim();
  }
  return "";
}

/**
 * Verifies the server-only CLOUDWISE_ADMIN_API_KEY before permitting scenario
 * updates (PATCH) or deletions (DELETE). Public scenario creation (POST) and
 * shared-link reads (GET) remain open without requiring an admin key.
 */
export function assertAdminAuthorized(request, configuredOverride) {
  const configuredKey =
    typeof configuredOverride === "string"
      ? configuredOverride.trim()
      : process.env.CLOUDWISE_ADMIN_API_KEY?.trim() || "";

  if (!configuredKey) {
    throw new ScenarioStoreError(
      "ADMIN_KEY_NOT_CONFIGURED",
      503,
      "Scenario updates and deletions are disabled because CLOUDWISE_ADMIN_API_KEY is missing on the server. Add CLOUDWISE_ADMIN_API_KEY to your server environment variables and redeploy or restart the server."
    );
  }

  const providedKey = extractAdminKey(request);
  if (!providedKey) {
    throw new ScenarioStoreError(
      "ADMIN_KEY_REQUIRED",
      401,
      "Admin key required to update or delete saved scenarios. Enter your server admin key and try again."
    );
  }

  const matches = crypto.timingSafeEqual(
    sha256Buffer(providedKey),
    sha256Buffer(configuredKey)
  );

  if (!matches) {
    throw new ScenarioStoreError(
      "INVALID_ADMIN_KEY",
      403,
      "Invalid admin key. Verify it matches the server CLOUDWISE_ADMIN_API_KEY environment variable and try again."
    );
  }

  return true;
}
