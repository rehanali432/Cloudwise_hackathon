import { PlannedRouteShell } from "@/components/layout/planned-route-shell";

export const metadata = {
  title: "How We Decide",
};

export default function HowWeDecidePage() {
  return (
    <PlannedRouteShell
      eyebrow="Documentation"
      title="How We Decide"
      description="Transparent decision rules, target utilization thresholds, and deployment residency criteria powering CloudWise."
      phaseLabel="Phase P5"
      plannedCapabilities={[
        "Explainable IaaS vs PaaS vs SaaS decision tree",
        "Public, Private, Hybrid, and Community cloud criteria",
        "70% target utilization and 1-hour scale-up delay rationale",
        "Official ABES Cloud Hackathon rate-card documentation",
      ]}
    />
  );
}
