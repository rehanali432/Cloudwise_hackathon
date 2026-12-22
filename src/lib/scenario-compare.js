import { calculateMonthlyCosts, calculateOnPremiseSizing } from "./cost-engine.js";

/**
 * Computes side-by-side comparison deltas between two saved CloudWise scenarios.
 */
export function compareScenarios(scenarioA, scenarioB) {
  if (!scenarioA || !scenarioB) {
    throw new Error("Two scenarios are required for comparison.");
  }

  const aWork = scenarioA.workload;
  const bWork = scenarioB.workload;
  const aAnalysis = scenarioA.analysis;
  const bAnalysis = scenarioB.analysis;

  const aTraffic = aAnalysis.trafficSummary;
  const bTraffic = bAnalysis.trafficSummary;

  const aRec = aAnalysis.recommendations;
  const bRec = bAnalysis.recommendations;

  // Compute fresh costs if an older stored record predates dynamic On-premise server scaling
  const aCost =
    aAnalysis.costs?.sizing?.onPremServers != null
      ? aAnalysis.costs
      : calculateMonthlyCosts(aWork);
  const bCost =
    bAnalysis.costs?.sizing?.onPremServers != null
      ? bAnalysis.costs
      : calculateMonthlyCosts(bWork);

  const aOnPremServers =
    aCost.sizing?.onPremServers ??
    calculateOnPremiseSizing(aTraffic.peakRps).requiredServers;
  const bOnPremServers =
    bCost.sizing?.onPremServers ??
    calculateOnPremiseSizing(bTraffic.peakRps).requiredServers;

  const aElast = aAnalysis.elasticity;
  const bElast = bAnalysis.elasticity;

  const modelComparisons = aCost.options.map((optA) => {
    const optB = bCost.options.find((o) => o.id === optA.id) || optA;
    const diffInr = Number(
      (optB.totalMonthlyCostInr - optA.totalMonthlyCostInr).toFixed(2)
    );
    return {
      id: optA.id,
      name: optA.name,
      scenarioACostInr: optA.totalMonthlyCostInr,
      scenarioBCostInr: optB.totalMonthlyCostInr,
      deltaInr: diffInr,
    };
  });

  const cheapestDeltaInr = Number(
    (
      bCost.cheapestOption.totalMonthlyCostInr -
      aCost.cheapestOption.totalMonthlyCostInr
    ).toFixed(2)
  );
  const recommendedDeltaInr = Number(
    (
      bCost.recommendedOption.totalMonthlyCostInr -
      aCost.recommendedOption.totalMonthlyCostInr
    ).toFixed(2)
  );

  return {
    scenarioA,
    scenarioB,
    workloadDiffs: [
      {
        label: "Active Users",
        a: aWork.users.toLocaleString("en-IN"),
        b: bWork.users.toLocaleString("en-IN"),
        delta: `${bWork.users - aWork.users >= 0 ? "+" : ""}${(
          bWork.users - aWork.users
        ).toLocaleString("en-IN")}`,
      },
      {
        label: "Peak Traffic",
        a: `${aTraffic.peakRps} req/s`,
        b: `${bTraffic.peakRps} req/s`,
        delta: `${bTraffic.peakRps - aTraffic.peakRps >= 0 ? "+" : ""}${(
          bTraffic.peakRps - aTraffic.peakRps
        ).toFixed(1)} req/s`,
      },
      {
        label: "24h Average",
        a: `${aTraffic.averageRps.toFixed(1)} req/s`,
        b: `${bTraffic.averageRps.toFixed(1)} req/s`,
        delta: `${bTraffic.averageRps - aTraffic.averageRps >= 0 ? "+" : ""}${(
          bTraffic.averageRps - aTraffic.averageRps
        ).toFixed(1)} req/s`,
      },
      {
        label: "Storage",
        a: `${aWork.storageGb} GB`,
        b: `${bWork.storageGb} GB`,
        delta: `${bWork.storageGb - aWork.storageGb >= 0 ? "+" : ""}${
          bWork.storageGb - aWork.storageGb
        } GB`,
      },
      {
        label: "Data Transfer Out",
        a: `${aWork.dataTransferOutGb} GB`,
        b: `${bWork.dataTransferOutGb} GB`,
        delta: `${bWork.dataTransferOutGb - aWork.dataTransferOutGb >= 0 ? "+" : ""}${
          bWork.dataTransferOutGb - aWork.dataTransferOutGb
        } GB`,
      },
      {
        label: "Recommended Service",
        a: aRec.serviceModel.model,
        b: bRec.serviceModel.model,
        delta:
          aRec.serviceModel.model === bRec.serviceModel.model
            ? "Match"
            : "Different",
      },
      {
        label: "Recommended Deployment",
        a: aRec.deploymentModel.model,
        b: bRec.deploymentModel.model,
        delta:
          aRec.deploymentModel.model === bRec.deploymentModel.model
            ? "Match"
            : "Different",
      },
      {
        label: "Optimal IaaS Sizing",
        a: `${aCost.sizing.iaasTier.requiredInstances} × ${aCost.sizing.iaasTier.name}`,
        b: `${bCost.sizing.iaasTier.requiredInstances} × ${bCost.sizing.iaasTier.name}`,
        delta: `${
          bCost.sizing.iaasTier.requiredInstances -
            aCost.sizing.iaasTier.requiredInstances >=
          0
            ? "+"
            : ""
        }${
          bCost.sizing.iaasTier.requiredInstances -
          aCost.sizing.iaasTier.requiredInstances
        } inst`,
      },
      {
        label: "PaaS Instances",
        a: `${aCost.sizing.paasInstances}`,
        b: `${bCost.sizing.paasInstances}`,
        delta: `${
          bCost.sizing.paasInstances - aCost.sizing.paasInstances >= 0 ? "+" : ""
        }${bCost.sizing.paasInstances - aCost.sizing.paasInstances}`,
      },
      {
        label: "On-Premise Servers (Large)",
        a: `${aOnPremServers} server(s)`,
        b: `${bOnPremServers} server(s)`,
        delta: `${bOnPremServers - aOnPremServers >= 0 ? "+" : ""}${
          bOnPremServers - aOnPremServers
        } srv`,
      },
      {
        label: "SLA Breach Hours",
        a: `${aElast.metrics.slaBreachHours}h`,
        b: `${bElast.metrics.slaBreachHours}h`,
        delta: `${
          bElast.metrics.slaBreachHours - aElast.metrics.slaBreachHours >= 0
            ? "+"
            : ""
        }${bElast.metrics.slaBreachHours - aElast.metrics.slaBreachHours}h`,
      },
      {
        label: "Elastic Monthly Savings",
        a: `₹${aElast.metrics.monthlySavingsInr.toLocaleString("en-IN")}`,
        b: `₹${bElast.metrics.monthlySavingsInr.toLocaleString("en-IN")}`,
        delta: `${
          bElast.metrics.monthlySavingsInr - aElast.metrics.monthlySavingsInr >=
          0
            ? "+"
            : ""
        }₹${(
          bElast.metrics.monthlySavingsInr - aElast.metrics.monthlySavingsInr
        ).toLocaleString("en-IN")}`,
      },
    ],
    modelComparisons,
    summary: {
      cheapestDeltaInr,
      recommendedDeltaInr,
      lowerCheapestScenario:
        cheapestDeltaInr > 0
          ? scenarioA.workload.name
          : cheapestDeltaInr < 0
            ? scenarioB.workload.name
            : "Tied",
      lowerRecommendedScenario:
        recommendedDeltaInr > 0
          ? scenarioA.workload.name
          : recommendedDeltaInr < 0
            ? scenarioB.workload.name
            : "Tied",
    },
  };
}
