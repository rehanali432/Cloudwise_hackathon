import { AppShell } from "@/components/layout/app-shell";
import { WorkloadProvider } from "@/components/providers/workload-provider";

export default function WorkspaceLayout({ children }) {
  return (
    <WorkloadProvider>
      <AppShell>{children}</AppShell>
    </WorkloadProvider>
  );
}
