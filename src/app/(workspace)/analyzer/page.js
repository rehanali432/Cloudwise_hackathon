import { PlannedRouteShell } from "@/components/layout/planned-route-shell";

export const metadata = {
  title: "Workload Analyzer",
};

export default function AnalyzerPage() {
  return (
    <PlannedRouteShell
      eyebrow="Advisory & Modeling"
      title="Workload Analyzer"
      description="Capture active user counts, 24-hour traffic curves, storage, egress, OS-control, and data-residency requirements."
      phaseLabel="Phase P4"
      plannedCapabilities={[
        "Interactive 24-hour traffic curve editor with preset templates",
        "College ERP, Food Delivery, and custom workload presets",
        "OS control, build-vs-buy, and institutional residency inputs",
        "Client and server validation with contextual guidance",
      ]}
    />
  );
}
