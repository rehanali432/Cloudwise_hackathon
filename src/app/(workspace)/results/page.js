import { PlannedRouteShell } from "@/components/layout/planned-route-shell";

export const metadata = {
  title: "Recommendations",
};

export default function ResultsPage() {
  return (
    <PlannedRouteShell
      eyebrow="Advisory & Modeling"
      title="Cloud Recommendation Results"
      description="Explainable primary service-model and deployment-model guidance with alternatives and trade-offs."
      phaseLabel="Phase P5"
      plannedCapabilities={[
        "Primary Service Model recommendation (IaaS, PaaS, or SaaS)",
        "Deployment Model recommendation (Public, Private, Hybrid, Community)",
        "Transparent decision rationale and key assumptions",
        "Pros, cons, and when alternative models fit better",
      ]}
    />
  );
}
