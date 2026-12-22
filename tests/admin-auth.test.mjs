import test from "node:test";
import assert from "node:assert/strict";

import {
  assertAdminAuthorized,
  extractAdminKey,
} from "../src/lib/admin-auth.js";

function makeRequest(headers = {}) {
  return {
    headers: new Headers(headers),
  };
}

test("extractAdminKey reads x-admin-key or Bearer authorization header", () => {
  assert.equal(
    extractAdminKey(makeRequest({ "x-admin-key": "secret-123" })),
    "secret-123"
  );
  assert.equal(
    extractAdminKey(makeRequest({ authorization: "Bearer bearer-456" })),
    "bearer-456"
  );
  assert.equal(extractAdminKey(makeRequest({})), "");
});

test("assertAdminAuthorized fails closed with 503 when server admin key is unset", () => {
  assert.throws(
    () => assertAdminAuthorized(makeRequest({ "x-admin-key": "anything" }), ""),
    (err) => err.status === 503 && err.code === "ADMIN_KEY_NOT_CONFIGURED"
  );
});

test("assertAdminAuthorized rejects missing (401) and wrong (403) keys", () => {
  assert.throws(
    () => assertAdminAuthorized(makeRequest({}), "top-secret-key"),
    (err) => err.status === 401 && err.code === "ADMIN_KEY_REQUIRED"
  );

  assert.throws(
    () =>
      assertAdminAuthorized(
        makeRequest({ "x-admin-key": "wrong-key" }),
        "top-secret-key"
      ),
    (err) => err.status === 403 && err.code === "INVALID_ADMIN_KEY"
  );

  assert.equal(
    assertAdminAuthorized(
      makeRequest({ "x-admin-key": "top-secret-key" }),
      "top-secret-key"
    ),
    true
  );
});
