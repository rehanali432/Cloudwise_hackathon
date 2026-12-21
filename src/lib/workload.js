/**
 * Canonical workload definitions, preset templates, validation rules,
 * and summary helpers shared across Analyzer, Recommendation, Cost,
 * Elasticity, and API modules.
 */

export const WORKLOAD_TEMPLATES = [
  {
    id: "college-erp",
    name: "College ERP",
    category: "Academic Portal",
    description:
      "Daytime lecture, attendance, and exam-registration surge with low overnight background traffic.",
    workload: {
      name: "College ERP Portal",
      templateId: "college-erp",
      users: 1200,
      storageGb: 250,
      dataTransferOutGb: 400,
      applicationMode: "custom-app",
      osControlRequired: false,
      dataResidency: "on-campus",
      institutionScope: "single",
      notes:
        "Academic administration portal handling daytime student and faculty traffic with campus data residency.",
      hourlyTraffic: [
        10, 8, 6, 5, 6, 12, 30, 85, 190, 280, 320, 310, 260, 220, 240, 210, 175,
        120, 80, 60, 45, 32, 20, 14,
      ],
    },
  },
  {
    id: "food-delivery",
    name: "Food Delivery",
    category: "Consumer Peak",
    description:
      "Sharp lunch and dinner demand spikes requiring elastic public-cloud scale during meal hours.",
    workload: {
      name: "Food Delivery Platform",
      templateId: "food-delivery",
      users: 3500,
      storageGb: 180,
      dataTransferOutGb: 950,
      applicationMode: "custom-app",
      osControlRequired: false,
      dataResidency: "no-restriction",
      institutionScope: "single",
      notes:
        "Consumer ordering backend experiencing strong bimodal lunch (12:00–14:00) and dinner (19:00–22:00) peaks.",
      hourlyTraffic: [
        35, 20, 12, 10, 10, 15, 28, 55, 85, 110, 165, 290, 360, 310, 140, 95,
        115, 180, 320, 460, 480, 390, 210, 85,
      ],
    },
  },
  {
    id: "university-consortium",
    name: "Shared Consortium",
    category: "Multi-Institution",
    description:
      "Shared examination & research portal operated jointly across partner campuses.",
    workload: {
      name: "Inter-Campus Exam Consortium",
      templateId: "university-consortium",
      users: 2500,
      storageGb: 500,
      dataTransferOutGb: 700,
      applicationMode: "custom-app",
      osControlRequired: true,
      dataResidency: "on-campus",
      institutionScope: "multi-institution",
      notes:
        "Shared infrastructure serving multiple institutions with unified compliance and custom kernel tuning.",
      hourlyTraffic: [
        15, 12, 10, 10, 12, 20, 40, 95, 180, 260, 295, 280, 230, 245, 250, 225,
        180, 130, 95, 70, 50, 35, 25, 18,
      ],
    },
  },
  {
    id: "ready-made-lms",
    name: "Ready-Made Suite",
    category: "Turnkey SaaS",
    description:
      "Standard collaboration and course-management workspace requiring zero custom code deployment.",
    workload: {
      name: "Campus Collaboration Suite",
      templateId: "ready-made-lms",
      users: 200,
      storageGb: 120,
      dataTransferOutGb: 150,
      applicationMode: "ready-made",
      osControlRequired: false,
      dataResidency: "no-restriction",
      institutionScope: "single",
      notes:
        "Turnkey collaboration software billed per user without custom infrastructure maintenance.",
      hourlyTraffic: [
        5, 4, 3, 3, 4, 8, 18, 45, 85, 110, 120, 115, 95, 90, 95, 85, 70, 50,
        35, 28, 20, 15, 10, 6,
      ],
    },
  },
  {
    id: "steady-api",
    name: "Steady Telemetry API",
    category: "Predictable 24/7",
    description:
      "Consistent round-the-clock workload ideal for evaluating Reserved vs On-demand commitments.",
    workload: {
      name: "Telemetry Ingestion Service",
      templateId: "steady-api",
      users: 450,
      storageGb: 600,
      dataTransferOutGb: 550,
      applicationMode: "custom-app",
      osControlRequired: true,
      dataResidency: "hybrid-split",
      institutionScope: "single",
      notes:
        "Steady 24/7 telemetry collector keeping sensitive metadata on-campus while bursting analytics.",
      hourlyTraffic: [
        75, 74, 72, 70, 72, 76, 80, 84, 88, 92, 95, 94, 92, 90, 91, 93, 92, 90,
        88, 85, 82, 80, 78, 76,
      ],
    },
  },
];

export function getDefaultWorkload() {
  const first = WORKLOAD_TEMPLATES[0].workload;
  return {
    ...first,
    hourlyTraffic: [...first.hourlyTraffic],
  };
}

export function getTemplateById(templateId) {
  return WORKLOAD_TEMPLATES.find((tpl) => tpl.id === templateId) || null;
}

/**
 * Normalizes raw workload inputs into canonical numeric and enum types.
 */
export function normalizeWorkload(input = {}) {
  const hourlySource = Array.isArray(input.hourlyTraffic)
    ? input.hourlyTraffic
    : [];

  const hourlyTraffic = Array.from({ length: 24 }, (_, hour) => {
    const raw = hourlySource[hour];
    if (raw === "" || raw === null || raw === undefined) return NaN;
    return Number(raw);
  });

  const dataResidency =
    input.dataResidency === "on-campus" ||
    input.dataResidency === "hybrid-split" ||
    input.dataResidency === "no-restriction"
      ? input.dataResidency
      : input.dataMustRemainOnCampus
        ? "on-campus"
        : "no-restriction";

  return {
    name: typeof input.name === "string" ? input.name.trim() : "",
    templateId:
      typeof input.templateId === "string" && input.templateId.trim()
        ? input.templateId.trim()
        : "custom",
    users:
      input.users === "" || input.users === null || input.users === undefined
        ? NaN
        : Number(input.users),
    storageGb:
      input.storageGb === "" ||
      input.storageGb === null ||
      input.storageGb === undefined
        ? NaN
        : Number(input.storageGb),
    dataTransferOutGb:
      input.dataTransferOutGb === "" ||
      input.dataTransferOutGb === null ||
      input.dataTransferOutGb === undefined
        ? NaN
        : Number(input.dataTransferOutGb),
    applicationMode:
      input.applicationMode === "ready-made" ? "ready-made" : "custom-app",
    osControlRequired: Boolean(input.osControlRequired),
    dataResidency,
    institutionScope:
      input.institutionScope === "multi-institution"
        ? "multi-institution"
        : "single",
    notes: typeof input.notes === "string" ? input.notes.trim() : "",
    hourlyTraffic,
  };
}

/**
 * Validates workload fields and 24-hour traffic values.
 * Returns { valid, errors, hourlyErrors, normalized }.
 */
export function validateWorkload(input) {
  const normalized = normalizeWorkload(input);
  const errors = {};
  const hourlyErrors = {};

  if (!normalized.name) {
    errors.name = "Provide a scenario name to identify this workload.";
  } else if (normalized.name.length > 100) {
    errors.name = "Scenario name must be 100 characters or fewer.";
  }

  if (
    !Number.isFinite(normalized.users) ||
    !Number.isInteger(normalized.users) ||
    normalized.users < 1
  ) {
    errors.users = "Number of users must be a whole number of 1 or more.";
  }

  if (!Number.isFinite(normalized.storageGb) || normalized.storageGb < 0) {
    errors.storageGb = "Storage requirement must be 0 GB or greater.";
  }

  if (
    !Number.isFinite(normalized.dataTransferOutGb) ||
    normalized.dataTransferOutGb < 0
  ) {
    errors.dataTransferOutGb =
      "Monthly data transfer out must be 0 GB or greater.";
  }

  if (!Array.isArray(input?.hourlyTraffic) || input.hourlyTraffic.length !== 24) {
    errors.hourlyTraffic =
      "Hourly traffic must contain exactly 24 values (hours 00:00 to 23:00).";
  } else {
    normalized.hourlyTraffic.forEach((value, hour) => {
      if (!Number.isFinite(value) || value < 0) {
        hourlyErrors[hour] = "Must be ≥ 0";
      }
    });
    if (Object.keys(hourlyErrors).length > 0) {
      errors.hourlyTraffic =
        "All 24 hourly traffic entries must be valid numbers of 0 req/s or higher.";
    }
  }

  if (
    input?.applicationMode &&
    input.applicationMode !== "custom-app" &&
    input.applicationMode !== "ready-made"
  ) {
    errors.applicationMode =
      "Application mode must be either 'custom-app' or 'ready-made'.";
  }

  if (
    input?.institutionScope &&
    input.institutionScope !== "single" &&
    input.institutionScope !== "multi-institution"
  ) {
    errors.institutionScope =
      "Institution scope must be 'single' or 'multi-institution'.";
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    hourlyErrors,
    normalized,
  };
}

/**
 * Computes summary traffic metrics from a validated 24-hour curve.
 */
export function summarizeTraffic(hourlyTraffic = []) {
  const safeValues = hourlyTraffic.map((val) =>
    Number.isFinite(Number(val)) && Number(val) >= 0 ? Number(val) : 0
  );
  if (safeValues.length === 0) {
    return {
      peakRps: 0,
      peakHour: 0,
      minRps: 0,
      averageRps: 0,
      peakToAverageRatio: 0,
    };
  }

  let peakRps = safeValues[0];
  let peakHour = 0;
  let minRps = safeValues[0];
  let sum = 0;

  safeValues.forEach((val, idx) => {
    sum += val;
    if (val > peakRps) {
      peakRps = val;
      peakHour = idx;
    }
    if (val < minRps) {
      minRps = val;
    }
  });

  const averageRps = sum / safeValues.length;
  const peakToAverageRatio = averageRps > 0 ? peakRps / averageRps : 0;

  return {
    peakRps,
    peakHour,
    minRps,
    averageRps,
    peakToAverageRatio,
  };
}

export function formatHourLabel(hour) {
  return `${String(hour).padStart(2, "0")}:00`;
}
