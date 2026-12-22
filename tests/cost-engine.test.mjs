import test from "node:test";
import assert from "node:assert/strict";

import {
  calculateMonthlyCosts,
  selectOptimalIaaSTier,
} from "../src/lib/cost-engine.js";
import { getDefaultWorkload } from "../src/lib/workload.js";

test("selectOptimalIaaSTier respects 70% utilization and exact boundary capacities", () => {
  // 0 req/s -> minimum 1 Small instance
  const zero = selectOptimalIaaSTier(0);
  assert.equal(zero.selected.id, "small");
  assert.equal(zero.selected.requiredInstances, 1);

  // Exactly at Small effective capacity (70 req/s) -> 1 Small
  const atSmall = selectOptimalIaaSTier(70);
  assert.equal(atSmall.selected.id, "small");
  assert.equal(atSmall.selected.requiredInstances, 1);
  assert.equal(atSmall.selected.hourlyComputeInr, 4);

  // Just above Small effective capacity (71 req/s) -> 1 Medium (₹8/hr) vs 2 Small (₹8/hr), fewest instances wins
  const aboveSmall = selectOptimalIaaSTier(71);
  assert.equal(aboveSmall.selected.id, "medium");
  assert.equal(aboveSmall.selected.requiredInstances, 1);
  assert.equal(aboveSmall.selected.hourlyComputeInr, 8);

  // 150 req/s -> 3 Small (₹12/hr) beats 2 Medium (₹16/hr) and 1 Large (₹16/hr)
  const midBurst = selectOptimalIaaSTier(150);
  assert.equal(midBurst.selected.id, "small");
  assert.equal(midBurst.selected.requiredInstances, 3);
  assert.equal(midBurst.selected.hourlyComputeInr, 12);
});

test("calculateMonthlyCosts computes exact rate-card numbers across all 5 options", () => {
  const workload = {
    ...getDefaultWorkload(),
    users: 100,
    storageGb: 50,
    dataTransferOutGb: 20,
    // Peak = 105 req/s (exact 1 PaaS instance effective capacity)
    hourlyTraffic: Array.from({ length: 24 }, (_, h) => (h === 12 ? 105 : 20)),
  };

  const result = calculateMonthlyCosts(workload);

  // Storage = 50 * 2 = 100; Transfer = 20 * 5 = 100
  assert.equal(result.ancillary.storageCostInr, 100);
  assert.equal(result.ancillary.transferCostInr, 100);

  // PaaS: ceil(105 / 105) = 1 instance * ₹6 * 720 = ₹4320 compute + 200 = ₹4520
  const paas = result.options.find((o) => o.id === "paas");
  assert.equal(paas.instances, 1);
  assert.equal(paas.computeCostInr, 4320);
  assert.equal(paas.totalMonthlyCostInr, 4520);

  // IaaS: peak 105 -> 1 Medium (140 eff) @ ₹8/hr -> 8*720 = 5760 compute + 200 = 5960
  const onDemand = result.options.find((o) => o.id === "on-demand-iaas");
  assert.equal(onDemand.computeCostInr, 5760);
  assert.equal(onDemand.totalMonthlyCostInr, 5960);

  // Reserved IaaS: 5760 * 0.60 = 3456 compute + 200 = 3656
  const reserved = result.options.find((o) => o.id === "reserved-iaas");
  assert.equal(reserved.computeCostInr, 3456);
  assert.equal(reserved.totalMonthlyCostInr, 3656);

  // SaaS: 100 * 150 = 15000
  const saas = result.options.find((o) => o.id === "saas");
  assert.equal(saas.totalMonthlyCostInr, 15000);

  // On-premise: (240000 / 36) + 3000 = 9666.67
  const onPrem = result.options.find((o) => o.id === "on-premise");
  assert.equal(onPrem.totalMonthlyCostInr, 9666.67);
  assert.equal(onPrem.exceedsSingleVmCapacity, false);

  assert.equal(result.cheapestOption.id, "reserved-iaas");
});

test("just-above-capacity PaaS workload (106 req/s) scales to 2 instances", () => {
  const workload = {
    ...getDefaultWorkload(),
    hourlyTraffic: Array.from({ length: 24 }, () => 106),
  };
  const result = calculateMonthlyCosts(workload);
  const paas = result.options.find((o) => o.id === "paas");
  assert.equal(paas.instances, 2);
  assert.equal(paas.computeCostInr, 2 * 6 * 720);
});

test("on-premise scales server count using max(1, ceil(peak / (400 * targetUtilization)))", () => {
  const atBoundary = {
    ...getDefaultWorkload(),
    hourlyTraffic: Array.from({ length: 24 }, () => 280),
  };
  const oneSrv = calculateMonthlyCosts(atBoundary);
  const onPremOne = oneSrv.options.find((o) => o.id === "on-premise");
  assert.equal(oneSrv.sizing.onPremServers, 1);
  assert.equal(onPremOne.instances, 1);
  assert.equal(onPremOne.totalMonthlyCostInr, 9666.67);

  const aboveBoundary = {
    ...getDefaultWorkload(),
    hourlyTraffic: Array.from({ length: 24 }, () => 281),
  };
  const twoSrv = calculateMonthlyCosts(aboveBoundary);
  const onPremTwo = twoSrv.options.find((o) => o.id === "on-premise");
  assert.equal(twoSrv.sizing.onPremServers, 2);
  assert.equal(onPremTwo.instances, 2);
  assert.equal(onPremTwo.totalMonthlyCostInr, 19333.33);
});

test("labels public-cloud options as reference only when data must stay on campus", () => {
  const campusWorkload = {
    ...getDefaultWorkload(),
    dataResidency: "on-campus",
    institutionScope: "single",
  };
  const campusCosts = calculateMonthlyCosts(campusWorkload);
  assert.equal(campusCosts.isCampusRestricted, true);
  assert.equal(campusCosts.recommendedOption.id, "on-premise");
  assert.equal(
    campusCosts.options
      .filter((o) => o.isPublicCloud)
      .every((o) => o.isReferenceOnly === true),
    true
  );
  assert.equal(
    campusCosts.options.find((o) => o.id === "on-premise").isReferenceOnly,
    false
  );

  const publicWorkload = {
    ...campusWorkload,
    dataResidency: "no-restriction",
  };
  const publicCosts = calculateMonthlyCosts(publicWorkload);
  assert.equal(publicCosts.isCampusRestricted, false);
  assert.equal(
    publicCosts.options.every((o) => o.isReferenceOnly === false),
    true
  );
});
