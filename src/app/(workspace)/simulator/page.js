import { PlannedRouteShell } from "@/components/layout/planned-route-shell";

export const metadata = {
  title: "Elasticity Simulator",
};

export default function SimulatorPage() {
  return (
    <PlannedRouteShell
      eyebrow="Advisory & Modeling"
      title="24-Hour Elasticity Simulator"
      description="Hourly instance scaling simulation modeling target utilization and the 1-hour scale-up provisioning delay."
      phaseLabel="Phase P7"
      plannedCapabilities={[
        "Required vs available instance trajectories across 24 hours",
        "1-hour scale-up delay tracking and SLA breach detection",
        "Fixed peak provisioning vs elastic provisioning cost comparison",
        "Interactive Recharts visualizations for utilization and waste",
      ]}
    />
  );
}
