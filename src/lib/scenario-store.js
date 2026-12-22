import { calculateMonthlyCosts } from "./cost-engine.js";
import { simulateElasticity } from "./elasticity-simulator.js";
import { generateRecommendations } from "./recommendation-engine.js";
import {
  getSupabaseServerClient,
  isValidUuid,
  ScenarioStoreError,
} from "./supabase.js";
import { validateWorkload } from "./workload.js";

function mapDatabaseError(error, fallbackMessage) {
  if (error instanceof ScenarioStoreError) return error;

  const rawMessage = error?.message || fallbackMessage || "Database operation failed.";
  const code = error?.code || "";

  if (
    rawMessage.toLowerCase().includes("fetch failed") ||
    rawMessage.toLowerCase().includes("network") ||
    rawMessage.toLowerCase().includes("enotfound") ||
    rawMessage.toLowerCase().includes("econnrefused")
  ) {
    return new ScenarioStoreError(
      "DATABASE_CONNECTION_FAILED",
      503,
      "Unable to reach Supabase PostgreSQL. Verify network access and Supabase project status.",
      rawMessage
    );
  }

  if (code === "42P01" || rawMessage.includes("does not exist")) {
    return new ScenarioStoreError(
      "DATABASE_SCHEMA_MISSING",
      503,
      "Database tables are missing. Run supabase/schema.sql in your Supabase SQL Editor.",
      rawMessage
    );
  }

  if (code === "22P02") {
    return new ScenarioStoreError(
      "INVALID_SCENARIO_ID",
      400,
      "Invalid scenario ID format. Open the scenario from /scenarios or pass a valid UUID."
    );
  }

  if (code === "42501") {
    return new ScenarioStoreError(
      "DATABASE_PERMISSION_ERROR",
      503,
      "Database permission denied. Ensure server SUPABASE_SERVICE_ROLE_KEY (secret key, not anon/publishable) is configured and supabase/schema.sql has been applied."
    );
  }

  return new ScenarioStoreError(
    "DATABASE_ERROR",
    502,
    `Database error: ${rawMessage}. Verify your Supabase project is active on /about and retry.`
  );
}

/**
 * Computes consistent scenario & analysis database payloads from a validated workload.
 */
export function buildScenarioPayloads(input) {
  const validation = validateWorkload(input);
  if (!validation.valid) {
    throw new ScenarioStoreError(
      "VALIDATION_ERROR",
      400,
      "Workload validation failed.",
      {
        errors: validation.errors,
        hourlyErrors: validation.hourlyErrors,
      }
    );
  }

  const workload = validation.normalized;
  const recommendations = generateRecommendations(workload);
  const costs = calculateMonthlyCosts(workload);
  const elasticity = simulateElasticity(workload);

  const analysisPayload = {
    workload,
    trafficSummary: recommendations.trafficSummary,
    recommendations: {
      serviceModel: recommendations.serviceModel,
      deploymentModel: recommendations.deploymentModel,
    },
    costs: {
      sizing: costs.sizing,
      ancillary: costs.ancillary,
      options: costs.options,
      cheapestOption: costs.cheapestOption,
      recommendedOption: costs.recommendedOption,
      driverInsights: costs.driverInsights,
      assumptions: costs.assumptions,
    },
    elasticity: {
      profile: elasticity.profile,
      effectiveCapacityPerInstance: elasticity.effectiveCapacityPerInstance,
      metrics: elasticity.metrics,
      hourly: elasticity.hourly,
      assumptions: elasticity.assumptions,
    },
  };

  const scenarioRow = {
    name: workload.name,
    template_id: workload.templateId,
    users_count: workload.users,
    storage_gb: workload.storageGb,
    data_transfer_out_gb: workload.dataTransferOutGb,
    application_mode: workload.applicationMode,
    os_control_required: workload.osControlRequired,
    data_residency: workload.dataResidency,
    institution_scope: workload.institutionScope,
    hourly_traffic: workload.hourlyTraffic,
    notes: workload.notes,
  };

  const analysisRow = {
    recommended_service_model: recommendations.serviceModel.model,
    recommended_deployment_model: recommendations.deploymentModel.model,
    cheapest_option_name: costs.cheapestOption.name,
    cheapest_monthly_cost_inr: costs.cheapestOption.totalMonthlyCostInr,
    recommended_monthly_cost_inr: costs.recommendedOption.totalMonthlyCostInr,
    peak_rps: recommendations.trafficSummary.peakRps,
    sla_breach_hours: elasticity.metrics.slaBreachHours,
    elastic_monthly_savings_inr: elasticity.metrics.monthlySavingsInr,
    analysis_payload: analysisPayload,
  };

  return { workload, scenarioRow, analysisRow };
}

function hydrateScenarioRecord(row) {
  const analysisRow = Array.isArray(row.scenario_analyses)
    ? row.scenario_analyses[0]
    : row.scenario_analyses;

  const workload = {
    name: row.name,
    templateId: row.template_id,
    users: Number(row.users_count),
    storageGb: Number(row.storage_gb),
    dataTransferOutGb: Number(row.data_transfer_out_gb),
    applicationMode: row.application_mode,
    osControlRequired: Boolean(row.os_control_required),
    dataResidency: row.data_residency,
    institutionScope: row.institution_scope,
    hourlyTraffic: Array.isArray(row.hourly_traffic)
      ? row.hourly_traffic.map(Number)
      : [],
    notes: row.notes || "",
  };

  const fallbackAnalysis =
    analysisRow?.analysis_payload || buildScenarioPayloads(workload).analysisRow.analysis_payload;

  return {
    id: row.id,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    workload,
    summary: {
      recommendedServiceModel:
        analysisRow?.recommended_service_model ||
        fallbackAnalysis.recommendations.serviceModel.model,
      recommendedDeploymentModel:
        analysisRow?.recommended_deployment_model ||
        fallbackAnalysis.recommendations.deploymentModel.model,
      cheapestOptionName:
        analysisRow?.cheapest_option_name ||
        fallbackAnalysis.costs.cheapestOption.name,
      cheapestMonthlyCostInr: Number(
        analysisRow?.cheapest_monthly_cost_inr ??
          fallbackAnalysis.costs.cheapestOption.totalMonthlyCostInr
      ),
      recommendedMonthlyCostInr: Number(
        analysisRow?.recommended_monthly_cost_inr ??
          fallbackAnalysis.costs.recommendedOption.totalMonthlyCostInr
      ),
      peakRps: Number(
        analysisRow?.peak_rps ?? fallbackAnalysis.trafficSummary.peakRps
      ),
      slaBreachHours: Number(
        analysisRow?.sla_breach_hours ??
          fallbackAnalysis.elasticity.metrics.slaBreachHours
      ),
      elasticMonthlySavingsInr: Number(
        analysisRow?.elastic_monthly_savings_inr ??
          fallbackAnalysis.elasticity.metrics.monthlySavingsInr
      ),
    },
    analysis: fallbackAnalysis,
  };
}

export async function listScenarios(injectedClient) {
  const client = injectedClient || getSupabaseServerClient();
  const { data, error } = await client
    .from("scenarios")
    .select("*, scenario_analyses(*)")
    .order("updated_at", { ascending: false });

  if (error) {
    throw mapDatabaseError(error, "Failed to load saved scenarios.");
  }

  return (data || []).map(hydrateScenarioRecord);
}

export async function getScenarioById(id, injectedClient) {
  if (!isValidUuid(id)) {
    throw new ScenarioStoreError(
      "INVALID_SCENARIO_ID",
      400,
      "Invalid scenario ID format (expected a UUID). Open a saved scenario from /scenarios instead."
    );
  }

  const client = injectedClient || getSupabaseServerClient();
  const { data, error } = await client
    .from("scenarios")
    .select("*, scenario_analyses(*)")
    .eq("id", id.trim())
    .maybeSingle();

  if (error) {
    throw mapDatabaseError(error, "Failed to retrieve scenario.");
  }

  if (!data) {
    throw new ScenarioStoreError(
      "SCENARIO_NOT_FOUND",
      404,
      `No saved scenario found with ID "${id}". Check that the share URL is complete or create a new scenario in /analyzer.`
    );
  }

  return hydrateScenarioRecord(data);
}

export async function createScenario(input, injectedClient) {
  const { scenarioRow, analysisRow } = buildScenarioPayloads(input);
  const client = injectedClient || getSupabaseServerClient();

  const { data: insertedScenario, error: insertError } = await client
    .from("scenarios")
    .insert(scenarioRow)
    .select("*")
    .single();

  if (insertError) {
    throw mapDatabaseError(insertError, "Failed to save scenario.");
  }

  const { data: insertedAnalysis, error: analysisError } = await client
    .from("scenario_analyses")
    .insert({
      ...analysisRow,
      scenario_id: insertedScenario.id,
    })
    .select("*")
    .single();

  if (analysisError) {
    // Compensating cleanup so partial scenarios are never orphaned
    await client.from("scenarios").delete().eq("id", insertedScenario.id);
    throw mapDatabaseError(analysisError, "Failed to save scenario analysis.");
  }

  return hydrateScenarioRecord({
    ...insertedScenario,
    scenario_analyses: insertedAnalysis,
  });
}

export async function updateScenario(id, input, injectedClient) {
  if (!isValidUuid(id)) {
    throw new ScenarioStoreError(
      "INVALID_SCENARIO_ID",
      400,
      "Invalid scenario ID format. Expected a UUID."
    );
  }

  const { scenarioRow, analysisRow } = buildScenarioPayloads(input);
  const client = injectedClient || getSupabaseServerClient();
  const trimmedId = id.trim();

  const { data: updatedScenario, error: updateError } = await client
    .from("scenarios")
    .update(scenarioRow)
    .eq("id", trimmedId)
    .select("*")
    .maybeSingle();

  if (updateError) {
    throw mapDatabaseError(updateError, "Failed to update scenario.");
  }

  if (!updatedScenario) {
    throw new ScenarioStoreError(
      "SCENARIO_NOT_FOUND",
      404,
      `No scenario found with ID "${id}".`
    );
  }

  const { data: upsertedAnalysis, error: analysisError } = await client
    .from("scenario_analyses")
    .upsert(
      {
        ...analysisRow,
        scenario_id: trimmedId,
      },
      { onConflict: "scenario_id" }
    )
    .select("*")
    .single();

  if (analysisError) {
    throw mapDatabaseError(analysisError, "Failed to update scenario analysis.");
  }

  return hydrateScenarioRecord({
    ...updatedScenario,
    scenario_analyses: upsertedAnalysis,
  });
}

export async function deleteScenario(id, injectedClient) {
  if (!isValidUuid(id)) {
    throw new ScenarioStoreError(
      "INVALID_SCENARIO_ID",
      400,
      "Invalid scenario ID format. Expected a UUID."
    );
  }

  const client = injectedClient || getSupabaseServerClient();
  const { data, error } = await client
    .from("scenarios")
    .delete()
    .eq("id", id.trim())
    .select("id")
    .maybeSingle();

  if (error) {
    throw mapDatabaseError(error, "Failed to delete scenario.");
  }

  if (!data) {
    throw new ScenarioStoreError(
      "SCENARIO_NOT_FOUND",
      404,
      `No scenario found with ID "${id}".`
    );
  }

  return { deleted: true, id: data.id };
}
