import { NextResponse } from "next/server";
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
      error: "Unexpected server error while processing scenario.",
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
    const { id } = await context.params;
    const scenario = await updateScenario(id, body);
    return NextResponse.json({ scenario });
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(_request, context) {
  try {
    const { id } = await context.params;
    const result = await deleteScenario(id);
    return NextResponse.json(result);
  } catch (error) {
    return handleError(error);
  }
}
