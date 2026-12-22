import { NextResponse } from "next/server";
import { createScenario, listScenarios } from "@/lib/scenario-store";
import { getSupabaseConfigStatus, ScenarioStoreError } from "@/lib/supabase";

function handleError(error) {
  if (error instanceof ScenarioStoreError) {
    return NextResponse.json(
      {
        error: error.message,
        code: error.code,
        details: error.details,
      },
      { status: error.status }
    );
  }

  return NextResponse.json(
    {
      error:
        "Unexpected server error while accessing scenarios. Retry the request or check /about to verify Supabase settings.",
      code: "INTERNAL_ERROR",
    },
    { status: 500 }
  );
}

export async function GET() {
  try {
    const scenarios = await listScenarios();
    return NextResponse.json({
      scenarios,
      configured: true,
    });
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      {
        error:
          "Invalid JSON in request body. Send a valid JSON workload object matching the schema in README and retry.",
        code: "INVALID_JSON",
      },
      { status: 400 }
    );
  }

  try {
    const scenario = await createScenario(body);
    return NextResponse.json(
      {
        scenario,
        configured: getSupabaseConfigStatus().configured,
      },
      { status: 201 }
    );
  } catch (error) {
    return handleError(error);
  }
}
