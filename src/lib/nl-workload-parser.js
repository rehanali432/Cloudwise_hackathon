import { getDefaultWorkload, getTemplateById } from "./workload.js";

function extractMatchNumber(text, pattern) {
  const match = text.match(pattern);
  if (!match) return null;
  const raw = match[1].replace(/,/g, "");
  const num = Number(raw);
  return Number.isFinite(num) && num >= 0 ? num : null;
}

/**
 * Deterministic, zero-cost natural-language workload brief parser.
 * Extracts user counts, storage, egress, template traffic shape, OS control,
 * residency, and multi-institution sharing hints with zero external API keys.
 */
export function parseNaturalLanguageWorkload(promptText) {
  const raw = typeof promptText === "string" ? promptText.trim() : "";
  if (!raw) {
    throw new Error(
      "No workload description entered. Type users, storage, or traffic details (or pick an example above) and click Populate Form."
    );
  }

  const lower = raw.toLowerCase();

  // Select baseline template curve from domain keywords
  let templateId = "college-erp";
  if (/food|delivery|restaurant|meal|order|ecommerce|flash/.test(lower)) {
    templateId = "food-delivery";
  } else if (/consortium|multi[- ]?campus|multiple institution|shared university|inter[- ]?college/.test(lower)) {
    templateId = "university-consortium";
  } else if (/ready[- ]?made|saas|turnkey|off[- ]?the[- ]?shelf|crm|mail|office/.test(lower)) {
    templateId = "ready-made-lms";
  } else if (/steady|24\/7|telemetry|constant|iot|flat/.test(lower)) {
    templateId = "steady-api";
  }

  const base =
    getTemplateById(templateId)?.workload || getDefaultWorkload();

  const users =
    extractMatchNumber(
      lower,
      /([\d,]+)\s*(?:users|students|customers|employees|members|subscribers)/
    ) ?? base.users;

  const storageGb =
    extractMatchNumber(
      lower,
      /([\d,]+(?:\.\d+)?)\s*gb\s*(?:of\s*)?(?:storage|disk|database|db)/
    ) ?? base.storageGb;

  const dataTransferOutGb =
    extractMatchNumber(
      lower,
      /([\d,]+(?:\.\d+)?)\s*gb\s*(?:of\s*)?(?:transfer|egress|bandwidth|traffic out|data out)/
    ) ?? base.dataTransferOutGb;

  const osControlRequired =
    /\b(os[- ]level|root|kernel|ssh|vm control|custom os|docker host|iaas)\b/.test(
      lower
    )
      ? !/\b(no os|without os|no root)\b/.test(lower)
      : base.osControlRequired;

  const applicationMode =
    /\b(ready[- ]?made|off[- ]?the[- ]?shelf|turnkey|saas)\b/.test(lower)
      ? "ready-made"
      : /\b(custom|build|deploy|api|portal|app)\b/.test(lower)
        ? "custom-app"
        : base.applicationMode;

  let dataResidency = base.dataResidency;
  if (/\b(hybrid|burst|sensitive.*public|on[- ]?campus.*public)\b/.test(lower)) {
    dataResidency = "hybrid-split";
  } else if (/\b(on[- ]?campus|on[- ]?premise|within institution|local only|private)\b/.test(lower)) {
    dataResidency = "on-campus";
  } else if (/\b(public cloud|no restriction|global|anywhere)\b/.test(lower)) {
    dataResidency = "no-restriction";
  }

  const institutionScope =
    /\b(multi[- ]?institution|multiple institutions|multiple colleges|consortium|shared across)\b/.test(
      lower
    )
      ? "multi-institution"
      : base.institutionScope;

  const explicitPeakRps = extractMatchNumber(
    lower,
    /([\d,]+)\s*(?:req\/s|rps|requests per second)/
  );

  let hourlyTraffic = [...base.hourlyTraffic];
  if (explicitPeakRps !== null && explicitPeakRps >= 0) {
    const currentPeak = Math.max(...hourlyTraffic, 1);
    const ratio = explicitPeakRps / currentPeak;
    hourlyTraffic = hourlyTraffic.map((v) => Math.round(v * ratio));
  }

  const titleSnippet =
    raw.length <= 48 ? raw : `${raw.slice(0, 45).trim()}...`;

  return {
    workload: {
      name: titleSnippet,
      templateId,
      users: Math.max(1, Math.round(users)),
      storageGb,
      dataTransferOutGb,
      applicationMode,
      osControlRequired,
      dataResidency,
      institutionScope,
      notes: `Parsed from workload brief: "${raw}"`,
      hourlyTraffic,
    },
    extractedFields: {
      templateId,
      users: Math.max(1, Math.round(users)),
      storageGb,
      dataTransferOutGb,
      applicationMode,
      osControlRequired,
      dataResidency,
      institutionScope,
      peakRps: Math.max(...hourlyTraffic),
    },
  };
}
