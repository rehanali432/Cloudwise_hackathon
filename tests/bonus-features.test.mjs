import test from "node:test";
import assert from "node:assert/strict";

import {
  calculateBreakEvenAnalysis,
  calculateMixedInfrastructure,
} from "../src/lib/bonus-models.js";
import { parseNaturalLanguageWorkload } from "../src/lib/nl-workload-parser.js";
import { getDefaultWorkload } from "../src/lib/workload.js";

test("calculateBreakEvenAnalysis builds 37 cumulative monthly points and scales on-premise servers", () => {
  // 500 req/s -> ceil(500 / (400 * 0.7)) = 2 On-premise servers (₹480,000 initial capex)
  const highLoad = {
    ...getDefaultWorkload(),
    users: 2000,
    storageGb: 500,
    dataTransferOutGb: 1000,
    hourlyTraffic: Array.from({ length: 24 }, () => 500),
  };
  const be = calculateBreakEvenAnalysis(highLoad);
  assert.equal(be.months.length, 37);
  assert.equal(be.onPremServers, 2);
  assert.equal(be.onPremInitialCapexInr, 480000);
  assert.equal(be.onPremMonthlyUpkeepInr, 6000);
  assert.equal(be.months[0].onPremCumulativeInr, 480000);
  assert.equal(be.breakEvenMonthRecommended !== null, true);
  assert.equal(be.breakEvenMonthRecommended <= 36, true);
});

test("calculateMixedInfrastructure finds optimal base+burst strategy <= all-reserved and peak on-demand", () => {
  const spiky = {
    ...getDefaultWorkload(),
    hourlyTraffic: [
      10, 10, 10, 10, 10, 10, 20, 40, 60, 120, 280, 320, 300, 120, 60, 50,
      40, 40, 30, 20, 15, 10, 10, 10,
    ],
  };

  const mixed = calculateMixedInfrastructure(spiky);
  assert.equal(
    mixed.optimal.totalMonthlyInr <= mixed.allReserved.totalMonthlyInr,
    true
  );
  assert.equal(
    mixed.optimal.totalMonthlyInr <= mixed.peakFixedOnDemandTotalInr,
    true
  );
  assert.equal(mixed.savingsVsPeakOnDemandInr >= 0, true);
});

test("parseNaturalLanguageWorkload extracts users, storage, egress, residency, and scope", () => {
  const parsed = parseNaturalLanguageWorkload(
    "Multi-institution shared university portal for 2400 students with 400 GB storage and 650 GB transfer requiring root OS control on campus."
  );

  assert.equal(parsed.extractedFields.users, 2400);
  assert.equal(parsed.extractedFields.storageGb, 400);
  assert.equal(parsed.extractedFields.dataTransferOutGb, 650);
  assert.equal(parsed.extractedFields.osControlRequired, true);
  assert.equal(parsed.extractedFields.dataResidency, "on-campus");
  assert.equal(parsed.extractedFields.institutionScope, "multi-institution");
  assert.equal(parsed.workload.hourlyTraffic.length, 24);
});
