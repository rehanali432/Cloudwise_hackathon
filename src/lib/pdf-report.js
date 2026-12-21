"use client";

import { jsPDF } from "jspdf";
import { calculateMonthlyCosts } from "./cost-engine";
import { simulateElasticity } from "./elasticity-simulator";
import {
  calculateBreakEvenAnalysis,
  calculateMixedInfrastructure,
} from "./bonus-models";

function formatPdfCurrency(amount) {
  return `INR ${Number(amount || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

/**
 * Generates and downloads a structured multi-section PDF advisory report
 * directly in the browser without external API dependencies.
 */
export function downloadWorkloadPdfReport(workload) {
  const costReport = calculateMonthlyCosts(workload);
  const elasticity = simulateElasticity(workload);
  const breakEven = calculateBreakEvenAnalysis(workload);
  const mixed = calculateMixedInfrastructure(workload);

  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  let y = 48;

  function ensureSpace(needed = 60) {
    if (y + needed > 790) {
      doc.addPage();
      y = 48;
    }
  }

  // Navy header banner
  doc.setFillColor(11, 16, 32);
  doc.rect(0, 0, pageWidth, 86, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text("CloudWise Advisory Report", 40, 38);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(34, 211, 238);
  doc.text(
    "ABES Cloud Hackathon 2026 | Problem Statement 2 — Cloud Service & Cost Advisor",
    40,
    58
  );
  doc.setTextColor(148, 163, 184);
  doc.text(`Generated: ${new Date().toISOString().slice(0, 10)}`, 40, 74);

  y = 114;
  doc.setTextColor(17, 24, 39);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text(`Workload: ${costReport.workload.name}`, 40, y);
  y += 20;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(71, 85, 105);
  const w = costReport.workload;
  const t = costReport.trafficSummary;
  doc.text(
    `Users: ${w.users}  |  Peak: ${t.peakRps} req/s  |  Avg: ${t.averageRps.toFixed(
      1
    )} req/s  |  Storage: ${w.storageGb} GB  |  Data Out: ${w.dataTransferOutGb} GB`,
    40,
    y
  );
  y += 16;
  doc.text(
    `Mode: ${w.applicationMode}  |  OS Control: ${
      w.osControlRequired ? "Required" : "Not Required"
    }  |  Residency: ${w.dataResidency}  |  Scope: ${w.institutionScope}`,
    40,
    y
  );

  // Recommendations
  y += 28;
  ensureSpace(120);
  doc.setTextColor(17, 24, 39);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("1. Cloud Architecture Recommendations", 40, y);
  y += 18;

  const { serviceModel, deploymentModel } = costReport.recommendation;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.text(
    `Service Model: ${serviceModel.model} (${serviceModel.ruleId})`,
    40,
    y
  );
  y += 14;
  doc.setFont("helvetica", "normal");
  doc.setTextColor(71, 85, 105);
  serviceModel.reasons.forEach((reason) => {
    const lines = doc.splitTextToSize(`- ${reason}`, pageWidth - 90);
    doc.text(lines, 48, y);
    y += lines.length * 13;
  });

  y += 6;
  doc.setTextColor(17, 24, 39);
  doc.setFont("helvetica", "bold");
  doc.text(
    `Deployment Model: ${deploymentModel.model} (${deploymentModel.ruleId})`,
    40,
    y
  );
  y += 14;
  doc.setFont("helvetica", "normal");
  doc.setTextColor(71, 85, 105);
  deploymentModel.reasons.forEach((reason) => {
    const lines = doc.splitTextToSize(`- ${reason}`, pageWidth - 90);
    doc.text(lines, 48, y);
    y += lines.length * 13;
  });

  // Cost Comparison Table
  y += 20;
  ensureSpace(150);
  doc.setTextColor(17, 24, 39);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("2. 30-Day (720-Hour) Monthly Cost Breakdown", 40, y);
  y += 18;

  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139);
  doc.text("Option", 40, y);
  doc.text("Compute", 230, y);
  doc.text("Storage", 325, y);
  doc.text("Transfer", 405, y);
  doc.text("Total / Mo", 485, y);
  y += 8;
  doc.setDrawColor(226, 232, 240);
  doc.line(40, y, pageWidth - 40, y);
  y += 14;

  doc.setFont("helvetica", "normal");
  costReport.options.forEach((opt) => {
    ensureSpace(20);
    doc.setTextColor(17, 24, 39);
    const label = `${opt.name}${opt.isCheapest ? " (Cheapest)" : ""}${
      opt.isRecommended ? " *" : ""
    }`;
    doc.text(label, 40, y);
    doc.text(formatPdfCurrency(opt.computeCostInr), 230, y);
    doc.text(formatPdfCurrency(opt.storageCostInr), 325, y);
    doc.text(formatPdfCurrency(opt.transferCostInr), 405, y);
    doc.text(formatPdfCurrency(opt.totalMonthlyCostInr), 485, y);
    y += 16;
  });

  // Elasticity & Bonus Insights
  y += 16;
  ensureSpace(120);
  doc.setTextColor(17, 24, 39);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("3. Elasticity, Mixed Infrastructure & Break-Even Summary", 40, y);
  y += 18;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(71, 85, 105);
  const lines = [
    `- Elasticity (${elasticity.profile.label}): Fixed ${formatPdfCurrency(
      elasticity.metrics.monthlyFixedCostInr
    )}/mo vs Elastic ${formatPdfCurrency(
      elasticity.metrics.monthlyElasticCostInr
    )}/mo (Savings: ${elasticity.metrics.savingsPct}%, SLA Breaches: ${
      elasticity.metrics.slaBreachHours
    }h/day).`,
    `- Mixed Infrastructure (${mixed.tier.name}): ${mixed.optimal.baseReservedInstances} Reserved base + up to ${mixed.optimal.maxBurstInstances} On-demand burst = ${formatPdfCurrency(
      mixed.optimal.totalMonthlyInr
    )}/mo (saves ${formatPdfCurrency(
      mixed.savingsVsPeakOnDemandInr
    )}/mo vs peak-sized On-demand).`,
    `- On-Premise Break-Even vs ${breakEven.comparedCloudOption}: ${
      breakEven.breakEvenMonthRecommended
        ? `Month ${breakEven.breakEvenMonthRecommended} within 36-month horizon.`
        : "Does not break even within 36 months at this workload spend."
    }`,
  ];

  lines.forEach((line) => {
    const wrapped = doc.splitTextToSize(line, pageWidth - 80);
    doc.text(wrapped, 40, y);
    y += wrapped.length * 14 + 4;
  });

  const safeSlug =
    w.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "cloudwise-scenario";

  doc.save(`${safeSlug}-report.pdf`);
}
