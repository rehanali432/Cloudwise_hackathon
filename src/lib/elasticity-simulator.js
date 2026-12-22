import { selectOptimalIaaSTier } from "./cost-engine.js";
import {
  IAAS_INSTANCES,
  PAAS_PRICING,
  RATE_CARD_METRICS,
  SYSTEM_PARAMETERS,
} from "./rate-card.js";
import { formatHourLabel, summarizeTraffic, validateWorkload } from "./workload.js";

export const SLA_BREACH_EXPLANATION = `Available instances are fewer than required at ${RATE_CARD_METRICS.targetUtilizationPct}% target utilisation.`;

function roundTwo(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export const SIMULATOR_PROFILES = [
  ...IAAS_INSTANCES.map((tier) => ({
    id: tier.id,
    label: `IaaS ${tier.name}`,
    capacityRps: tier.capacityRps,
    hourlyPriceInr: tier.hourlyPriceInr,
  })),
  {
    id: "paas",
    label: "PaaS Instance",
    capacityRps: PAAS_PRICING.capacityRps,
    hourlyPriceInr: PAAS_PRICING.hourlyPriceInr,
  },
];

export function resolveSimulatorProfile(profileId, peakRps) {
  if (profileId) {
    const explicit = SIMULATOR_PROFILES.find((p) => p.id === profileId);
    if (explicit) return explicit;
  }
  const optimalIaaS = selectOptimalIaaSTier(peakRps).selected;
  return (
    SIMULATOR_PROFILES.find((p) => p.id === optimalIaaS.id) ||
    SIMULATOR_PROFILES[0]
  );
}

/**
 * Simulates 24-hour workload elasticity honoring:
 * - Minimum 1 instance at every hour
 * - Target utilization = 70%
 * - 1-hour scale-up delay (instance requested during hour t arrives at t+1)
 * - Boundary scale-down (excess instances detected in hour t release at t+1)
 */
export function simulateElasticity(input, options = {}) {
  const validation = validateWorkload(input);
  if (!validation.valid) {
    throw new Error("Cannot run elasticity simulation for an invalid workload.");
  }

  const workload = validation.normalized;
  const trafficSummary = summarizeTraffic(workload.hourlyTraffic);
  const profile = resolveSimulatorProfile(
    options.profileId,
    trafficSummary.peakRps
  );

  const targetUtil = SYSTEM_PARAMETERS.targetUtilization;
  const minInstances = SYSTEM_PARAMETERS.minimumInstances;
  const effectiveCapacityPerInstance = Number(
    (profile.capacityRps * targetUtil).toFixed(6)
  );

  const fixedInstances = Math.max(
    minInstances,
    Math.ceil(trafficSummary.peakRps / effectiveCapacityPerInstance)
  );

  const requiredSeries = workload.hourlyTraffic.map((rps) =>
    Math.max(minInstances, Math.ceil(rps / effectiveCapacityPerInstance))
  );

  const initialInstances = options.warmStart
    ? requiredSeries[0]
    : minInstances;

  let currentAvailable = initialInstances;
  let pendingArrival = 0;
  let slaBreachHours = 0;
  let totalScaleUpRequests = 0;
  let totalRequiredInstanceHours = 0;
  let totalElasticInstanceHours = 0;
  let elasticExcessInstanceHours = 0;

  const hourly = workload.hourlyTraffic.map((rps, hour) => {
    const requiredInstances = requiredSeries[hour];
    const availableInstances = Math.max(minInstances, currentAvailable);
    const delayedInstancesArrived = pendingArrival;

    const requiredCapacityRps = roundTwo(
      requiredInstances * effectiveCapacityPerInstance
    );
    const availableEffectiveCapacityRps = roundTwo(
      availableInstances * effectiveCapacityPerInstance
    );
    const availableNominalCapacityRps = roundTwo(
      availableInstances * profile.capacityRps
    );

    const utilizationPct =
      availableNominalCapacityRps > 0
        ? roundTwo((rps / availableNominalCapacityRps) * 100)
        : 0;

    const slaBreach = availableInstances < requiredInstances;
    if (slaBreach) {
      slaBreachHours += 1;
    }

    const scaleUpRequested = Math.max(0, requiredInstances - availableInstances);
    const scaleDownScheduled = Math.max(
      0,
      availableInstances - requiredInstances
    );

    totalScaleUpRequests += scaleUpRequested;
    totalRequiredInstanceHours += requiredInstances;
    totalElasticInstanceHours += availableInstances;
    elasticExcessInstanceHours += scaleDownScheduled;

    const fixedHourlyCostInr = roundTwo(
      fixedInstances * profile.hourlyPriceInr
    );
    const elasticHourlyCostInr = roundTwo(
      availableInstances * profile.hourlyPriceInr
    );

    // Prepare hour t+1 state: scale-ups requested at hour t arrive at t+1;
    // excess instances identified at hour t are released for hour t+1.
    currentAvailable = Math.max(
      minInstances,
      availableInstances + scaleUpRequested - scaleDownScheduled
    );
    pendingArrival = scaleUpRequested;

    return {
      hour,
      hourLabel: formatHourLabel(hour),
      rps,
      requiredInstances,
      availableInstances,
      fixedInstances,
      requiredCapacityRps,
      availableEffectiveCapacityRps,
      availableNominalCapacityRps,
      utilizationPct,
      scaleUpRequested,
      scaleDownScheduled,
      delayedInstancesArrived,
      slaBreach,
      fixedHourlyCostInr,
      elasticHourlyCostInr,
    };
  });

  const totalFixedInstanceHours = fixedInstances * SYSTEM_PARAMETERS.hoursPerDay;
  const fixedExcessInstanceHours = Math.max(
    0,
    totalFixedInstanceHours - totalRequiredInstanceHours
  );

  const fixedOverProvisionWastePct =
    totalFixedInstanceHours > 0
      ? roundTwo((fixedExcessInstanceHours / totalFixedInstanceHours) * 100)
      : 0;

  const elasticOverProvisionWastePct =
    totalElasticInstanceHours > 0
      ? roundTwo(
          (elasticExcessInstanceHours / totalElasticInstanceHours) * 100
        )
      : 0;

  const dailyFixedCostInr = roundTwo(
    totalFixedInstanceHours * profile.hourlyPriceInr
  );
  const dailyElasticCostInr = roundTwo(
    totalElasticInstanceHours * profile.hourlyPriceInr
  );
  const dailySavingsInr = roundTwo(dailyFixedCostInr - dailyElasticCostInr);

  const monthlyFixedCostInr = roundTwo(
    dailyFixedCostInr * SYSTEM_PARAMETERS.daysPerMonth
  );
  const monthlyElasticCostInr = roundTwo(
    dailyElasticCostInr * SYSTEM_PARAMETERS.daysPerMonth
  );
  const monthlySavingsInr = roundTwo(
    monthlyFixedCostInr - monthlyElasticCostInr
  );

  const savingsPct =
    dailyFixedCostInr > 0
      ? roundTwo((dailySavingsInr / dailyFixedCostInr) * 100)
      : 0;

  const targetUtilPct = Math.round(targetUtil * 100);
  const scaleUpDelay = SYSTEM_PARAMETERS.scaleUpDelayHours;
  const assumptions = [
    `Scaling step uses ${profile.label} (${profile.capacityRps} req/s nominal, ${effectiveCapacityPerInstance} req/s effective at ${targetUtilPct}% target utilization, ₹${profile.hourlyPriceInr}/hr).`,
    `Minimum of ${minInstances} active instance is enforced at every hour, even when traffic drops to 0 req/s.`,
    `${scaleUpDelay}-hour scale-up delay: additional instances requested during hour t become active at hour t+${scaleUpDelay}, causing SLA breach hours (${SLA_BREACH_EXPLANATION.toLowerCase()}).`,
    "Scale-down policy: excess idle instances observed during hour t are released on the next hour boundary (t+1), keeping elastic waste bounded.",
    options.warmStart
      ? "Warm start enabled: hour 00:00 begins pre-scaled to hour 00:00 required capacity."
      : `Cold baseline start: hour 00:00 starts at the minimum ${minInstances} instance and reacts on hour 01:00 if needed.`,
  ];

  return {
    workload,
    profile,
    effectiveCapacityPerInstance,
    slaBreachExplanation: SLA_BREACH_EXPLANATION,
    hourly,
    metrics: {
      peakRps: trafficSummary.peakRps,
      fixedInstances,
      slaBreachHours,
      totalScaleUpRequests,
      totalFixedInstanceHours,
      totalElasticInstanceHours,
      totalRequiredInstanceHours,
      fixedOverProvisionWastePct,
      elasticOverProvisionWastePct,
      dailyFixedCostInr,
      dailyElasticCostInr,
      dailySavingsInr,
      monthlyFixedCostInr,
      monthlyElasticCostInr,
      monthlySavingsInr,
      savingsPct,
    },
    assumptions,
  };
}
