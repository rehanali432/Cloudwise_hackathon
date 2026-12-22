import {
  ON_PREMISE_PRICING,
  PAAS_PRICING,
  RATE_CARD_METRICS,
  RESERVED_IAAS_POLICY,
  SAAS_PRICING,
  SYSTEM_PARAMETERS,
} from "./rate-card.js";
import { summarizeTraffic, validateWorkload } from "./workload.js";

/**
 * Declarative rule specifications shared between the evaluation engine
 * and the /how-we-decide transparency page.
 */
export const SERVICE_MODEL_RULES = [
  {
    id: "RULE_SVC_IAAS",
    model: "IaaS",
    title: "Infrastructure as a Service (IaaS)",
    conditionSummary: "OS-level control or custom infrastructure tuning is required.",
    priority: 1,
    advantages: [
      "Full OS, kernel, networking, and runtime customization.",
      "Supports legacy dependencies or specialized system packages.",
      `Flexible choice between On-Demand and ${RATE_CARD_METRICS.reservedDiscountPct}%-discounted Reserved VMs.`,
    ],
    disadvantages: [
      "Team owns OS patching, security hardening, and runtime upgrades.",
      "Requires explicit capacity sizing and scaling configuration.",
    ],
    whenMoreAppropriate:
      "Choose IaaS whenever workloads need root OS access, custom kernel settings, or specialized infrastructure software.",
  },
  {
    id: "RULE_SVC_SAAS",
    model: "SaaS",
    title: "Software as a Service (SaaS)",
    conditionSummary:
      "Ready-made software is needed rather than deploying custom code, and OS control is not required.",
    priority: 2,
    advantages: [
      "Zero server, runtime, or application maintenance overhead.",
      `Predictable per-user monthly pricing (₹${SAAS_PRICING.monthlyPerUserInr}/user/month) with unlimited capacity.`,
      "Immediate onboarding without engineering deployment cycles.",
    ],
    disadvantages: [
      "Limited code or infrastructure customization beyond vendor settings.",
      "Linear per-user pricing can become expensive at very high user counts.",
    ],
    whenMoreAppropriate:
      "Choose SaaS when off-the-shelf software satisfies functional needs and minimizing operations is the top priority.",
  },
  {
    id: "RULE_SVC_PAAS",
    model: "PaaS",
    title: "Platform as a Service (PaaS)",
    conditionSummary:
      "Building or deploying a custom application without needing OS-level control.",
    priority: 3,
    advantages: [
      "Deploy application code directly without managing VMs or OS patches.",
      `Granular single-instance scaling (${PAAS_PRICING.capacityRps} req/s capacity at ₹${PAAS_PRICING.hourlyPriceInr}/hr per instance).`,
      "Faster developer velocity for modern web APIs and student/enterprise portals.",
    ],
    disadvantages: [
      "No root OS access or low-level kernel/system customization.",
      "Tied to platform-supported runtimes and scaling primitives.",
    ],
    whenMoreAppropriate:
      "Choose PaaS when engineering teams own application code and want managed scaling without OS administration.",
  },
];

export const DEPLOYMENT_MODEL_RULES = [
  {
    id: "RULE_DEP_COMMUNITY",
    model: "Community Cloud",
    title: "Community Cloud",
    conditionSummary:
      "Infrastructure is explicitly shared across multiple partner institutions with common requirements.",
    priority: 1,
    advantages: [
      "Distributes capital, governance, and compliance overhead across partner institutions.",
      "Enforces shared academic or regulatory standards uniformly.",
      "Avoids single-institution underutilization on shared portals.",
    ],
    disadvantages: [
      "Requires inter-institutional governance and SLA agreements.",
      "Less autonomous change control than single-tenant Private Cloud.",
    ],
    whenMoreAppropriate:
      "Choose Community Cloud only when multiple organizations genuinely share common workloads, compliance mandates, and infrastructure governance.",
  },
  {
    id: "RULE_DEP_PRIVATE",
    model: "Private Cloud",
    title: "Private Cloud",
    conditionSummary:
      "Single institution requires all data and compute to remain strictly on campus.",
    priority: 2,
    advantages: [
      "Maximum physical data sovereignty and campus network isolation.",
      "Direct institutional control over compliance boundaries.",
      "Predictable long-term baseline cost once hardware is amortized.",
    ],
    disadvantages: [
      `High upfront capital outlay (₹${ON_PREMISE_PRICING.initialCapexInr.toLocaleString("en-IN")} initial VM Large capex per server).`,
      "Limited burst capacity beyond on-premise hardware headroom.",
    ],
    whenMoreAppropriate:
      "Choose Private Cloud when strict institutional data residency prohibits hosting workloads off-campus.",
  },
  {
    id: "RULE_DEP_HYBRID",
    model: "Hybrid Cloud",
    title: "Hybrid Cloud",
    conditionSummary:
      "Sensitive data must remain on campus while variable traffic needs public-cloud burst scalability.",
    priority: 3,
    advantages: [
      "Keeps sensitive records on campus while absorbing peak demand elastically.",
      "Balances regulatory residency with lower peak capital expenditure.",
      "Supports phased cloud modernization without full lift-and-shift.",
    ],
    disadvantages: [
      "Higher architectural complexity across on-campus and public networks.",
      "Requires secure VPN/interconnect, identity federation, and split monitoring.",
    ],
    whenMoreAppropriate:
      "Choose Hybrid Cloud when core records cannot leave campus but traffic spikes outgrow fixed local capacity.",
  },
  {
    id: "RULE_DEP_PUBLIC",
    model: "Public Cloud",
    title: "Public Cloud",
    conditionSummary:
      "Single institution with no campus data-residency lock requiring elastic pay-as-you-go scale.",
    priority: 4,
    advantages: [
      "Zero upfront hardware capex and instant regional availability.",
      "Elastic capacity adapts to spiky hourly demand curves.",
      "Managed storage and networking services out of the box.",
    ],
    disadvantages: [
      "Ongoing operational spend scales directly with usage and egress.",
      "Data resides in third-party cloud regions rather than on campus.",
    ],
    whenMoreAppropriate:
      "Choose Public Cloud when no campus residency mandate restricts external hosting and elasticity matters.",
  },
];

function findRule(rules, model) {
  return rules.find((rule) => rule.model === model);
}

/**
 * Evaluates explainable Service Model (IaaS, PaaS, SaaS) decision rules.
 */
export function recommendServiceModel(workload) {
  const traffic = summarizeTraffic(workload.hourlyTraffic);
  const reasons = [];
  const assumptions = [
    `Capacity recommendations assume a ${RATE_CARD_METRICS.targetUtilizationPct}% target utilization threshold and at least ${SYSTEM_PARAMETERS.minimumInstances} active instance.`,
  ];

  let selectedModel = "PaaS";
  let ruleId = "RULE_SVC_PAAS";

  if (workload.osControlRequired) {
    selectedModel = "IaaS";
    ruleId = "RULE_SVC_IAAS";
    reasons.push(
      "OS-level control is required, which excludes managed SaaS and abstract PaaS runtimes."
    );
    if (workload.applicationMode === "ready-made") {
      assumptions.push(
        "Ready-made software was selected alongside OS control; OS/infrastructure control takes precedence and requires IaaS VM hosting."
      );
    }
    if (traffic.peakRps > 0) {
      reasons.push(
        `Peak load of ${traffic.peakRps} req/s can be sized explicitly across Small/Medium/Large IaaS tiers.`
      );
    }
  } else if (workload.applicationMode === "ready-made") {
    selectedModel = "SaaS";
    ruleId = "RULE_SVC_SAAS";
    reasons.push(
      "The workload adopts ready-made software rather than custom application deployment, eliminating infrastructure management."
    );
    reasons.push(
      `With ${workload.users} active users and no OS-level dependency, per-user SaaS licensing offers unlimited rate-card capacity.`
    );
    if (workload.users > 500) {
      assumptions.push(
        "At higher user counts, compare SaaS per-user fees against PaaS/IaaS in Cost Comparison to verify budget efficiency."
      );
    }
  } else {
    selectedModel = "PaaS";
    ruleId = "RULE_SVC_PAAS";
    reasons.push(
      "You are building/deploying a custom application without needing low-level OS administration."
    );
    reasons.push(
      `PaaS scales smoothly in ${PAAS_PRICING.stepIncrement}-instance steps (${PAAS_PRICING.capacityRps} req/s nominal per instance) around your ${traffic.peakRps} req/s peak.`
    );
  }

  if (traffic.peakRps === 0) {
    assumptions.push(
      "Peak traffic is currently 0 req/s; minimum 1-instance baseline still applies to compute-hosted options."
    );
  }

  if (workload.dataResidency === "on-campus" && selectedModel === "SaaS") {
    assumptions.push(
      "Campus-only data residency conflicts with multi-tenant external SaaS unless hosted on an institutional private SaaS appliance."
    );
  }

  const primaryRule = findRule(SERVICE_MODEL_RULES, selectedModel);
  const alternatives = SERVICE_MODEL_RULES.filter(
    (rule) => rule.model !== selectedModel
  ).map((rule) => ({
    model: rule.model,
    title: rule.title,
    advantages: rule.advantages,
    disadvantages: rule.disadvantages,
    whenMoreAppropriate: rule.whenMoreAppropriate,
  }));

  return {
    model: selectedModel,
    title: primaryRule.title,
    ruleId,
    conditionSummary: primaryRule.conditionSummary,
    reasons,
    assumptions,
    advantages: primaryRule.advantages,
    disadvantages: primaryRule.disadvantages,
    alternatives,
  };
}

/**
 * Evaluates explainable Deployment Model (Public, Private, Hybrid, Community) rules.
 */
export function recommendDeploymentModel(workload) {
  const traffic = summarizeTraffic(workload.hourlyTraffic);
  const reasons = [];
  const assumptions = [];

  let selectedModel = "Public Cloud";
  let ruleId = "RULE_DEP_PUBLIC";

  if (workload.institutionScope === "multi-institution") {
    selectedModel = "Community Cloud";
    ruleId = "RULE_DEP_COMMUNITY";
    reasons.push(
      "Infrastructure is explicitly designated for shared use across multiple partner institutions with common operational requirements."
    );
    if (workload.dataResidency === "on-campus") {
      reasons.push(
        "Campus residency constraints align with a federated consortium enclave hosted within participating institutions."
      );
    } else {
      assumptions.push(
        "Assumes partner institutions share governance agreements and standardized security baselines."
      );
    }
  } else if (workload.dataResidency === "on-campus") {
    selectedModel = "Private Cloud";
    ruleId = "RULE_DEP_PRIVATE";
    reasons.push(
      "All data and compute must remain strictly on campus for a single institution."
    );
    reasons.push(
      "Private Cloud keeps sensitive institutional records inside dedicated local infrastructure."
    );
    assumptions.push(
      `Assumes institutional capacity can accommodate peak load or handle ${SYSTEM_PARAMETERS.scaleUpDelayHours}-hour provisioning limits.`
    );
  } else if (workload.dataResidency === "hybrid-split") {
    selectedModel = "Hybrid Cloud";
    ruleId = "RULE_DEP_HYBRID";
    reasons.push(
      "Sensitive institutional records remain on campus while variable traffic bursts leverage Public Cloud elasticity."
    );
    if (traffic.peakToAverageRatio >= 2) {
      reasons.push(
        `Your ${traffic.peakToAverageRatio.toFixed(2)}× peak-to-average burst ratio benefits from public-cloud burst capacity without overbuilding local hardware.`
      );
    }
    assumptions.push(
      "Assumes secure network connectivity and workload partitioning between on-campus and public tiers."
    );
  } else {
    selectedModel = "Public Cloud";
    ruleId = "RULE_DEP_PUBLIC";
    reasons.push(
      "No campus data-residency lock or multi-institution sharing restriction applies."
    );
    reasons.push(
      `Public Cloud provides immediate elasticity for ${traffic.peakRps} req/s peak demand with zero upfront hardware capex.`
    );
    assumptions.push(
      "Assumes compliance policies allow hosting in standard commercial cloud regions."
    );
  }

  const primaryRule = findRule(DEPLOYMENT_MODEL_RULES, selectedModel);
  const alternatives = DEPLOYMENT_MODEL_RULES.filter(
    (rule) => rule.model !== selectedModel
  ).map((rule) => ({
    model: rule.model,
    title: rule.title,
    advantages: rule.advantages,
    disadvantages: rule.disadvantages,
    whenMoreAppropriate: rule.whenMoreAppropriate,
  }));

  return {
    model: selectedModel,
    title: primaryRule.title,
    ruleId,
    conditionSummary: primaryRule.conditionSummary,
    reasons,
    assumptions,
    advantages: primaryRule.advantages,
    disadvantages: primaryRule.disadvantages,
    alternatives,
  };
}

/**
 * Generates complete service-model and deployment-model recommendations
 * from a validated workload payload.
 */
export function generateRecommendations(input) {
  const validation = validateWorkload(input);
  if (!validation.valid) {
    throw new Error("Cannot generate recommendations for an invalid workload.");
  }

  const workload = validation.normalized;
  const trafficSummary = summarizeTraffic(workload.hourlyTraffic);
  const serviceModel = recommendServiceModel(workload);
  const deploymentModel = recommendDeploymentModel(workload);

  return {
    workload,
    trafficSummary,
    serviceModel,
    deploymentModel,
  };
}
