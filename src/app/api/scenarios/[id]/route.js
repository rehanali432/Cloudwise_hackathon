import { NextResponse } from "next/server";
import { assertAdminAuthorized } from "@/lib/admin-auth";
import {
  deleteScenario,
  getScenarioById,
  updateScenario,
} from "@/lib/scenario-store";
import { ScenarioStoreError } from "@/lib/supabase";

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
        "Unexpected server error while processing scenario. Retry in a moment or verify database settings on /about.",
      code: "INTERNAL_ERROR",
    },
    { status: 500 }
  );
}

export async function GET(_request, context) {
  try {
    const { id } = await context.params;
    const scenario = await getScenarioById(id);
    return NextResponse.json({ scenario });
  } catch (error) {
    return handleError(error);
  }
}

export async function PATCH(request, context) {
  try {
    assertAdminAuthorized(request);
  } catch (error) {
    return handleError(error);
  }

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
    const { id } = await context.params;
    const scenario = await updateScenario(id, body);
    return NextResponse.json({ scenario });
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(request, context) {
  try {
    assertAdminAuthorized(request);
    const { id } = await context.params;
    const result = await deleteScenario(id);
    return NextResponse.json(result);
  } catch (error) {
    return handleError(error);
  }
}
