import test from "node:test";
import assert from "node:assert/strict";

import {
  simulateElasticity,
  SLA_BREACH_EXPLANATION,
} from "../src/lib/elasticity-simulator.js";
import { getDefaultWorkload } from "../src/lib/workload.js";

test("models 1-hour scale-up delay and SLA breach hours accurately", () => {
  // Small instance effective capacity = 70 req/s
  // Hour 0: 20 req/s -> 1 req, 1 avail (OK)
  // Hour 1: 140 req/s -> 2 req, 1 avail (SLA BREACH, requests +1)
  // Hour 2: 140 req/s -> 2 req, 2 avail (arrived from hour 1, OK!)
  // Hours 3..23: 20 req/s -> scales back down to 1
  const hourlyTraffic = Array.from({ length: 24 }, (_, h) =>
    h === 1 || h === 2 ? 140 : 20
  );

  const sim = simulateElasticity(
    { ...getDefaultWorkload(), hourlyTraffic },
    { profileId: "small", warmStart: false }
  );

  assert.equal(sim.hourly[0].requiredInstances, 1);
  assert.equal(sim.hourly[0].availableInstances, 1);
  assert.equal(sim.hourly[0].slaBreach, false);

  assert.equal(sim.hourly[1].requiredInstances, 2);
  assert.equal(sim.hourly[1].availableInstances, 1);
  assert.equal(sim.hourly[1].scaleUpRequested, 1);
  assert.equal(sim.hourly[1].slaBreach, true);

  assert.equal(sim.hourly[2].requiredInstances, 2);
  assert.equal(sim.hourly[2].availableInstances, 2);
  assert.equal(sim.hourly[2].delayedInstancesArrived, 1);
  assert.equal(sim.hourly[2].slaBreach, false);

  // Hour 3 drops to 20 req/s (req 1), while 2 instances are still active at start of hour 3 (1 excess)
  assert.equal(sim.hourly[3].availableInstances, 2);
  assert.equal(sim.hourly[3].requiredInstances, 1);
  assert.equal(sim.hourly[3].scaleDownScheduled, 1);
  assert.equal(sim.hourly[4].availableInstances, 1);

  assert.equal(sim.metrics.slaBreachHours, 1);
  assert.equal(sim.metrics.fixedInstances, 2);
  assert.equal(sim.metrics.dailySavingsInr > 0, true);
  assert.match(SLA_BREACH_EXPLANATION, /fewer than required at 70% target utilisation/i);
  assert.equal(sim.slaBreachExplanation, SLA_BREACH_EXPLANATION);
});

test("enforces minimum 1 instance at zero traffic with zero SLA breaches", () => {
  const sim = simulateElasticity(
    {
      ...getDefaultWorkload(),
      hourlyTraffic: Array.from({ length: 24 }, () => 0),
    },
    { profileId: "small", warmStart: false }
  );

  assert.equal(sim.metrics.fixedInstances, 1);
  assert.equal(sim.metrics.slaBreachHours, 0);
  assert.equal(sim.metrics.totalElasticInstanceHours, 24);
  assert.equal(sim.metrics.totalFixedInstanceHours, 24);
  assert.equal(sim.metrics.dailySavingsInr, 0);
  assert.equal(sim.metrics.fixedOverProvisionWastePct, 0);
});

test("warm-started flat workload produces zero SLA breaches and zero fixed waste", () => {
  const sim = simulateElasticity(
    {
      ...getDefaultWorkload(),
      hourlyTraffic: Array.from({ length: 24 }, () => 180),
    },
    { profileId: "small", warmStart: true }
  );

  assert.equal(sim.metrics.fixedInstances, 3);
  assert.equal(sim.metrics.slaBreachHours, 0);
  assert.equal(sim.metrics.fixedOverProvisionWastePct, 0);
  assert.equal(sim.metrics.dailySavingsInr, 0);
});
