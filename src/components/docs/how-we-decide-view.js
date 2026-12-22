import Link from "next/link";
import { ArrowRight, BookOpenCheck, SlidersHorizontal } from "lucide-react";
import {
  DEPLOYMENT_MODEL_RULES,
  SERVICE_MODEL_RULES,
} from "@/lib/recommendation-engine";
import { RATE_CARD_METRICS, SYSTEM_PARAMETERS } from "@/lib/rate-card";
import { formatIndianNumber } from "@/lib/utils";
import { PageHeader } from "@/components/layout/page-header";
import {
  Badge,
  buttonVariants,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui";

const DECISION_MATRIX_ROWS = [
  {
    scenario: "Custom app · No OS control · Public allowed · Single org",
    service: "PaaS",
    deployment: "Public Cloud",
  },
  {
    scenario: "Needs OS control · Campus data residency · Single org",
    service: "IaaS",
    deployment: "Private Cloud",
  },
  {
    scenario: "Ready-made software · No OS control · Public allowed · Single org",
    service: "SaaS",
    deployment: "Public Cloud",
  },
  {
    scenario: "Custom app · Sensitive core on-campus + public burst · Single org",
    service: "PaaS",
    deployment: "Hybrid Cloud",
  },
  {
    scenario: "Shared portal across partner institutions · Common requirements",
    service: "IaaS / PaaS (by OS control)",
    deployment: "Community Cloud",
  },
];

export function HowWeDecideView() {
  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Documentation"
        title="How We Decide"
        description="Every CloudWise recommendation traces directly to transparent decision rules and official system parameters."
        actions={
          <Link
            href="/analyzer"
            className={buttonVariants({ variant: "primary", size: "sm" })}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>Test in Analyzer</span>
          </Link>
        }
      />

      {/* Service Model Decision Rules */}
      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-[#111827]">
            1. Service-Model Rules (IaaS vs PaaS vs SaaS)
          </h2>
          <p className="mt-1 text-sm text-[#64748B]">
            Evaluated in strict priority order so infrastructure control needs are never bypassed.
          </p>
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          {SERVICE_MODEL_RULES.map((rule) => (
            <Card key={rule.id} className="flex flex-col">
              <CardHeader>
                <div>
                  <span className="text-xs font-medium text-[#2563EB]">
                    Priority {rule.priority}
                  </span>
                </div>
                <CardTitle className="mt-1">{rule.title}</CardTitle>
                <CardDescription>{rule.conditionSummary}</CardDescription>
              </CardHeader>
              <CardContent className="mt-auto space-y-2.5 border-t border-slate-100 pt-4 text-xs text-[#475569]">
                <p>
                  <span className="font-semibold text-[#111827]">Strength: </span>
                  {rule.advantages[0]}
                </p>
                <p>
                  <span className="font-semibold text-[#111827]">Trade-off: </span>
                  {rule.disadvantages[0]}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Deployment Model Decision Rules */}
      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-[#111827]">
            2. Deployment-Model Rules
          </h2>
          <p className="mt-1 text-sm text-[#64748B]">
            Community Cloud applies strictly when multiple institutions share infrastructure; otherwise residency determines Public, Private, or Hybrid cloud.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {DEPLOYMENT_MODEL_RULES.map((rule) => (
            <Card key={rule.id}>
              <CardHeader>
                <span className="text-xs font-medium text-[#2563EB]">
                  Priority {rule.priority}
                </span>
                <CardTitle className="mt-1">{rule.title}</CardTitle>
                <CardDescription>{rule.conditionSummary}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2 border-t border-slate-100 pt-4 text-xs text-[#475569]">
                <p>
                  <span className="font-semibold text-[#111827]">When best: </span>
                  {rule.whenMoreAppropriate}
                </p>
                <p>
                  <span className="font-semibold text-[#111827]">Trade-off: </span>
                  {rule.disadvantages[0]}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Decision Matrix */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <BookOpenCheck className="h-4.5 w-4.5 text-[#2563EB]" />
            <CardTitle>Input-to-Outcome Matrix</CardTitle>
          </div>
          <CardDescription>
            Reference combinations showing how service abstraction pairs with deployment placement.
          </CardDescription>
        </CardHeader>
        <CardContent className="px-0 pb-0">
          <div className="divide-y divide-slate-100 border-t border-slate-200 md:hidden">
            {DECISION_MATRIX_ROWS.map((row) => (
              <div key={row.scenario} className="space-y-1.5 px-4 py-3 text-xs">
                <p className="text-[#475569]">{row.scenario}</p>
                <div className="flex flex-wrap gap-2">
                  <Badge variant="primary">{row.service}</Badge>
                  <Badge variant="outline">{row.deployment}</Badge>
                </div>
              </div>
            ))}
          </div>
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-y border-slate-200 bg-slate-50 text-xs font-semibold text-[#64748B]">
                  <th className="px-5 py-3">Workload Profile</th>
                  <th className="px-4 py-3">Service Model</th>
                  <th className="px-5 py-3">Deployment Model</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                {DECISION_MATRIX_ROWS.map((row) => (
                  <tr key={row.scenario} className="hover:bg-slate-50/60">
                    <td className="px-5 py-3 text-[#475569]">{row.scenario}</td>
                    <td className="px-4 py-3">
                      <Badge variant="primary">{row.service}</Badge>
                    </td>
                    <td className="px-5 py-3">
                      <Badge variant="outline">{row.deployment}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Enforced Engineering Parameters */}
      <Card tone="navy">
        <CardHeader>
          <CardTitle className="text-white">
            Enforced Engineering &amp; Scaling Parameters
          </CardTitle>
          <CardDescription className="text-slate-300">
            Applied identically across cost comparison, on-premise server sizing, and hourly elasticity simulation.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1.5 text-xs leading-relaxed text-slate-200 tabular-nums">
            <p>
              • {RATE_CARD_METRICS.targetUtilizationPct}% target utilization · Min{" "}
              {formatIndianNumber(SYSTEM_PARAMETERS.minimumInstances)} instance/hour ·{" "}
              {SYSTEM_PARAMETERS.scaleUpDelayHours}-hour scale-up delay ·{" "}
              {formatIndianNumber(SYSTEM_PARAMETERS.hoursPerMonth)} hours/month
            </p>
            <p>
              • On-premise servers = max(
              {SYSTEM_PARAMETERS.minimumInstances}, ceil(peak / (
              {RATE_CARD_METRICS.onPremSingleServerNominalRps} ×{" "}
              {RATE_CARD_METRICS.targetUtilizationPct}%))) Large servers
            </p>
          </div>
          <Link
            href="/results"
            className={buttonVariants({ variant: "primary", size: "sm" })}
          >
            <span>View Active Results</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
