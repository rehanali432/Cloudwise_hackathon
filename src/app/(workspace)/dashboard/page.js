import { listScenarios } from "@/lib/scenario-store";
import { getSupabaseConfigStatus } from "@/lib/supabase";
import { DashboardView } from "@/components/dashboard/dashboard-view";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Dashboard",
};

export default async function DashboardPage() {
  const { configured } = getSupabaseConfigStatus();
  let scenarios = [];
  let dbError = null;

  if (configured) {
    try {
      scenarios = await listScenarios();
    } catch (error) {
      dbError =
        error?.message ||
        "Failed to fetch scenarios from Supabase. Verify your database URL and service-role key, then refresh.";
    }
  }

  return (
    <DashboardView
      scenarios={scenarios}
      dbConfigured={configured}
      dbError={dbError}
    />
  );
}
