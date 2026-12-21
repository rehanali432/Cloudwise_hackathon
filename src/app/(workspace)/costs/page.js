import { PlannedRouteShell } from "@/components/layout/planned-route-shell";

export const metadata = {
  title: "Cost Comparison",
};

export default function CostsPage() {
  return (
    <PlannedRouteShell
      eyebrow="Advisory & Modeling"
      title="Monthly Cost Comparison"
      description="30-day (720-hour) rate-card breakdown across On-demand IaaS, Reserved IaaS, PaaS, SaaS, and On-premise."
      phaseLabel="Phase P6"
      plannedCapabilities={[
        "Smallest viable VM sizing at 70% target utilization",
        "Compute, storage (₹2/GB), and data transfer (₹5/GB) breakdown",
        "Cheapest vs recommended model comparison & percentage savings",
        "Explicit sizing, amortization, and billing assumptions",
      ]}
    />
  );
}
