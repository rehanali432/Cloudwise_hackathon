import test from "node:test";
import assert from "node:assert/strict";

import {
  formatHourLabel,
  getDefaultWorkload,
  getTemplateById,
  summarizeTraffic,
  validateWorkload,
  WORKLOAD_TEMPLATES,
} from "../src/lib/workload.js";

test("workload templates include College ERP and Food Delivery with 24 hours", () => {
  const erp = getTemplateById("college-erp");
  const food = getTemplateById("food-delivery");
  assert.ok(erp);
  assert.ok(food);
  assert.equal(WORKLOAD_TEMPLATES.length >= 2, true);
  assert.equal(erp.workload.hourlyTraffic.length, 24);
  assert.equal(food.workload.hourlyTraffic.length, 24);
});

test("validateWorkload accepts valid edge cases: 1 user, zero traffic, very high traffic", () => {
  const zeroTraffic = {
    ...getDefaultWorkload(),
    users: 1,
    storageGb: 0,
    dataTransferOutGb: 0,
    hourlyTraffic: Array.from({ length: 24 }, () => 0),
  };
  const zeroResult = validateWorkload(zeroTraffic);
  assert.equal(zeroResult.valid, true);
  assert.equal(summarizeTraffic(zeroResult.normalized.hourlyTraffic).peakRps, 0);

  const highTraffic = {
    ...getDefaultWorkload(),
    users: 500000,
    hourlyTraffic: Array.from({ length: 24 }, (_, h) => (h === 20 ? 50000 : 1200)),
  };
  const highResult = validateWorkload(highTraffic);
  assert.equal(highResult.valid, true);
  const summary = summarizeTraffic(highResult.normalized.hourlyTraffic);
  assert.equal(summary.peakRps, 50000);
  assert.equal(summary.peakHour, 20);
  assert.equal(formatHourLabel(20), "20:00");
});

test("validateWorkload rejects missing fields, zero users, negative traffic, and wrong array length", () => {
  const invalid = validateWorkload({
    name: "   ",
    users: 0,
    storageGb: -5,
    dataTransferOutGb: -1,
    hourlyTraffic: [-10, 20],
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.name);
  assert.ok(invalid.errors.users);
  assert.ok(invalid.errors.storageGb);
  assert.ok(invalid.errors.dataTransferOutGb);
  assert.ok(invalid.errors.hourlyTraffic);

  const negativeHour = validateWorkload({
    ...getDefaultWorkload(),
    hourlyTraffic: Array.from({ length: 24 }, (_, h) => (h === 5 ? -1 : 10)),
  });
  assert.equal(negativeHour.valid, false);
  assert.equal(negativeHour.hourlyErrors[5], "Must be ≥ 0");
});
