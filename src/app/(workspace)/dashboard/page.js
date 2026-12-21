import { PlannedRouteShell } from "@/components/layout/planned-route-shell";

export const metadata = {
  title: "Dashboard",
};

export default function DashboardPage() {
  return (
    <PlannedRouteShell
      eyebrow="Overview"
      title="Main Dashboard"
      description="Central cloud advisory workspace summarizing saved workload evaluations, navigation shortcuts, and system status."
      phaseLabel="Phase P3"
      plannedCapabilities={[
        "Quick links to Workload Analyzer, Simulator, and Saved Scenarios",
        "Genuine persisted scenario summary with thoughtful empty states",
        "Official ABES rate-card reference overview",
        "Responsive multi-panel layout without placeholder metrics",
      ]}
    />
  );
}
