import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

import {
  getSupabaseConfigStatus,
  getSupabaseServerClient,
  ScenarioStoreError,
} from "../src/lib/supabase.js";

function collectSourceFiles(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectSourceFiles(full));
    } else if (entry.name.endsWith(".js") || entry.name.endsWith(".mjs")) {
      files.push(full);
    }
  }
  return files;
}

test("hardened supabase/schema.sql preserves data, avoids DROP, and locks down anon/authenticated roles", () => {
  const rawSql = fs.readFileSync(
    path.resolve(process.cwd(), "supabase/schema.sql"),
    "utf8"
  );
  const lower = rawSql.replace(/--.*$/gm, "").toLowerCase();

  // No destructive or unnecessary DROP statements in executable SQL
  assert.equal(/\bdrop\s+(table|column|trigger|policy|function|index|schema)\b/.test(lower), false);
  assert.equal(/\btruncate\b/.test(lower), false);
  assert.equal(/\bdelete\s+from\b/.test(lower), false);

  // Non-destructive creation
  assert.equal(lower.includes("create table if not exists public.scenarios"), true);
  assert.equal(lower.includes("create table if not exists public.scenario_analyses"), true);
  assert.equal(lower.includes("create index if not exists idx_scenarios_updated_at"), true);
  assert.equal(lower.includes("create or replace trigger trg_scenarios_updated_at"), true);
  assert.equal(lower.includes("create or replace trigger trg_scenario_analyses_updated_at"), true);

  // RLS enabled + client privileges revoked + restrictive deny-all policies
  assert.equal(lower.includes("alter table public.scenarios enable row level security"), true);
  assert.equal(lower.includes("alter table public.scenario_analyses enable row level security"), true);
  assert.equal(lower.includes("revoke all on table public.scenarios from anon, authenticated"), true);
  assert.equal(lower.includes("revoke all on table public.scenario_analyses from anon, authenticated"), true);
  assert.equal(lower.includes("as restrictive"), true);
  assert.equal(lower.includes("using (false)"), true);
  assert.equal(lower.includes("with check (false)"), true);
  assert.equal(/\bgrant\s+.*(insert|update|delete)\b.*\b(anon|authenticated)\b/.test(lower), false);
});

test("getSupabaseServerClient requires SUPABASE_SERVICE_ROLE_KEY and refuses anon-only or browser usage", () => {
  const prevUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const prevServerUrl = process.env.SUPABASE_URL;
  const prevService = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const prevAnon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  try {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
    delete process.env.SUPABASE_URL;
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "public-anon-should-not-suffice";

    const status = getSupabaseConfigStatus();
    assert.equal(status.hasUrl, true);
    assert.equal(status.hasServiceKey, false);
    assert.equal(status.configured, false);

    assert.throws(
      () => getSupabaseServerClient(),
      (err) => err instanceof ScenarioStoreError && err.code === "SUPABASE_NOT_CONFIGURED"
    );

    // Browser context guard
    globalThis.window = {};
    assert.throws(
      () => getSupabaseServerClient(),
      (err) => err instanceof ScenarioStoreError && err.code === "SERVER_ONLY_VIOLATION"
    );
  } finally {
    delete globalThis.window;
    if (prevUrl !== undefined) process.env.NEXT_PUBLIC_SUPABASE_URL = prevUrl;
    else delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    if (prevServerUrl !== undefined) process.env.SUPABASE_URL = prevServerUrl;
    else delete process.env.SUPABASE_URL;
    if (prevService !== undefined) process.env.SUPABASE_SERVICE_ROLE_KEY = prevService;
    else delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (prevAnon !== undefined) process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = prevAnon;
    else delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  }
});

test("no client component or NEXT_PUBLIC variable leaks SUPABASE_SERVICE_ROLE_KEY or CLOUDWISE_ADMIN_API_KEY", () => {
  const envExample = fs.readFileSync(
    path.resolve(process.cwd(), ".env.example"),
    "utf8"
  );
  assert.equal(envExample.includes("CLOUDWISE_ADMIN_API_KEY="), true);

  const srcFiles = collectSourceFiles(path.resolve(process.cwd(), "src"));
  for (const file of srcFiles) {
    const content = fs.readFileSync(file, "utf8");
    assert.equal(
      content.includes("NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY"),
      false,
      `Disallowed public service role env in ${file}`
    );
    assert.equal(
      content.includes("NEXT_PUBLIC_CLOUDWISE_ADMIN_API_KEY"),
      false,
      `Disallowed public admin key env in ${file}`
    );
    const isClientComponent = /^["']use client["'];?/m.test(content);
    if (isClientComponent) {
      assert.equal(
        content.includes("@/lib/supabase") || content.includes("lib/supabase"),
        false,
        `Client component ${file} must not import server Supabase client`
      );
      assert.equal(
        content.includes("@/lib/admin-auth") || content.includes("lib/admin-auth"),
        false,
        `Client component ${file} must not import server admin auth`
      );
      assert.equal(
        content.includes("process.env.SUPABASE_SERVICE_ROLE_KEY"),
        false,
        `Client component ${file} must not reference SUPABASE_SERVICE_ROLE_KEY`
      );
      assert.equal(
        content.includes("process.env.CLOUDWISE_ADMIN_API_KEY"),
        false,
        `Client component ${file} must not reference CLOUDWISE_ADMIN_API_KEY`
      );
    }
  }
});
