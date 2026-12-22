"use client";

import { useState } from "react";
import { Activity, CheckCircle2, Database, RefreshCw, Terminal } from "lucide-react";
import { APP_INFO } from "@/lib/app-info";
import { PageHeader } from "@/components/layout/page-header";
import {
  Alert,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui";

export function AboutSettingsView({ dbStatus }) {
  const [healthResult, setHealthResult] = useState(null);
  const [checking, setChecking] = useState(false);
  const [healthError, setHealthError] = useState("");

  async function handleCheckHealth() {
    setChecking(true);
    setHealthError("");
    try {
      const response = await fetch("/health", { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) {
        setHealthError(
          `Health endpoint returned HTTP ${response.status}. Verify the server is running and reload the page.`
        );
        return;
      }
      setHealthResult(data);
    } catch {
      setHealthError(
        "Unable to reach /health. Confirm your internet connection or local Next.js server is running and click Test GET /health again."
      );
    } finally {
      setChecking(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Documentation"
        title="About & Settings"
        description="Hackathon metadata, live system diagnostics, and environment readiness without exposing secrets."
        badge="Problem Statement 2"
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Project Details</CardTitle>
            <CardDescription>
              Submission identity and repository references for ABES Cloud Hackathon 2026.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <dl className="divide-y divide-slate-100 text-sm">
              <div className="flex items-center justify-between gap-4 py-2.5 first:pt-0">
                <dt className="text-[#64748B]">Project Name</dt>
                <dd className="font-semibold text-[#111827]">{APP_INFO.name}</dd>
              </div>
              <div className="flex items-center justify-between gap-4 py-2.5">
                <dt className="text-[#64748B]">Problem Statement</dt>
                <dd className="font-mono text-xs font-semibold text-[#2563EB]">
                  Problem {APP_INFO.problemNumber}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 py-2.5">
                <dt className="text-[#64748B]">Roll Number</dt>
                <dd className="font-mono text-xs font-semibold text-[#111827]">
                  2500320100907
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 py-2.5 last:pb-0">
                <dt className="text-[#64748B]">GitHub Repository</dt>
                <dd>
                  <a
                    href={APP_INFO.repositoryUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="font-mono text-xs text-[#2563EB] underline-offset-2 hover:underline"
                  >
                    rehanali432/Cloudwise_hackathon
                  </a>
                </dd>
              </div>
            </dl>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Database className="h-4.5 w-4.5 text-[#2563EB]" />
                <CardTitle>Environment Readiness</CardTitle>
              </div>
              <Badge variant={dbStatus.configured ? "success" : "warning"}>
                {dbStatus.configured ? "Supabase Configured" : "Not Configured"}
              </Badge>
            </div>
            <CardDescription>
              Presence check for server environment variables (values are never exposed client-side).
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="divide-y divide-slate-100 rounded-lg border border-slate-200/80 text-xs">
              <div className="flex items-center justify-between px-3.5 py-2.5">
                <span className="font-mono text-[#475569]">
                  SUPABASE_URL / NEXT_PUBLIC_SUPABASE_URL
                </span>
                <Badge variant={dbStatus.hasUrl ? "success" : "outline"}>
                  {dbStatus.hasUrl ? "Set" : "Unset"}
                </Badge>
              </div>
              <div className="flex items-center justify-between px-3.5 py-2.5">
                <span className="font-mono text-[#475569]">
                  SUPABASE_SERVICE_ROLE_KEY (server-only)
                </span>
                <Badge variant={dbStatus.hasServiceKey ? "success" : "outline"}>
                  {dbStatus.hasServiceKey ? "Set" : "Unset"}
                </Badge>
              </div>
              <div className="flex items-center justify-between px-3.5 py-2.5">
                <span className="font-mono text-[#475569]">
                  CLOUDWISE_ADMIN_API_KEY (PATCH/DELETE)
                </span>
                <Badge variant={dbStatus.hasAdminKey ? "success" : "outline"}>
                  {dbStatus.hasAdminKey ? "Set" : "Unset"}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Live /health Endpoint Tester */}
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Activity className="h-4.5 w-4.5 text-[#2563EB]" />
              <div>
                <CardTitle>Live Health Endpoint Diagnostic</CardTitle>
                <CardDescription>
                  Verifies GET /health returns student roll number, problem number 2, and current Git commit hash.
                </CardDescription>
              </div>
            </div>
            <Button
              size="sm"
              variant="navy"
              onClick={handleCheckHealth}
              disabled={checking}
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${checking ? "animate-spin" : ""}`}
              />
              <span>Test GET /health</span>
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {healthError ? <Alert variant="error">{healthError}</Alert> : null}
          {healthResult ? (
            <div className="rounded-xl border border-slate-800 bg-[#0B1020] p-4 text-xs text-slate-200">
              <div className="mb-2 flex items-center gap-2 text-[#93C5FD]">
                <CheckCircle2 className="h-4 w-4" />
                <span className="font-mono font-semibold">200 OK · /health</span>
              </div>
              <pre className="overflow-x-auto font-mono leading-relaxed">
                {JSON.stringify(healthResult, null, 2)}
              </pre>
            </div>
          ) : (
            <div className="flex items-center gap-2 rounded-lg border border-dashed border-slate-300 bg-slate-50/70 px-4 py-3 text-xs text-[#64748B]">
              <Terminal className="h-4 w-4 text-[#2563EB]" />
              <span>
                Click &ldquo;Test GET /health&rdquo; to inspect the live JSON
                payload from this deployment.
              </span>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
