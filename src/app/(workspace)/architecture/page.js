import { PlannedRouteShell } from "@/components/layout/planned-route-shell";

export const metadata = {
  title: "Architecture",
};

export default function ArchitecturePage() {
  return (
    <PlannedRouteShell
      eyebrow="Documentation"
      title="Architecture Overview"
      description="Serverless Next.js frontend/backend architecture, business-logic layers, and zero-cost deployment stack."
      phaseLabel="Phase P12"
      plannedCapabilities={[
        "Presentation, business-logic, API, and database layer overview",
        "Vercel free-tier serverless + Supabase free-tier PostgreSQL",
        "Scaling considerations and 800-user bottleneck analysis",
        "Exportable architecture documentation for viva review",
      ]}
    />
  );
}
