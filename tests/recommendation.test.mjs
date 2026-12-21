import test from "node:test";
import assert from "node:assert/strict";

import { generateRecommendations } from "../src/lib/recommendation-engine.js";
import { getDefaultWorkload } from "../src/lib/workload.js";

test("recommends IaaS when OS control is required even if ready-made is selected", () => {
  const rec = generateRecommendations({
    ...getDefaultWorkload(),
    applicationMode: "ready-made",
    osControlRequired: true,
    dataResidency: "no-restriction",
    institutionScope: "single",
  });
  assert.equal(rec.serviceModel.model, "IaaS");
  assert.equal(rec.deploymentModel.model, "Public Cloud");
  assert.equal(
    rec.serviceModel.assumptions.some((a) => a.includes("takes precedence")),
    true
  );
});

test("recommends PaaS + Private Cloud for custom app with on-campus single-institution data", () => {
  const rec = generateRecommendations({
    ...getDefaultWorkload(),
    applicationMode: "custom-app",
    osControlRequired: false,
    dataResidency: "on-campus",
    institutionScope: "single",
  });
  assert.equal(rec.serviceModel.model, "PaaS");
  assert.equal(rec.deploymentModel.model, "Private Cloud");
});

test("recommends SaaS + Hybrid Cloud for ready-made app with hybrid split", () => {
  const rec = generateRecommendations({
    ...getDefaultWorkload(),
    applicationMode: "ready-made",
    osControlRequired: false,
    dataResidency: "hybrid-split",
    institutionScope: "single",
  });
  assert.equal(rec.serviceModel.model, "SaaS");
  assert.equal(rec.deploymentModel.model, "Hybrid Cloud");
});

test("recommends Community Cloud only when institutionScope is multi-institution", () => {
  const single = generateRecommendations({
    ...getDefaultWorkload(),
    institutionScope: "single",
    dataResidency: "no-restriction",
  });
  assert.notEqual(single.deploymentModel.model, "Community Cloud");

  const multi = generateRecommendations({
    ...getDefaultWorkload(),
    institutionScope: "multi-institution",
    dataResidency: "on-campus",
  });
  assert.equal(multi.deploymentModel.model, "Community Cloud");
});

test("handles zero-traffic edge case with explicit assumption", () => {
  const rec = generateRecommendations({
    ...getDefaultWorkload(),
    users: 1,
    hourlyTraffic: Array.from({ length: 24 }, () => 0),
  });
  assert.equal(rec.trafficSummary.peakRps, 0);
  assert.equal(
    rec.serviceModel.assumptions.some((a) => a.includes("Peak traffic is currently 0")),
    true
  );
});
