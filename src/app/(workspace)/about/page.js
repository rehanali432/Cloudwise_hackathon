import { PlannedRouteShell } from "@/components/layout/planned-route-shell";

export const metadata = {
  title: "About & Settings",
};

export default function AboutPage() {
  return (
    <PlannedRouteShell
      eyebrow="Documentation"
      title="About & Settings"
      description="Hackathon metadata, rate-card parameters, and system health configuration for CloudWise."
      phaseLabel="Phase P12"
      plannedCapabilities={[
        "Problem Statement 2 project summary & free-tier compliance",
        "Official rate-card parameters (read-only verification)",
        "REST API and /health endpoint reference",
        "Environment configuration overview",
      ]}
    />
  );
}
