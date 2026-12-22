import test from "node:test";
import assert from "node:assert/strict";

import { compareScenarios } from "../src/lib/scenario-compare.js";
import { buildScenarioPayloads } from "../src/lib/scenario-store.js";
import { getTemplateById } from "../src/lib/workload.js";

test("compareScenarios computes accurate side-by-side deltas across two scenarios", () => {
  const erpTpl = getTemplateById("college-erp").workload;
  const foodTpl = getTemplateById("food-delivery").workload;

  const erpPayload = buildScenarioPayloads(erpTpl);
  const foodPayload = buildScenarioPayloads(foodTpl);

  const scenarioA = {
    id: "11111111-1111-4111-8111-111111111111",
    workload: erpPayload.workload,
    summary: {
      recommendedServiceModel: erpPayload.analysisRow.recommended_service_model,
      recommendedDeploymentModel:
        erpPayload.analysisRow.recommended_deployment_model,
      cheapestOptionName: erpPayload.analysisRow.cheapest_option_name,
      cheapestMonthlyCostInr: erpPayload.analysisRow.cheapest_monthly_cost_inr,
      recommendedMonthlyCostInr:
        erpPayload.analysisRow.recommended_monthly_cost_inr,
      peakRps: erpPayload.analysisRow.peak_rps,
      slaBreachHours: erpPayload.analysisRow.sla_breach_hours,
      elasticMonthlySavingsInr:
        erpPayload.analysisRow.elastic_monthly_savings_inr,
    },
    analysis: erpPayload.analysisRow.analysis_payload,
  };

  const scenarioB = {
    id: "22222222-2222-4222-8222-222222222222",
    workload: foodPayload.workload,
    summary: {
      recommendedServiceModel:
        foodPayload.analysisRow.recommended_service_model,
      recommendedDeploymentModel:
        foodPayload.analysisRow.recommended_deployment_model,
      cheapestOptionName: foodPayload.analysisRow.cheapest_option_name,
      cheapestMonthlyCostInr: foodPayload.analysisRow.cheapest_monthly_cost_inr,
      recommendedMonthlyCostInr:
        foodPayload.analysisRow.recommended_monthly_cost_inr,
      peakRps: foodPayload.analysisRow.peak_rps,
      slaBreachHours: foodPayload.analysisRow.sla_breach_hours,
      elasticMonthlySavingsInr:
        foodPayload.analysisRow.elastic_monthly_savings_inr,
    },
    analysis: foodPayload.analysisRow.analysis_payload,
  };

  const result = compareScenarios(scenarioA, scenarioB);
  assert.equal(result.modelComparisons.length, 5);
  assert.equal(result.workloadDiffs.length >= 11, true);
  assert.equal(
    result.workloadDiffs.some(
      (d) => d.label === "On-Premise Servers (Large)" && d.a === "2 server(s)" && d.b === "2 server(s)"
    ),
    true
  );
  assert.equal(
    result.summary.cheapestDeltaInr,
    Number(
      (
        scenarioB.summary.cheapestMonthlyCostInr -
        scenarioA.summary.cheapestMonthlyCostInr
      ).toFixed(2)
    )
  );
});
