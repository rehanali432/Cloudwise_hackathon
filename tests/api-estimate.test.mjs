import test from "node:test";
import assert from "node:assert/strict";

import { buildEstimateResponse } from "../src/lib/estimate-api.js";
import { getHealthPayload } from "../src/lib/health.js";
import { getDefaultWorkload } from "../src/lib/workload.js";

test("buildEstimateResponse validates inputs and returns complete estimate shape", () => {
  const workload = getDefaultWorkload();
  delete workload.name;

  const result = buildEstimateResponse(workload);
  assert.equal(result.ok, true);
  assert.equal(result.status, 200);
  assert.equal(result.data.workload.name, "API Workload Estimate");
  assert.ok(result.data.recommendedServiceModel.model);
  assert.ok(result.data.recommendedDeploymentModel.model);
  assert.ok(result.data.iaasCostBreakdown);
  assert.ok(result.data.reservedIaasCostBreakdown);
  assert.ok(result.data.paasCostBreakdown);
  assert.ok(result.data.saasCostBreakdown);
  assert.ok(result.data.onPremiseCostBreakdown);
  assert.ok(result.data.storageAndDataTransfer);
  assert.ok(result.data.totalMonthlyCosts);
  assert.equal(result.data.calculationAssumptions.length > 0, true);
});

test("buildEstimateResponse rejects invalid payloads with 400 validation errors", () => {
  const bad = buildEstimateResponse({ users: 0, hourlyTraffic: [] });
  assert.equal(bad.ok, false);
  assert.equal(bad.status, 400);
  assert.equal(bad.error.code, "VALIDATION_ERROR");
  assert.ok(bad.error.fieldErrors.users);
  assert.ok(bad.error.fieldErrors.hourlyTraffic);
});

test("getHealthPayload includes roll_no, problem, commit, and legacy fields", () => {
  const payload = getHealthPayload();
  assert.equal(payload.status, "ok");
  assert.equal(typeof payload.roll_no, "string");
  assert.equal(payload.roll_no, "2500320100907");
  assert.strictEqual(payload.problem, 2);
  assert.match(payload.commit, /^[0-9a-f]{7,40}$/i);
  assert.equal(payload.problemNumber, 2);
  assert.equal(payload.rollNumber, "2500320100907");
  assert.equal(payload.commitHash, payload.commit);
});
