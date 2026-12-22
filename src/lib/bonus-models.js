import { calculateMonthlyCosts } from "./cost-engine.js";
import {
  ON_PREMISE_PRICING,
  RESERVED_IAAS_POLICY,
  SYSTEM_PARAMETERS,
} from "./rate-card.js";
import { validateWorkload } from "./workload.js";

function roundTwo(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/**
 * Computes 36-month cumulative spend curves comparing upfront On-premise
 * capex + upkeep against monthly Cloud operating spend to find break-even.
 */
export function calculateBreakEvenAnalysis(input) {
  const validation = validateWorkload(input);
  if (!validation.valid) {
    throw new Error("Invalid workload for break-even analysis.");
  }

  const costReport = calculateMonthlyCosts(validation.normalized);
  const byId = Object.fromEntries(
    costReport.options.map((opt) => [opt.id, opt])
  );

  const cloudBaseline = costReport.recommendedOption.id === "on-premise"
    ? byId["reserved-iaas"]
    : costReport.recommendedOption;

  const monthlyCloudRate = cloudBaseline.totalMonthlyCostInr;
  const monthlyOnDemandRate = byId["on-demand-iaas"].totalMonthlyCostInr;
  const monthlyPaasRate = byId.paas.totalMonthlyCostInr;
  const onPremSizing = costReport.sizing.onPremSizing;
  const onPremServers = onPremSizing.requiredServers;
  const onPremInitialCapexInr = onPremSizing.totalInitialCapexInr;
  const onPremMonthlyUpkeepInr = onPremSizing.totalMonthlyUpkeepInr;

  const months = [];
  let breakEvenMonthRecommended = null;
  let breakEvenMonthOnDemand = null;

  for (let m = 0; m <= ON_PREMISE_PRICING.amortizationMonths; m += 1) {
    const onPremCumulativeInr = roundTwo(
      onPremInitialCapexInr + m * onPremMonthlyUpkeepInr
    );
    const recommendedCloudCumulativeInr = roundTwo(m * monthlyCloudRate);
    const onDemandCumulativeInr = roundTwo(m * monthlyOnDemandRate);
    const paasCumulativeInr = roundTwo(m * monthlyPaasRate);

    if (
      breakEvenMonthRecommended === null &&
      m > 0 &&
      onPremCumulativeInr <= recommendedCloudCumulativeInr
    ) {
      breakEvenMonthRecommended = m;
    }

    if (
      breakEvenMonthOnDemand === null &&
      m > 0 &&
      onPremCumulativeInr <= onDemandCumulativeInr
    ) {
      breakEvenMonthOnDemand = m;
    }

    months.push({
      month: m,
      label: `M${m}`,
      onPremCumulativeInr,
      recommendedCloudCumulativeInr,
      onDemandCumulativeInr,
      paasCumulativeInr,
    });
  }

  return {
    comparedCloudOption: cloudBaseline.name,
    monthlyCloudRate,
    onPremServers,
    onPremInitialCapexInr,
    onPremMonthlyUpkeepInr,
    horizonMonths: ON_PREMISE_PRICING.amortizationMonths,
    breakEvenMonthRecommended,
    breakEvenMonthOnDemand,
    months,
  };
}

/**
 * Finds the mathematically lowest-cost mix of Reserved base capacity
 * (720h at 40% discount) plus On-demand burst instances (30 days × hourly spike).
 */
export function calculateMixedInfrastructure(input) {
  const validation = validateWorkload(input);
  if (!validation.valid) {
    throw new Error("Invalid workload for mixed infrastructure model.");
  }

  const workload = validation.normalized;
  const costReport = calculateMonthlyCosts(workload);
  const tier = costReport.sizing.iaasTier;
  const effectiveCap = tier.effectiveCapacityRps;
  const hourlyPrice = tier.hourlyPriceInr;
  const storageAndTransferInr =
    costReport.ancillary.storageCostInr + costReport.ancillary.transferCostInr;

  const hourlyRequired = workload.hourlyTraffic.map((rps) =>
    Math.max(SYSTEM_PARAMETERS.minimumInstances, Math.ceil(rps / effectiveCap))
  );
  const maxRequired = Math.max(...hourlyRequired);

  const strategies = [];
  for (let baseCount = 0; baseCount <= maxRequired; baseCount += 1) {
    const reservedComputeInr = roundTwo(
      baseCount *
        hourlyPrice *
        RESERVED_IAAS_POLICY.effectiveMultiplier *
        SYSTEM_PARAMETERS.hoursPerMonth
    );

    const dailyBurstInstanceHours = hourlyRequired.reduce(
      (sum, req) => sum + Math.max(0, req - baseCount),
      0
    );
    const onDemandBurstComputeInr = roundTwo(
      dailyBurstInstanceHours * hourlyPrice * SYSTEM_PARAMETERS.daysPerMonth
    );

    const totalComputeInr = roundTwo(
      reservedComputeInr + onDemandBurstComputeInr
    );
    const totalMonthlyInr = roundTwo(totalComputeInr + storageAndTransferInr);

    strategies.push({
      baseReservedInstances: baseCount,
      maxBurstInstances: Math.max(0, maxRequired - baseCount),
      reservedComputeInr,
      onDemandBurstComputeInr,
      totalComputeInr,
      totalMonthlyInr,
    });
  }

  const optimal = [...strategies].sort(
    (a, b) => a.totalMonthlyInr - b.totalMonthlyInr
  )[0];

  const allOnDemand = strategies[0];
  const allReserved = strategies[strategies.length - 1];
  const peakOnDemandTotalInr = costReport.options.find(
    (o) => o.id === "on-demand-iaas"
  ).totalMonthlyCostInr;

  return {
    tier,
    maxRequiredInstances: maxRequired,
    optimal,
    allOnDemandElastic: allOnDemand,
    allReserved,
    peakFixedOnDemandTotalInr: peakOnDemandTotalInr,
    savingsVsAllReservedInr: roundTwo(
      allReserved.totalMonthlyInr - optimal.totalMonthlyInr
    ),
    savingsVsPeakOnDemandInr: roundTwo(
      peakOnDemandTotalInr - optimal.totalMonthlyInr
    ),
    strategies,
  };
}
