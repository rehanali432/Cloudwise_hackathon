import Link from "next/link";
import {
  Activity,
  ArrowRight,
  BookOpenCheck,
  Clock,
  Compass,
  ExternalLink,
  FolderKanban,
  GitCompareArrows,
  IndianRupee,
  Layers,
  Network,
  SlidersHorizontal,
} from "lucide-react";
import { formatInr } from "@/lib/cost-engine";
import { formatIndianNumber } from "@/lib/utils";
import {
  ANCILLARY_RATES,
  IAAS_INSTANCES,
  ON_PREMISE_PRICING,
  PAAS_PRICING,
  RATE_CARD_METRICS,
  RESERVED_IAAS_POLICY,
  SAAS_PRICING,
  SYSTEM_PARAMETERS,
} from "@/lib/rate-card";
import { PageHeader } from "@/components/layout/page-header";
import {
  Alert,
  Badge,
  buttonVariants,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  MetricTile,
  StateBlock,
} from "@/components/ui";

const QUICK_LAUNCH_MODULES = [
  {
    title: "Workload Analyzer",
    description: "Configure users, 24-hour traffic curves, storage, egress, and residency.",
    href: "/analyzer",
    Icon: SlidersHorizontal,
  },
  {
    title: "Cloud Recommendations",
    description: "Inspect service-model and deployment-model guidance with trade-offs.",
    href: "/results",
    Icon: Compass,
  },
  {
    title: "Monthly Cost Comparison",
    description: `Compare On-demand IaaS, Reserved IaaS, PaaS, SaaS, and On-premise across ${SYSTEM_PARAMETERS.hoursPerMonth}h.`,
    href: "/costs",
    Icon: IndianRupee,
  },
  {
    title: `${SYSTEM_PARAMETERS.hoursPerDay}h Elasticity Simulator`,
    description: `Model hourly auto-scaling, ${SYSTEM_PARAMETERS.scaleUpDelayHours}-hour warm-up delays, and SLA Breach hours.`,
    href: "/simulator",
    Icon: Activity,
  },
  {
    title: "Compare Scenarios",
    description: "Evaluate two saved workload scenarios side by side across key metrics.",
    href: "/compare",
    Icon: GitCompareArrows,
  },
  {
    title: "How We Decide",
    description: "Review transparent rule logic and assumptions behind recommendations.",
    href: "/how-we-decide",
    Icon: BookOpenCheck,
  },
];

export function DashboardView({
  scenarios = [],
  dbConfigured = false,
  dbError = null,
}) {
  const savedScenarioCount = scenarios.length;
  const onPremMonthly =
    ON_PREMISE_PRICING.initialCapexInr / ON_PREMISE_PRICING.amortizationMonths +
    ON_PREMISE_PRICING.monthlyUpkeepInr;

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Workspace Overview"
        title="CloudWise Advisory Dashboard"
        description="Launch workload modeling, compare 30-day rate-card costs, simulate 24-hour elasticity, and manage saved scenarios."
        actions={
          <>
            <Link
              href="/how-we-decide"
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              <BookOpenCheck className="h-3.5 w-3.5" />
              <span>Decision Rules</span>
            </Link>
            <Link
              href="/analyzer"
              className={buttonVariants({ variant: "primary", size: "sm" })}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>New Workload</span>
            </Link>
          </>
        }
      />

      {/* Genuine System & Workspace Metrics */}
      <section aria-label="Workspace telemetry">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <MetricTile
            label="Saved Scenarios"
            value={formatIndianNumber(savedScenarioCount)}
            icon={FolderKanban}
            badge={
              <Badge
                variant={
                  dbError
                    ? "warning"
                    : savedScenarioCount > 0
                      ? "success"
                      : "outline"
                }
              >
                {dbError
                  ? "Offline"
                  : !dbConfigured
                    ? "Not configured"
                    : savedScenarioCount > 0
                      ? "Synced"
                      : "Empty"}
              </Badge>
            }
            detail={
              dbError
                ? "Database query failed. Check Supabase status on /about and retry."
                : !dbConfigured
                  ? "Set NEXT_PUBLIC_SUPABASE_URL and server-only SUPABASE_SERVICE_ROLE_KEY in environment variables to save scenarios."
                  : savedScenarioCount > 0
                    ? "Stored persistently in Supabase PostgreSQL."
                    : "Save your first scenario from the Workload Analyzer."
            }
          />
          <MetricTile
            label="Cost Models"
            value="5 Models"
            icon={Layers}
            detail="On-demand IaaS, Reserved IaaS, PaaS, SaaS, On-premise."
          />
          <MetricTile
            label="Target Utilization"
            value={`${RATE_CARD_METRICS.targetUtilizationPct}%`}
            icon={Activity}
            badge={
              <Badge variant="primary">
                {SYSTEM_PARAMETERS.scaleUpDelayHours}h Delay
              </Badge>
            }
            detail={`Minimum ${SYSTEM_PARAMETERS.minimumInstances} instance every hour across ${SYSTEM_PARAMETERS.hoursPerDay}h.`}
          />
          <MetricTile
            tone="navy"
            label="Billing Window"
            value={`${formatIndianNumber(SYSTEM_PARAMETERS.hoursPerMonth)} hrs`}
            icon={Clock}
            detail={`Storage ₹${ANCILLARY_RATES.storagePerGbMonthlyInr}/GB · Transfer ₹${ANCILLARY_RATES.dataTransferPerGbInr}/GB.`}
          />
        </div>
      </section>

      {/* Main Grid: Scenario Repository + Quick Launch */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between gap-3">
                <div>
                  <CardTitle>Recent Workload Scenarios</CardTitle>
                  <CardDescription>
                    Saved evaluations persisted in Supabase PostgreSQL.
                  </CardDescription>
                </div>
                <Link
                  href="/scenarios"
                  className="text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8] whitespace-nowrap"
                >
                  View all
                </Link>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {dbError ? (
                <Alert variant="warning" title="Database connection unavailable">
                  {dbError} Check your Supabase credentials in{" "}
                  <code>.env.local</code> or Vercel Environment Variables and
                  refresh.
                </Alert>
              ) : null}

              {scenarios.length === 0 ? (
                <StateBlock
                  variant="empty"
                  icon={FolderKanban}
                  title="No Saved Scenarios Found"
                  description="Start by modeling a workload in the Analyzer. When Supabase is connected, saved scenarios appear here with share links."
                  actions={
                    <>
                      <Link
                        href="/analyzer"
                        className={buttonVariants({ variant: "primary", size: "sm" })}
                      >
                        <span>Start Workload Analysis</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                      <Link
                        href="/how-we-decide"
                        className={buttonVariants({ variant: "outline", size: "sm" })}
                      >
                        How We Decide
                      </Link>
                    </>
                  }
                />
              ) : (
                <div className="divide-y divide-slate-100 rounded-xl border border-slate-200/80">
                  {scenarios.slice(0, 5).map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[#111827]">
                          {item.workload.name}
                        </p>
                        <p className="mt-0.5 text-xs text-[#64748B]">
                          {item.summary.recommendedServiceModel} ·{" "}
                          {item.summary.recommendedDeploymentModel} · Cheapest (5 models){" "}
                          {formatInr(item.summary.cheapestMonthlyCostInr)}/mo
                          {item.workload.dataResidency === "on-campus"
                            ? " (on-campus residency)"
                            : ""}
                        </p>
                      </div>
                      <Link
                        href={`/scenario/${item.id}`}
                        className={buttonVariants({ variant: "outline", size: "sm" })}
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        <span>Open</span>
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Advisory Modules</CardTitle>
              <CardDescription>
                Direct access to every section of the CloudWise advisory workflow.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3 sm:grid-cols-2">
              {QUICK_LAUNCH_MODULES.map((mod) => {
                const Icon = mod.Icon;
                return (
                  <Link
                    key={mod.href}
                    href={mod.href}
                    className="group flex items-start gap-3 rounded-xl border border-slate-200/90 bg-slate-50/50 p-3.5 transition-all duration-150 hover:border-[#4F8CFF]/50 hover:bg-white hover:shadow-[0_2px_8px_rgba(11,16,32,0.05)]"
                  >
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-[#2563EB] transition-colors group-hover:border-blue-200 group-hover:bg-blue-50">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#111827] group-hover:text-[#2563EB]">
                        {mod.title}
                      </p>
                      <p className="mt-0.5 text-xs leading-relaxed text-[#64748B]">
                        {mod.description}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </CardContent>
          </Card>
        </div>

        {/* Official Rate Card Reference Column */}
        <div className="space-y-6 lg:col-span-5">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between gap-2">
                <CardTitle>Rate-Card Reference</CardTitle>
              </div>
              <CardDescription>
                Official pricing inputs enforced across all CloudWise calculations.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="overflow-hidden rounded-lg border border-slate-200/80">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-[#64748B]">
                      <th className="px-3 py-2 font-semibold">IaaS Tier</th>
                      <th className="px-3 py-2 text-right font-semibold">Capacity</th>
                      <th className="px-3 py-2 text-right font-semibold">Price</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 tabular-nums">
                    {IAAS_INSTANCES.map((tier) => (
                      <tr key={tier.id}>
                        <td className="px-3 py-2 font-medium text-[#111827]">
                          {tier.name} ({tier.vcpu}vCPU/{tier.ramGb}GB)
                        </td>
                        <td className="px-3 py-2 text-right text-[#475569]">
                          {formatIndianNumber(tier.capacityRps)} req/s
                        </td>
                        <td className="px-3 py-2 text-right font-semibold text-[#111827]">
                          ₹{formatIndianNumber(tier.hourlyPriceInr)}/hr
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <dl className="divide-y divide-slate-100 text-xs tabular-nums">
                <div className="flex items-center justify-between py-2">
                  <dt className="text-[#64748B]">Reserved IaaS</dt>
                  <dd className="font-medium text-[#111827]">
                    {RATE_CARD_METRICS.reservedDiscountPct}% discount ·{" "}
                    {RESERVED_IAAS_POLICY.billedHoursPerMonth} hrs
                  </dd>
                </div>
                <div className="flex items-center justify-between py-2">
                  <dt className="text-[#64748B]">PaaS Instance</dt>
                  <dd className="font-medium text-[#111827]">
                    ₹{formatIndianNumber(PAAS_PRICING.hourlyPriceInr)}/hr · {formatIndianNumber(PAAS_PRICING.capacityRps)} req/s
                  </dd>
                </div>
                <div className="flex items-center justify-between py-2">
                  <dt className="text-[#64748B]">SaaS Subscription</dt>
                  <dd className="font-medium text-[#111827]">
                    ₹{formatIndianNumber(SAAS_PRICING.monthlyPerUserInr)}/user/mo
                  </dd>
                </div>
                <div className="flex items-center justify-between py-2">
                  <dt className="text-[#64748B]">On-Premise Amortized</dt>
                  <dd className="font-medium text-[#111827]">
                    ₹{formatIndianNumber(onPremMonthly, 2)}/mo/srv
                  </dd>
                </div>
              </dl>
            </CardContent>
          </Card>

          <Card tone="muted">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Network className="h-4 w-4 text-[#2563EB]" />
                <CardTitle>Architecture &amp; Stack Overview</CardTitle>
              </div>
              <CardDescription>
                Serverless Next.js layers designed for free-tier Vercel and Supabase deployment.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link
                href="/architecture"
                className={buttonVariants({ variant: "outline", size: "sm" })}
              >
                <span>Inspect Architecture</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
