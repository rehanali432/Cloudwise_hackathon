import {
  ANCILLARY_RATES,
  IAAS_INSTANCES,
  ON_PREMISE_PRICING,
  PAAS_PRICING,
  RESERVED_IAAS_POLICY,
  SAAS_PRICING,
  SYSTEM_PARAMETERS,
} from "./rate-card.js";
import { generateRecommendations } from "./recommendation-engine.js";
import { summarizeTraffic, validateWorkload } from "./workload.js";

function roundCurrency(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/**
 * Evaluates all IaaS VM tiers for a given peak request rate and selects the
 * cost-optimal tier (breaking exact cost ties by fewest required instances).
 */
export function selectOptimalIaaSTier(peakRps) {
  const safePeak = Math.max(0, Number(peakRps) || 0);
  const targetUtil = SYSTEM_PARAMETERS.targetUtilization;

  const evaluations = IAAS_INSTANCES.map((tier) => {
    const effectiveCapacityRps = Number(
      (tier.capacityRps * targetUtil).toFixed(6)
    );
    const requiredInstances = Math.max(
      SYSTEM_PARAMETERS.minimumInstances,
      Math.ceil(safePeak / effectiveCapacityRps)
    );
    const hourlyComputeInr = requiredInstances * tier.hourlyPriceInr;

    return {
      ...tier,
      effectiveCapacityRps,
      requiredInstances,
      hourlyComputeInr,
      monthlyOnDemandComputeInr: roundCurrency(
        hourlyComputeInr * SYSTEM_PARAMETERS.hoursPerMonth
      ),
      monthlyReservedComputeInr: roundCurrency(
        hourlyComputeInr *
          RESERVED_IAAS_POLICY.effectiveMultiplier *
          RESERVED_IAAS_POLICY.billedHoursPerMonth
      ),
    };
  });

  const sorted = [...evaluations].sort((a, b) => {
    if (a.hourlyComputeInr !== b.hourlyComputeInr) {
      return a.hourlyComputeInr - b.hourlyComputeInr;
    }
    if (a.requiredInstances !== b.requiredInstances) {
      return a.requiredInstances - b.requiredInstances;
    }
    return a.capacityRps - b.capacityRps;
  });

  return {
    selected: sorted[0],
    tierEvaluations: evaluations,
  };
}

/**
 * Computes monthly cost breakdown across On-demand IaaS, Reserved IaaS,
 * PaaS, SaaS, and On-premise using the official ABES Cloud Rate Card.
 */
export function calculateMonthlyCosts(input) {
  const validation = validateWorkload(input);
  if (!validation.valid) {
    throw new Error("Cannot calculate costs for an invalid workload.");
  }

  const workload = validation.normalized;
  const traffic = summarizeTraffic(workload.hourlyTraffic);
  const recommendation = generateRecommendations(workload);

  const storageCostInr = roundCurrency(
    workload.storageGb * ANCILLARY_RATES.storagePerGbMonthlyInr
  );
  const transferCostInr = roundCurrency(
    workload.dataTransferOutGb * ANCILLARY_RATES.dataTransferPerGbInr
  );

  // 1 & 2. IaaS Sizing (On-demand & Reserved)
  const iaasSizing = selectOptimalIaaSTier(traffic.peakRps);
  const iaasTier = iaasSizing.selected;

  const onDemandComputeInr = iaasTier.monthlyOnDemandComputeInr;
  const onDemandTotalInr = roundCurrency(
    onDemandComputeInr + storageCostInr + transferCostInr
  );

  const reservedComputeInr = iaasTier.monthlyReservedComputeInr;
  const reservedTotalInr = roundCurrency(
    reservedComputeInr + storageCostInr + transferCostInr
  );

  // 3. PaaS Sizing
  const paasEffectiveCap = Number(
    (PAAS_PRICING.capacityRps * SYSTEM_PARAMETERS.targetUtilization).toFixed(6)
  );
  const paasInstances = Math.max(
    SYSTEM_PARAMETERS.minimumInstances,
    Math.ceil(traffic.peakRps / paasEffectiveCap)
  );
  const paasComputeInr = roundCurrency(
    paasInstances * PAAS_PRICING.hourlyPriceInr * SYSTEM_PARAMETERS.hoursPerMonth
  );
  const paasTotalInr = roundCurrency(
    paasComputeInr + storageCostInr + transferCostInr
  );

  // 4. SaaS
  const saasComputeInr = roundCurrency(
    workload.users * SAAS_PRICING.monthlyPerUserInr
  );
  const saasTotalInr = saasComputeInr;

  // 5. On-premise
  const onPremAmortizedCapexInr =
    ON_PREMISE_PRICING.initialCapexInr / ON_PREMISE_PRICING.amortizationMonths;
  const onPremComputeInr = roundCurrency(
    onPremAmortizedCapexInr + ON_PREMISE_PRICING.monthlyUpkeepInr
  );
  const onPremTotalInr = onPremComputeInr;
  const onPremSingleVmLimitRps = Number(
    (400 * SYSTEM_PARAMETERS.targetUtilization).toFixed(6)
  );

  const options = [
    {
      id: "on-demand-iaas",
      name: "On-demand IaaS",
      serviceCategory: "IaaS",
      instanceLabel: `${iaasTier.requiredInstances} × ${iaasTier.name}`,
      instances: iaasTier.requiredInstances,
      unitRateLabel: `₹${iaasTier.hourlyPriceInr}/hr`,
      effectiveCapacityRps: iaasTier.effectiveCapacityRps,
      computeCostInr: onDemandComputeInr,
      storageCostInr,
      transferCostInr,
      totalMonthlyCostInr: onDemandTotalInr,
      formulaNote: `${iaasTier.requiredInstances} × ₹${iaasTier.hourlyPriceInr}/hr × ${SYSTEM_PARAMETERS.hoursPerMonth}h + storage + transfer`,
      includesCloudAncillary: true,
    },
    {
      id: "reserved-iaas",
      name: "Reserved IaaS",
      serviceCategory: "IaaS",
      instanceLabel: `${iaasTier.requiredInstances} × ${iaasTier.name} (-40%)`,
      instances: iaasTier.requiredInstances,
      unitRateLabel: `₹${(iaasTier.hourlyPriceInr * RESERVED_IAAS_POLICY.effectiveMultiplier).toFixed(2)}/hr`,
      effectiveCapacityRps: iaasTier.effectiveCapacityRps,
      computeCostInr: reservedComputeInr,
      storageCostInr,
      transferCostInr,
      totalMonthlyCostInr: reservedTotalInr,
      formulaNote: `${iaasTier.requiredInstances} × ₹${iaasTier.hourlyPriceInr}/hr × 0.60 × ${SYSTEM_PARAMETERS.hoursPerMonth}h + storage + transfer`,
      includesCloudAncillary: true,
    },
    {
      id: "paas",
      name: "PaaS",
      serviceCategory: "PaaS",
      instanceLabel: `${paasInstances} × PaaS (${PAAS_PRICING.capacityRps} req/s)`,
      instances: paasInstances,
      unitRateLabel: `₹${PAAS_PRICING.hourlyPriceInr}/hr`,
      effectiveCapacityRps: paasEffectiveCap,
      computeCostInr: paasComputeInr,
      storageCostInr,
      transferCostInr,
      totalMonthlyCostInr: paasTotalInr,
      formulaNote: `${paasInstances} × ₹${PAAS_PRICING.hourlyPriceInr}/hr × ${SYSTEM_PARAMETERS.hoursPerMonth}h + storage + transfer`,
      includesCloudAncillary: true,
    },
    {
      id: "saas",
      name: "SaaS",
      serviceCategory: "SaaS",
      instanceLabel: `${workload.users} licensed users`,
      instances: workload.users,
      unitRateLabel: `₹${SAAS_PRICING.monthlyPerUserInr}/user/mo`,
      effectiveCapacityRps: null,
      computeCostInr: saasComputeInr,
      storageCostInr: 0,
      transferCostInr: 0,
      totalMonthlyCostInr: saasTotalInr,
      formulaNote: `${workload.users} users × ₹${SAAS_PRICING.monthlyPerUserInr}/mo (storage & egress bundled)`,
      includesCloudAncillary: false,
    },
    {
      id: "on-premise",
      name: "On-premise",
      serviceCategory: "On-premise",
      instanceLabel: "1 × Large VM (Capex 36m)",
      instances: 1,
      unitRateLabel: "₹9,666.67/mo",
      effectiveCapacityRps: onPremSingleVmLimitRps,
      computeCostInr: onPremComputeInr,
      storageCostInr: 0,
      transferCostInr: 0,
      totalMonthlyCostInr: onPremTotalInr,
      formulaNote: "(₹240,000 / 36) + ₹3,000/mo upkeep",
      includesCloudAncillary: false,
      exceedsSingleVmCapacity: traffic.peakRps > onPremSingleVmLimitRps,
    },
  ];

  // Identify cheapest and highest options
  const sortedByCost = [...options].sort(
    (a, b) => a.totalMonthlyCostInr - b.totalMonthlyCostInr
  );
  const cheapest = sortedByCost[0];
  const mostExpensive = sortedByCost[sortedByCost.length - 1];

  // Map recommended architectural model onto the corresponding cost option
  let recommendedCostId = "paas";
  if (recommendation.serviceModel.model === "SaaS") {
    recommendedCostId = "saas";
  } else if (recommendation.serviceModel.model === "IaaS") {
    recommendedCostId =
      recommendation.deploymentModel.model === "Private Cloud"
        ? "on-premise"
        : "reserved-iaas";
  }
  const recommendedOption =
    options.find((opt) => opt.id === recommendedCostId) || options[0];

  const onDemandOption = options.find((opt) => opt.id === "on-demand-iaas");

  const enrichedOptions = options.map((opt) => {
    const savingsVsMostExpensive = roundCurrency(
      mostExpensive.totalMonthlyCostInr - opt.totalMonthlyCostInr
    );
    const pctVsMostExpensive =
      mostExpensive.totalMonthlyCostInr > 0
        ? roundCurrency(
            (savingsVsMostExpensive / mostExpensive.totalMonthlyCostInr) * 100
          )
        : 0;
    const diffVsCheapest = roundCurrency(
      opt.totalMonthlyCostInr - cheapest.totalMonthlyCostInr
    );
    const diffVsOnDemand = roundCurrency(
      onDemandOption.totalMonthlyCostInr - opt.totalMonthlyCostInr
    );
    const pctSavingsVsOnDemand =
      onDemandOption.totalMonthlyCostInr > 0
        ? roundCurrency((diffVsOnDemand / onDemandOption.totalMonthlyCostInr) * 100)
        : 0;

    return {
      ...opt,
      isCheapest: opt.id === cheapest.id,
      isRecommended: opt.id === recommendedOption.id,
      diffVsCheapestInr: diffVsCheapest,
      savingsVsMostExpensiveInr: savingsVsMostExpensive,
      pctSavingsVsMostExpensive: pctVsMostExpensive,
      savingsVsOnDemandInr: diffVsOnDemand,
      pctSavingsVsOnDemand,
    };
  });

  const driverInsights = [];
  if (saasTotalInr > paasTotalInr) {
    driverInsights.push(
      `SaaS (₹${saasTotalInr.toLocaleString("en-IN")}/mo) exceeds PaaS (₹${paasTotalInr.toLocaleString("en-IN")}/mo) because per-user licensing scales linearly across ${workload.users} users.`
    );
  } else {
    driverInsights.push(
      `SaaS (₹${saasTotalInr.toLocaleString("en-IN")}/mo) is more economical than PaaS (₹${paasTotalInr.toLocaleString("en-IN")}/mo) for ${workload.users} users when custom deployment is unnecessary.`
    );
  }

  driverInsights.push(
    `Reserved IaaS reduces IaaS compute by 40% (saving ₹${roundCurrency(onDemandComputeInr - reservedComputeInr).toLocaleString("en-IN")}/mo vs peak-sized On-demand IaaS across 720 hours).`
  );

  if (traffic.peakRps > onPremSingleVmLimitRps) {
    driverInsights.push(
      `Warning: Peak demand (${traffic.peakRps} req/s) exceeds a single On-premise Large VM's ${onPremSingleVmLimitRps} req/s effective capacity; additional hardware would be required.`
    );
  }

  const assumptions = [
    `30-day billing cycle = ${SYSTEM_PARAMETERS.hoursPerMonth} hours; minimum ${SYSTEM_PARAMETERS.minimumInstances} instance provisioned per hour.`,
    `Peak sizing uses ${Math.round(SYSTEM_PARAMETERS.targetUtilization * 100)}% target utilization: CEILING(Peak RPS / (Capacity × 0.70)).`,
    `Selected IaaS tier (${iaasTier.name}: ${iaasTier.capacityRps} req/s @ ₹${iaasTier.hourlyPriceInr}/hr) requires ${iaasTier.requiredInstances} instance(s) for ${traffic.peakRps} req/s peak.`,
    `Cloud compute options (On-demand IaaS, Reserved IaaS, PaaS) include Storage (₹${ANCILLARY_RATES.storagePerGbMonthlyInr}/GB) and Data Out (₹${ANCILLARY_RATES.dataTransferPerGbInr}/GB).`,
    "SaaS bundles vendor storage and transfer inside the ₹150/user/month fee; On-premise reflects 36-month hardware capex amortization plus ₹3,000/month power and upkeep.",
  ];

  return {
    workload,
    trafficSummary: traffic,
    recommendation,
    sizing: {
      peakRps: traffic.peakRps,
      iaasTier,
      iaasEvaluations: iaasSizing.tierEvaluations,
      paasInstances,
      paasEffectiveCapacityRps: paasEffectiveCap,
    },
    ancillary: {
      storageGb: workload.storageGb,
      storageCostInr,
      dataTransferOutGb: workload.dataTransferOutGb,
      transferCostInr,
    },
    options: enrichedOptions,
    cheapestOption: enrichedOptions.find((o) => o.id === cheapest.id),
    recommendedOption: enrichedOptions.find(
      (o) => o.id === recommendedOption.id
    ),
    driverInsights,
    assumptions,
  };
}

export function formatInr(amount) {
  return `₹${Number(amount || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}
