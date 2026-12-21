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
      error: "Unexpected server error while accessing scenarios.",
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
      { error: "Request body must be valid JSON.", code: "INVALID_JSON" },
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
