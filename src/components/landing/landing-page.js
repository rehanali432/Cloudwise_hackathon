import Link from "next/link";
import {
  Activity,
  ArrowRight,
  BookOpenCheck,
  Compass,
  FolderKanban,
  GitCompareArrows,
  IndianRupee,
  Layers,
  Server,
  ShieldCheck,
  SlidersHorizontal,
} from "lucide-react";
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
import { formatIndianNumber } from "@/lib/utils";
import {
  Badge,
  buttonVariants,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui";

const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Model Workload & Traffic",
    description:
      "Capture user counts, 24-hour request curves (with College ERP & Food Delivery presets), storage, egress, and residency needs.",
    href: "/analyzer",
    cta: "Open Analyzer",
    Icon: SlidersHorizontal,
  },
  {
    step: "02",
    title: "Explainable Cloud Fit",
    description:
      "Evaluate transparent rules to select IaaS, PaaS, or SaaS alongside Public, Private, Hybrid, or Community deployment.",
    href: "/how-we-decide",
    cta: "Read Rules",
    Icon: Compass,
  },
  {
    step: "03",
    title: "30-Day Cost Comparison",
    description:
      `Compare On-demand IaaS, Reserved IaaS, PaaS, SaaS, and amortized On-premise across ${SYSTEM_PARAMETERS.hoursPerMonth} hours with storage and transfer.`,
    href: "/costs",
    cta: "Compare Costs",
    Icon: IndianRupee,
  },
  {
    step: "04",
    title: "24h Elasticity Simulation",
    description:
      `Simulate hourly scaling under ${RATE_CARD_METRICS.targetUtilizationPct}% target utilization and the ${SYSTEM_PARAMETERS.scaleUpDelayHours}-hour warm-up delay to quantify SLA Breach hours and waste savings.`,
    href: "/simulator",
    cta: "Launch Simulator",
    Icon: Activity,
  },
];

const HERO_SPECS = [
  { label: "Billing Horizon", value: `${SYSTEM_PARAMETERS.hoursPerMonth} hrs / month` },
  { label: "Target Utilization", value: `${Math.round(SYSTEM_PARAMETERS.targetUtilization * 100)}% headroom` },
  { label: "Scale-Up Warmup", value: `${SYSTEM_PARAMETERS.scaleUpDelayHours} hr delay` },
  { label: "Service Models", value: "IaaS · PaaS · SaaS" },
  { label: "Deployment Scope", value: "Public · Private · Hybrid · Community" },
];

export function LandingPage() {
  const onPremMonthly =
    ON_PREMISE_PRICING.initialCapexInr / ON_PREMISE_PRICING.amortizationMonths +
    ON_PREMISE_PRICING.monthlyUpkeepInr;

  return (
    <div className="space-y-14">
      {/* Product Hero */}
      <section className="overflow-hidden rounded-2xl border border-slate-800 bg-[#0B1020] p-6 text-white shadow-sm sm:p-10 lg:p-12">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="space-y-5 lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="cyanDark">
                <ShieldCheck className="h-3.5 w-3.5" />
                ABES Cloud Hackathon 2026 · Problem Statement 2
              </Badge>
            </div>

            <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl lg:text-[42px] lg:leading-[1.14]">
              Choose the right cloud architecture before you overprovision.
            </h1>

            <p className="max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
              CloudWise translates workload demand, operational constraints, and
              hourly traffic spikes into explainable service-model recommendations,
              30-day rate-card cost breakdowns, and elasticity simulations.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/analyzer"
                className={buttonVariants({ variant: "primary", size: "lg" })}
              >
                <span>Analyze Workload</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/dashboard"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-slate-700 bg-[#111A2E] px-5 text-sm font-medium text-slate-100 transition-colors hover:border-slate-500 hover:bg-slate-800"
              >
                Open Dashboard
              </Link>
              <Link
                href="/how-we-decide"
                className="inline-flex h-11 items-center gap-1.5 px-3 text-sm font-medium text-slate-300 transition-colors hover:text-white"
              >
                <BookOpenCheck className="h-4 w-4 text-[#4F8CFF]" />
                <span>How We Decide</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-xl border border-white/10 bg-[#111A2E] p-5">
              <div className="flex items-center justify-between border-b border-white/10 pb-3.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
                  <Server className="h-3.5 w-3.5 text-[#4F8CFF]" />
                  <span>Advisory Engine Parameters</span>
                </div>
                <span className="text-xs font-medium text-[#93C5FD]">
                  Official Rate Card
                </span>
              </div>

              <dl className="mt-3 divide-y divide-white/10">
                {HERO_SPECS.map((spec) => (
                  <div
                    key={spec.label}
                    className="flex items-center justify-between gap-4 py-2.5 text-xs"
                  >
                    <dt className="text-slate-400">{spec.label}</dt>
                    <dd className="font-medium tabular-nums text-white text-right">
                      {spec.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </section>

      {/* Advisory Workflow */}
      <section className="space-y-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold text-[#2563EB]">
              End-to-End Advisory Flow
            </p>
            <h2 className="mt-1 text-2xl font-semibold tracking-tight text-[#111827]">
              Transparent decisions backed by explicit math
            </h2>
          </div>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#2563EB] hover:text-[#1D4ED8]"
          >
            <span>Explore full console</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {WORKFLOW_STEPS.map((item) => {
            const Icon = item.Icon;
            return (
              <Card key={item.step} interactive className="flex flex-col">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-[#2563EB]">
                      <Icon className="h-4.5 w-4.5" />
                    </div>
                    <span className="text-xs font-semibold tabular-nums text-[#64748B]">
                      {item.step}
                    </span>
                  </div>
                  <CardTitle className="mt-3">{item.title}</CardTitle>
                  <CardDescription>{item.description}</CardDescription>
                </CardHeader>
                <CardContent className="mt-auto pt-2">
                  <Link
                    href={item.href}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8]"
                  >
                    <span>{item.cta}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Official Rate Card Summary */}
      <section className="space-y-6">
        <div>
          <p className="text-xs font-semibold text-[#2563EB]">
            Official ABES Cloud Rate Card
          </p>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight text-[#111827]">
            Baseline pricing across compute, storage, and transfer
          </h2>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2 overflow-hidden">
            <CardHeader>
              <CardTitle>IaaS VM Tiers (On-Demand &amp; Reserved)</CardTitle>
              <CardDescription>
                {RESERVED_IAAS_POLICY.description}
              </CardDescription>
            </CardHeader>
            <CardContent className="px-0 pb-0">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-y border-slate-200 bg-slate-50/80 text-xs font-semibold text-[#64748B]">
                      <th className="px-5 py-3">Instance</th>
                      <th className="px-4 py-3 text-right">vCPU</th>
                      <th className="px-4 py-3 text-right">RAM</th>
                      <th className="px-4 py-3 text-right">Capacity</th>
                      <th className="px-4 py-3 text-right">On-Demand</th>
                      <th className="px-5 py-3 text-right">
                        Reserved (-{RATE_CARD_METRICS.reservedDiscountPct}%)
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 tabular-nums">
                    {IAAS_INSTANCES.map((tier) => (
                      <tr key={tier.id} className="hover:bg-slate-50/60">
                        <td className="px-5 py-3 font-medium text-[#111827]">
                          {tier.name}
                        </td>
                        <td className="px-4 py-3 text-right text-xs text-[#475569]">
                          {tier.vcpu}
                        </td>
                        <td className="px-4 py-3 text-right text-xs text-[#475569]">
                          {tier.ramGb} GB
                        </td>
                        <td className="px-4 py-3 text-right text-xs text-[#475569]">
                          {formatIndianNumber(tier.capacityRps)} req/s
                        </td>
                        <td className="px-4 py-3 text-right text-xs font-semibold text-[#111827]">
                          ₹{formatIndianNumber(tier.hourlyPriceInr)}/hr
                        </td>
                        <td className="px-5 py-3 text-right text-xs font-semibold text-[#2563EB]">
                          ₹{(tier.hourlyPriceInr * RESERVED_IAAS_POLICY.effectiveMultiplier).toFixed(2)}/hr
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Alternative &amp; Ancillary Rates</CardTitle>
              <CardDescription>
                Consistent storage and data-out rates applied across comparable options.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <dl className="divide-y divide-slate-100 text-sm">
                <div className="flex items-baseline justify-between gap-3 py-2.5 first:pt-0">
                  <dt className="text-[#64748B]">PaaS Instance</dt>
                  <dd className="text-xs font-semibold tabular-nums text-[#111827]">
                    ₹{formatIndianNumber(PAAS_PRICING.hourlyPriceInr)}/hr ({formatIndianNumber(PAAS_PRICING.capacityRps)} req/s)
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3 py-2.5">
                  <dt className="text-[#64748B]">SaaS License</dt>
                  <dd className="text-xs font-semibold tabular-nums text-[#111827]">
                    ₹{formatIndianNumber(SAAS_PRICING.monthlyPerUserInr)}/user/mo
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3 py-2.5">
                  <dt className="text-[#64748B]">
                    On-Premise ({ON_PREMISE_PRICING.amortizationMonths}m)
                  </dt>
                  <dd className="text-xs font-semibold tabular-nums text-[#111827]">
                    ₹{formatIndianNumber(onPremMonthly, 2)}/mo/srv
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3 py-2.5">
                  <dt className="text-[#64748B]">Block Storage</dt>
                  <dd className="text-xs font-semibold tabular-nums text-[#111827]">
                    ₹{formatIndianNumber(ANCILLARY_RATES.storagePerGbMonthlyInr)}/GB/mo
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3 py-2.5 last:pb-0">
                  <dt className="text-[#64748B]">Data Transfer Out</dt>
                  <dd className="text-xs font-semibold tabular-nums text-[#111827]">
                    ₹{formatIndianNumber(ANCILLARY_RATES.dataTransferPerGbInr)}/GB
                  </dd>
                </div>
              </dl>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Scenario Collaboration Callout */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_1px_2px_rgba(11,16,32,0.04)] sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#2563EB]">
              <Layers className="h-3.5 w-3.5" />
              <span>Scenario Repository &amp; Architecture</span>
            </div>
            <h2 className="text-xl font-semibold tracking-tight text-[#111827] sm:text-2xl">
              Save, share, and compare workload models side by side
            </h2>
            <p className="text-sm leading-relaxed text-[#64748B]">
              Navigate straight to saved scenarios, side-by-side comparison, or the
              explainable decision guide inside the CloudWise workspace.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/scenarios"
              className={buttonVariants({ variant: "outline", size: "md" })}
            >
              <FolderKanban className="h-4 w-4 text-[#2563EB]" />
              <span>Saved Scenarios</span>
            </Link>
            <Link
              href="/compare"
              className={buttonVariants({ variant: "outline", size: "md" })}
            >
              <GitCompareArrows className="h-4 w-4 text-[#2563EB]" />
              <span>Compare Models</span>
            </Link>
            <Link
              href="/dashboard"
              className={buttonVariants({ variant: "navy", size: "md" })}
            >
              <span>Open Workspace</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
