import { PlannedRouteShell } from "@/components/layout/planned-route-shell";

export const metadata = {
  title: "Saved Scenarios",
};

export default function ScenariosPage() {
  return (
    <PlannedRouteShell
      eyebrow="Scenarios"
      title="Saved Scenarios"
      description="Browse, reopen, edit, delete, and share persistent workload scenarios stored in Supabase PostgreSQL."
      phaseLabel="Phase P8 & P9"
      plannedCapabilities={[
        "Persistent storage backed by Supabase PostgreSQL",
        "Open, edit, and delete previously saved workloads",
        "Shareable scenario URLs at /scenario/[id]",
        "Thoughtful empty, loading, and connection-error handling",
      ]}
    />
  );
}
