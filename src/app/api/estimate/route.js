import { NextResponse } from "next/server";
import { buildEstimateResponse } from "@/lib/estimate-api";

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      {
        error:
          "Request body must contain valid JSON. Send a JSON object with users, storageGb, dataTransferOutGb, and 24 hourlyTraffic numbers.",
        code: "INVALID_JSON",
      },
      { status: 400 }
    );
  }

  const result = buildEstimateResponse(body);
  if (!result.ok) {
    return NextResponse.json(result.error, { status: result.status });
  }

  return NextResponse.json(result.data, { status: result.status });
}

export async function GET() {
  return NextResponse.json(
    {
      error: "Use POST /api/estimate with a workload JSON payload.",
      code: "METHOD_NOT_ALLOWED",
    },
    { status: 405 }
  );
}
