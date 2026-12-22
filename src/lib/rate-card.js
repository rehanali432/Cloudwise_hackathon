/**
 * Official ABES Cloud Hackathon 2026 (Problem Statement 2) Rate Card
 * and system parameter definitions. Single source of truth used across
 * UI reference panels, cost engine, and elasticity simulator.
 */

export const SYSTEM_PARAMETERS = {
  hoursPerMonth: 720,
  daysPerMonth: 30,
  hoursPerDay: 24,
  targetUtilization: 0.7,
  minimumInstances: 1,
  scaleUpDelayHours: 1,
  currencySymbol: "₹",
};

export const IAAS_INSTANCES = [
  {
    id: "small",
    name: "Small",
    vcpu: 2,
    ramGb: 4,
    capacityRps: 100,
    hourlyPriceInr: 4,
  },
  {
    id: "medium",
    name: "Medium",
    vcpu: 4,
    ramGb: 8,
    capacityRps: 200,
    hourlyPriceInr: 8,
  },
  {
    id: "large",
    name: "Large",
    vcpu: 8,
    ramGb: 16,
    capacityRps: 400,
    hourlyPriceInr: 16,
  },
];

export const RESERVED_IAAS_POLICY = {
  discountRate: 0.4,
  effectiveMultiplier: 0.6,
  billedHoursPerMonth: SYSTEM_PARAMETERS.hoursPerMonth,
  description: `${Math.round(0.4 * 100)}% discount vs on-demand IaaS; billed for all ${SYSTEM_PARAMETERS.hoursPerMonth} hours/month.`,
};

export const PAAS_PRICING = {
  hourlyPriceInr: 6,
  capacityRps: 150,
  stepIncrement: 1,
  description: "₹6/instance/hour supporting 150 req/s per instance.",
};

export const SAAS_PRICING = {
  monthlyPerUserInr: 150,
  capacityLabel: "Unlimited",
  description: "₹150/user/month with unlimited managed capacity.",
};

export const ON_PREMISE_PRICING = {
  initialCapexInr: 240000,
  amortizationMonths: 36,
  monthlyUpkeepInr: 3000,
  description: "₹240,000 Large VM amortized over 36 months + ₹3,000/mo power & upkeep.",
};

export const ANCILLARY_RATES = {
  storagePerGbMonthlyInr: 2,
  dataTransferPerGbInr: 5,
};

export const RATE_CARD_METRICS = {
  targetUtilizationPct: Math.round(SYSTEM_PARAMETERS.targetUtilization * 100),
  reservedDiscountPct: Math.round(RESERVED_IAAS_POLICY.discountRate * 100),
  onPremSingleServerNominalRps:
    IAAS_INSTANCES.find((tier) => tier.id === "large")?.capacityRps || 400,
};
