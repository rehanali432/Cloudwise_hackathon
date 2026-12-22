import { getAdminKeyConfigStatus } from "@/lib/admin-auth";
import { getSupabaseConfigStatus } from "@/lib/supabase";
import { AboutSettingsView } from "@/components/docs/about-settings-view";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "About & Settings",
};

export default function AboutPage() {
  const status = getSupabaseConfigStatus();
  const adminStatus = getAdminKeyConfigStatus();
  return (
    <AboutSettingsView
      dbStatus={{
        configured: status.configured,
        hasUrl: status.hasUrl,
        hasServiceKey: status.hasServiceKey,
        hasAdminKey: adminStatus.configured,
      }}
    />
  );
}
