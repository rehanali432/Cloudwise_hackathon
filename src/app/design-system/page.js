import { PublicShell } from "@/components/layout/public-shell";
import { DesignSystemShowcase } from "@/components/brand/design-system-showcase";

export const metadata = {
  title: "Design System",
};

export default function DesignSystemPage() {
  return (
    <PublicShell>
      <DesignSystemShowcase />
    </PublicShell>
  );
}
