import Link from "next/link";
import { ArrowLeft, ShieldAlert } from "lucide-react";
import { getScenarioById } from "@/lib/scenario-store";
import { ScenarioStoreError } from "@/lib/supabase";
import { PublicShell } from "@/components/layout/public-shell";
import { SharedScenarioView } from "@/components/scenarios/shared-scenario-view";
import { buttonVariants, StateBlock } from "@/components/ui";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Shared Scenario",
};

export default async function SharedScenarioPage({ params }) {
  const { id } = await params;

  let scenario = null;
  let errorState = null;

  try {
    scenario = await getScenarioById(id);
  } catch (error) {
    const isStoreErr = error instanceof ScenarioStoreError;
    const title =
      isStoreErr && error.code === "INVALID_SCENARIO_ID"
        ? "Invalid Scenario URL"
        : isStoreErr && error.code === "SCENARIO_NOT_FOUND"
          ? "Scenario Not Found"
          : "Scenario Temporarily Unavailable";

    const description = isStoreErr
      ? error.message
      : "Unexpected error retrieving this scenario. Verify your database connection on /about or return to /scenarios.";

    errorState = { title, description };
  }

  if (errorState || !scenario) {
    return (
      <PublicShell>
        <StateBlock
          variant="error"
          icon={ShieldAlert}
          title={errorState?.title || "Scenario Not Found"}
          description={
            errorState?.description ||
            "The requested scenario could not be located."
          }
          actions={
            <>
              <Link
                href="/scenarios"
                className={buttonVariants({ variant: "outline", size: "sm" })}
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Saved Scenarios</span>
              </Link>
              <Link
                href="/analyzer"
                className={buttonVariants({ variant: "primary", size: "sm" })}
              >
                Open Workload Analyzer
              </Link>
            </>
          }
        />
      </PublicShell>
    );
  }

  return (
    <PublicShell>
      <SharedScenarioView initialScenario={scenario} />
    </PublicShell>
  );
}
