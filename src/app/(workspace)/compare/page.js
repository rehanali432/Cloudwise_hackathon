import { PlannedRouteShell } from "@/components/layout/planned-route-shell";

export const metadata = {
  title: "Compare Scenarios",
};

export default function ComparePage() {
  return (
    <PlannedRouteShell
      eyebrow="Scenarios"
      title="Scenario Comparison"
      description="Side-by-side analysis comparing workload profiles, recommended cloud models, monthly costs, and elasticity metrics."
      phaseLabel="Phase P9"
      plannedCapabilities={[
        "Compare any two saved scenarios side by side",
        "Workload profile and peak demand deltas",
        "Service/deployment recommendation differences",
        "Monthly cost and SLA breach comparisons",
      ]}
    />
  );
}
