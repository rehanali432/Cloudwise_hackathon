import { calculateMonthlyCosts } from "./cost-engine.js";
import { simulateElasticity } from "./elasticity-simulator.js";
import { validateWorkload } from "./workload.js";

/**
 * Validates an API estimate payload and returns the complete structured estimate
 * covering recommendations, itemized rate-card costs, assumptions, and elasticity.
 */
export function buildEstimateResponse(rawInput) {
  if (!rawInput || typeof rawInput !== "object" || Array.isArray(rawInput)) {
    return {
      ok: false,
      status: 400,
      error: {
        error: "Request body must be a JSON object representing a workload.",
        code: "INVALID_PAYLOAD",
      },
    };
  }

  const normalizedInput = {
    ...rawInput,
    name:
      typeof rawInput.name === "string" && rawInput.name.trim()
        ? rawInput.name.trim()
        : "API Workload Estimate",
  };

  const validation = validateWorkload(normalizedInput);
  if (!validation.valid) {
    return {
      ok: false,
      status: 400,
      error: {
        error: "Workload input validation failed.",
        code: "VALIDATION_ERROR",
        fieldErrors: validation.errors,
        hourlyErrors: validation.hourlyErrors,
      },
    };
  }

  const costReport = calculateMonthlyCosts(validation.normalized);
  const elasticity = simulateElasticity(validation.normalized);

  const byId = Object.fromEntries(
    costReport.options.map((opt) => [opt.id, opt])
  );

  return {
    ok: true,
    status: 200,
    data: {
      workload: costReport.workload,
      trafficSummary: costReport.trafficSummary,
      recommendedServiceModel: costReport.recommendation.serviceModel,
      recommendedDeploymentModel: costReport.recommendation.deploymentModel,
      iaasCostBreakdown: byId["on-demand-iaas"],
      reservedIaasCostBreakdown: byId["reserved-iaas"],
      paasCostBreakdown: byId.paas,
      saasCostBreakdown: byId.saas,
      onPremiseCostBreakdown: byId["on-premise"],
      storageAndDataTransfer: costReport.ancillary,
      totalMonthlyCosts: {
        onDemandIaasInr: byId["on-demand-iaas"].totalMonthlyCostInr,
        reservedIaasInr: byId["reserved-iaas"].totalMonthlyCostInr,
        paasInr: byId.paas.totalMonthlyCostInr,
        saasInr: byId.saas.totalMonthlyCostInr,
        onPremiseInr: byId["on-premise"].totalMonthlyCostInr,
        cheapestOption: costReport.cheapestOption.name,
        cheapestMonthlyCostInr: costReport.cheapestOption.totalMonthlyCostInr,
        recommendedOption: costReport.recommendedOption.name,
        recommendedMonthlyCostInr:
          costReport.recommendedOption.totalMonthlyCostInr,
      },
      sizing: costReport.sizing,
      driverInsights: costReport.driverInsights,
      calculationAssumptions: costReport.assumptions,
      elasticitySummary: {
        profile: elasticity.profile,
        metrics: elasticity.metrics,
        hourly: elasticity.hourly,
        assumptions: elasticity.assumptions,
      },
    },
  };
}
