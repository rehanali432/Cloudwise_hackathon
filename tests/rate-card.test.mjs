import test from "node:test";
import assert from "node:assert/strict";

import {
  ANCILLARY_RATES,
  IAAS_INSTANCES,
  ON_PREMISE_PRICING,
  PAAS_PRICING,
  RESERVED_IAAS_POLICY,
  SAAS_PRICING,
  SYSTEM_PARAMETERS,
} from "../src/lib/rate-card.js";

test("official ABES rate card constants match Problem Statement 2 exactly", () => {
  assert.equal(SYSTEM_PARAMETERS.hoursPerMonth, 720);
  assert.equal(SYSTEM_PARAMETERS.targetUtilization, 0.7);
  assert.equal(SYSTEM_PARAMETERS.minimumInstances, 1);
  assert.equal(SYSTEM_PARAMETERS.scaleUpDelayHours, 1);

  assert.deepEqual(
    IAAS_INSTANCES.map((i) => [i.name, i.vcpu, i.ramGb, i.capacityRps, i.hourlyPriceInr]),
    [
      ["Small", 2, 4, 100, 4],
      ["Medium", 4, 8, 200, 8],
      ["Large", 8, 16, 400, 16],
    ]
  );

  assert.equal(RESERVED_IAAS_POLICY.discountRate, 0.4);
  assert.equal(RESERVED_IAAS_POLICY.billedHoursPerMonth, 720);
  assert.equal(PAAS_PRICING.hourlyPriceInr, 6);
  assert.equal(PAAS_PRICING.capacityRps, 150);
  assert.equal(SAAS_PRICING.monthlyPerUserInr, 150);
  assert.equal(ON_PREMISE_PRICING.initialCapexInr, 240000);
  assert.equal(ON_PREMISE_PRICING.amortizationMonths, 36);
  assert.equal(ON_PREMISE_PRICING.monthlyUpkeepInr, 3000);
  assert.equal(ANCILLARY_RATES.storagePerGbMonthlyInr, 2);
  assert.equal(ANCILLARY_RATES.dataTransferPerGbInr, 5);
});
