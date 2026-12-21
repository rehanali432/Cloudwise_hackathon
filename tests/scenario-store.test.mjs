import test from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";

import {
  createScenario,
  deleteScenario,
  getScenarioById,
  listScenarios,
  updateScenario,
} from "../src/lib/scenario-store.js";
import { isValidUuid, ScenarioStoreError } from "../src/lib/supabase.js";
import { getDefaultWorkload } from "../src/lib/workload.js";

function createMockSupabaseClient({ failAnalysisInsert = false, failNetwork = false } = {}) {
  const scenarios = new Map();
  const analyses = new Map();

  return {
    from(table) {
      let filterEq = null;
      let orderDesc = false;

      const builder = {
        select() {
          return builder;
        },
        order(_col, opts) {
          orderDesc = Boolean(opts?.ascending === false);
          return builder._execList();
        },
        eq(col, val) {
          filterEq = { col, val };
          return builder;
        },
        insert(payload) {
          return {
            select() {
              return {
                async single() {
                  if (failNetwork) {
                    return { data: null, error: { message: "fetch failed" } };
                  }
                  const now = new Date().toISOString();
                  if (table === "scenarios") {
                    const row = {
                      id: crypto.randomUUID(),
                      created_at: now,
                      updated_at: now,
                      ...payload,
                    };
                    scenarios.set(row.id, row);
                    return { data: row, error: null };
                  }
                  if (failAnalysisInsert) {
                    return { data: null, error: { message: "analysis write failed" } };
                  }
                  const row = {
                    id: crypto.randomUUID(),
                    updated_at: now,
                    ...payload,
                  };
                  analyses.set(row.scenario_id, row);
                  return { data: row, error: null };
                },
              };
            },
          };
        },
        update(payload) {
          return {
            eq(col, val) {
              filterEq = { col, val };
              return {
                select() {
                  return {
                    async maybeSingle() {
                      const existing = scenarios.get(filterEq.val);
                      if (!existing) return { data: null, error: null };
                      const updated = {
                        ...existing,
                        ...payload,
                        updated_at: new Date().toISOString(),
                      };
                      scenarios.set(updated.id, updated);
                      return { data: updated, error: null };
                    },
                  };
                },
              };
            },
          };
        },
        upsert(payload) {
          return {
            select() {
              return {
                async single() {
                  const row = {
                    id: analyses.get(payload.scenario_id)?.id || crypto.randomUUID(),
                    updated_at: new Date().toISOString(),
                    ...payload,
                  };
                  analyses.set(payload.scenario_id, row);
                  return { data: row, error: null };
                },
              };
            },
          };
        },
        delete() {
          return {
            eq(col, val) {
              filterEq = { col, val };
              const runner = {
                select() {
                  return {
                    async maybeSingle() {
                      const existing = scenarios.get(filterEq.val);
                      if (!existing) return { data: null, error: null };
                      scenarios.delete(filterEq.val);
                      analyses.delete(filterEq.val);
                      return { data: { id: filterEq.val }, error: null };
                    },
                  };
                },
                then(resolve) {
                  scenarios.delete(filterEq.val);
                  analyses.delete(filterEq.val);
                  resolve({ data: null, error: null });
                },
              };
              return runner;
            },
          };
        },
        async maybeSingle() {
          if (failNetwork) {
            return { data: null, error: { message: "fetch failed" } };
          }
          const row = scenarios.get(filterEq?.val);
          if (!row) return { data: null, error: null };
          return {
            data: { ...row, scenario_analyses: analyses.get(row.id) || null },
            error: null,
          };
        },
        async _execList() {
          if (failNetwork) {
            return { data: null, error: { message: "fetch failed" } };
          }
          const rows = Array.from(scenarios.values()).map((row) => ({
            ...row,
            scenario_analyses: analyses.get(row.id) || null,
          }));
          if (orderDesc) {
            rows.sort((a, b) => b.updated_at.localeCompare(a.updated_at));
          }
          return { data: rows, error: null };
        },
      };

      return builder;
    },
    _countScenarios() {
      return scenarios.size;
    },
  };
}

test("rejects invalid UUID scenario IDs and missing records cleanly", async () => {
  assert.equal(isValidUuid("not-a-uuid"), false);
  const client = createMockSupabaseClient();

  await assert.rejects(
    () => getScenarioById("bad-id", client),
    (err) => err instanceof ScenarioStoreError && err.code === "INVALID_SCENARIO_ID" && err.status === 400
  );

  await assert.rejects(
    () => getScenarioById("11111111-1111-4111-8111-111111111111", client),
    (err) => err instanceof ScenarioStoreError && err.code === "SCENARIO_NOT_FOUND" && err.status === 404
  );
});

test("supports full scenario create, list, get, update, and delete persistence", async () => {
  const client = createMockSupabaseClient();
  const base = getDefaultWorkload();

  const created = await createScenario(base, client);
  assert.equal(isValidUuid(created.id), true);
  assert.equal(created.workload.name, base.name);
  assert.equal(created.summary.recommendedDeploymentModel, "Private Cloud");

  const listed = await listScenarios(client);
  assert.equal(listed.length, 1);
  assert.equal(listed[0].id, created.id);

  const fetched = await getScenarioById(created.id, client);
  assert.equal(fetched.id, created.id);

  const updated = await updateScenario(
    created.id,
    { ...base, name: "Updated Campus ERP", dataResidency: "no-restriction" },
    client
  );
  assert.equal(updated.workload.name, "Updated Campus ERP");
  assert.equal(updated.summary.recommendedDeploymentModel, "Public Cloud");

  const deleted = await deleteScenario(created.id, client);
  assert.equal(deleted.deleted, true);

  const afterDelete = await listScenarios(client);
  assert.equal(afterDelete.length, 0);
});

test("maps network failures and rolls back partial writes cleanly", async () => {
  const failNetClient = createMockSupabaseClient({ failNetwork: true });
  await assert.rejects(
    () => listScenarios(failNetClient),
    (err) => err instanceof ScenarioStoreError && err.code === "DATABASE_CONNECTION_FAILED" && err.status === 503
  );

  const failAnalysisClient = createMockSupabaseClient({ failAnalysisInsert: true });
  await assert.rejects(
    () => createScenario(getDefaultWorkload(), failAnalysisClient),
    (err) => err instanceof ScenarioStoreError && err.code === "DATABASE_ERROR"
  );
  assert.equal(failAnalysisClient._countScenarios(), 0);
});
