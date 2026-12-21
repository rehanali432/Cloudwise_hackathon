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
import {
  ANCILLARY_RATES,
  IAAS_INSTANCES,
  ON_PREMISE_PRICING,
  PAAS_PRICING,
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
    description: "Compare On-demand IaaS, Reserved IaaS, PaaS, SaaS, and On-premise.",
    href: "/costs",
    Icon: IndianRupee,
  },
  {
    title: "24h Elasticity Simulator",
    description: "Model hourly auto-scaling, 1-hour warm-up delays, and SLA breaches.",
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
        badge="Problem Statement 2"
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
            value={String(savedScenarioCount)}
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
                    ? "DB Pending"
                    : savedScenarioCount > 0
                      ? "Synced"
                      : "Empty"}
              </Badge>
            }
            detail={
              dbError
                ? "Could not query Supabase right now."
                : !dbConfigured
                  ? "Configure Supabase env variables to persist scenarios."
                  : savedScenarioCount > 0
                    ? "Stored persistently in Supabase PostgreSQL."
                    : "Save your first scenario from the Workload Analyzer."
            }
          />
          <MetricTile
            label="Cost Models"
            value="5 Models"
            icon={Layers}
            badge={<Badge variant="primary">Rate Card</Badge>}
            detail="On-demand IaaS, Reserved IaaS, PaaS, SaaS, On-premise."
          />
          <MetricTile
            label="Target Utilization"
            value={`${Math.round(SYSTEM_PARAMETERS.targetUtilization * 100)}%`}
            icon={Activity}
            badge={<Badge variant="cyan">{SYSTEM_PARAMETERS.scaleUpDelayHours}h Delay</Badge>}
            detail={`Minimum ${SYSTEM_PARAMETERS.minimumInstances} instance every hour across 24h.`}
          />
          <MetricTile
            tone="navy"
            label="Billing Window"
            value={`${SYSTEM_PARAMETERS.hoursPerMonth} hrs`}
            icon={Clock}
            badge={<Badge variant="cyanDark">30 Days</Badge>}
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
                  {dbError}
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
                          {item.summary.recommendedDeploymentModel} · Cheapest{" "}
                          {formatInr(item.summary.cheapestMonthlyCostInr)}/mo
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
                <Badge variant="outline" className="font-mono">
                  ABES 2026
                </Badge>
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
                        <td className="px-3 py-2 text-right font-mono text-[#475569]">
                          {tier.capacityRps} req/s
                        </td>
                        <td className="px-3 py-2 text-right font-mono font-semibold text-[#111827]">
                          ₹{tier.hourlyPriceInr}/hr
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <dl className="divide-y divide-slate-100 text-xs">
                <div className="flex items-center justify-between py-2">
                  <dt className="text-[#64748B]">Reserved IaaS</dt>
                  <dd className="font-mono font-medium text-[#111827]">
                    40% discount · 720 hrs
                  </dd>
                </div>
                <div className="flex items-center justify-between py-2">
                  <dt className="text-[#64748B]">PaaS Instance</dt>
                  <dd className="font-mono font-medium text-[#111827]">
                    ₹{PAAS_PRICING.hourlyPriceInr}/hr · {PAAS_PRICING.capacityRps} req/s
                  </dd>
                </div>
                <div className="flex items-center justify-between py-2">
                  <dt className="text-[#64748B]">SaaS Subscription</dt>
                  <dd className="font-mono font-medium text-[#111827]">
                    ₹{SAAS_PRICING.monthlyPerUserInr}/user/mo
                  </dd>
                </div>
                <div className="flex items-center justify-between py-2">
                  <dt className="text-[#64748B]">On-Premise Amortized</dt>
                  <dd className="font-mono font-medium text-[#111827]">
                    ₹{onPremMonthly.toFixed(2)}/mo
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
