"use client";

import Link from "next/link";
import {
  Activity,
  ArrowRight,
  Info,
  ShieldAlert,
  SlidersHorizontal,
} from "lucide-react";
import { cn, formatIndianNumber } from "@/lib/utils";
import { calculateMonthlyCosts, formatInr } from "@/lib/cost-engine";
import { RATE_CARD_METRICS, SYSTEM_PARAMETERS } from "@/lib/rate-card";
import { validateWorkload } from "@/lib/workload";
import { useWorkload } from "@/components/providers/workload-provider";
import { PageHeader } from "@/components/layout/page-header";
import { AdvisoryVerdict } from "@/components/shared/advisory-verdict";
import {
  Alert,
  Badge,
  buttonVariants,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  StateBlock,
} from "@/components/ui";
import { CostComparisonChart } from "./cost-comparison-chart";
import { BonusAnalyticsPanel } from "./bonus-analytics-panel";

export function CostComparisonView() {
  const { analyzedWorkload, draftWorkload } = useWorkload();
  const candidate = analyzedWorkload || draftWorkload;
  const validation = validateWorkload(candidate);

  if (!validation.valid) {
    return (
      <div className="space-y-6">
        <PageHeader
          eyebrow="Advisory & Modeling"
          title="Monthly Cost Comparison"
          description={`Compare ${formatIndianNumber(SYSTEM_PARAMETERS.hoursPerMonth)}-hour monthly costs under the rate card.`}
        />
        <StateBlock
          variant="error"
          icon={ShieldAlert}
          title="Workload inputs are incomplete or invalid"
          description="One or more required fields (users, storage, egress, or the 24 hourly request values) failed validation. Open the Workload Analyzer and correct the highlighted fields to view costs."
          actions={
            <Link
              href="/analyzer"
              className={buttonVariants({ variant: "primary", size: "sm" })}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Open Workload Analyzer</span>
            </Link>
          }
        />
      </div>
    );
  }

  const report = calculateMonthlyCosts(validation.normalized);
  const {
    workload,
    sizing,
    ancillary,
    options,
    isCampusRestricted,
    driverInsights,
    assumptions,
  } = report;

  const targetUtilPct = RATE_CARD_METRICS.targetUtilizationPct;
  const onPremOption = options.find((o) => o.id === "on-premise");

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Advisory & Modeling"
        title="Monthly Cost Comparison"
        description={`${formatIndianNumber(SYSTEM_PARAMETERS.daysPerMonth)}-day (${formatIndianNumber(SYSTEM_PARAMETERS.hoursPerMonth)}-hour) breakdown across the 5 standard models for "${workload.name}" (${formatIndianNumber(workload.users)} users · ${formatIndianNumber(sizing.peakRps)} req/s peak · ${formatIndianNumber(ancillary.storageGb)} GB storage · ${formatIndianNumber(ancillary.dataTransferOutGb)} GB out).`}
        actions={
          <>
            <Link
              href="/analyzer"
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Edit Workload</span>
            </Link>
            <Link
              href="/simulator"
              className={buttonVariants({ variant: "primary", size: "sm" })}
            >
              <Activity className="h-3.5 w-3.5" />
              <span>Elasticity Simulator</span>
            </Link>
          </>
        }
      />

      <AdvisoryVerdict
        workload={workload}
        ctaHref="/results"
        ctaLabel="View full model recommendations"
      />

      {!analyzedWorkload ? (
        <Alert variant="info" title="Live draft estimate">
          Costs below reflect your active Workload Analyzer draft.
        </Alert>
      ) : null}

      {isCampusRestricted ? (
        <Alert
          variant="warning"
          title="On-campus residency active: public-cloud rates are reference only"
        >
          Because data must remain on campus, public-cloud prices (On-demand
          IaaS, Reserved IaaS, PaaS, SaaS, and Mixed Base + Burst) are shown as{" "}
          <strong>off-campus reference figures only</strong>—not as the cost of
          your Private deployment. On-premise (
          {formatIndianNumber(sizing.onPremServers)} Large server(s) at{" "}
          {formatInr(onPremOption.totalMonthlyCostInr)}/mo) is the compliant
          on-campus baseline.
        </Alert>
      ) : null}

      {sizing.onPremServers > 1 ? (
        <Alert variant="info" title="On-premise multi-server scaling applied">
          Peak demand ({formatIndianNumber(sizing.peakRps)} req/s) exceeds 1
          Large server&apos;s{" "}
          {formatIndianNumber(sizing.onPremSizing.singleServerEffectiveRps)} req/s
          effective capacity ({targetUtilPct}% of{" "}
          {formatIndianNumber(sizing.onPremSizing.nominalPerServerRps)} req/s).
          On-premise servers = max(
          {formatIndianNumber(SYSTEM_PARAMETERS.minimumInstances)}, ceil(peak /
          ({formatIndianNumber(sizing.onPremSizing.nominalPerServerRps)} ×{" "}
          {targetUtilPct}%))) = {formatIndianNumber(sizing.onPremServers)} Large
          servers ({formatInr(onPremOption.totalMonthlyCostInr)}/mo amortized).
        </Alert>
      ) : null}

      {/* Stacked Cost Visualization */}
      <Card>
        <CardHeader>
          <CardTitle>Total Monthly Cost Breakdown</CardTitle>
          <CardDescription>
            Compute, storage, and transfer totals across the 5 standard models over{" "}
            {formatIndianNumber(SYSTEM_PARAMETERS.hoursPerMonth)} monthly hours
            (Mixed Base + Burst is shown separately below).
          </CardDescription>
        </CardHeader>
        <CardContent>
          <CostComparisonChart options={options} />
        </CardContent>
      </Card>

      {/* 390px-friendly Stacked List + Desktop Comparison Table */}
      <Card className="overflow-hidden">
        <CardHeader>
          <CardTitle>5-Model Monthly Cost Comparison</CardTitle>
          <CardDescription>
            &ldquo;Cheapest&rdquo; compares the 5 standard models below; the separate Mixed Base + Burst strategy can cost less.
          </CardDescription>
        </CardHeader>
        <CardContent className="px-0 pb-0">
          {/* Mobile stacked summary so totals are visible at 390px with zero sideways scroll */}
          <div className="divide-y divide-slate-100 border-t border-slate-200 md:hidden">
            {options.map((opt) => (
              <div
                key={opt.id}
                className={cn(
                  "space-y-2.5 px-4 py-4",
                  opt.isCheapest && "bg-emerald-50/30"
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#111827]">
                      {opt.name}
                    </p>
                    <p className="mt-0.5 text-xs text-[#64748B]">
                      {opt.instanceLabel} · {opt.unitRateLabel}
                    </p>
                  </div>
                  <div className="shrink-0 text-right tabular-nums">
                    <p className="text-base font-semibold text-[#111827]">
                      {formatInr(opt.totalMonthlyCostInr)}
                    </p>
                    <p className="text-[11px] text-[#64748B]">
                      {opt.id === "on-demand-iaas"
                        ? "Baseline"
                        : opt.savingsVsOnDemandInr >= 0
                          ? `-${opt.pctSavingsVsOnDemand}% vs On-Dmd`
                          : `+${Math.abs(opt.pctSavingsVsOnDemand)}% vs On-Dmd`}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {opt.isCheapest ? (
                    <Badge variant="success">Cheapest (5 models)</Badge>
                  ) : null}
                  {opt.isRecommended ? (
                    <Badge variant="primary">Recommended</Badge>
                  ) : null}
                  {opt.isReferenceOnly ? (
                    <Badge variant="warning">Reference only (off-campus)</Badge>
                  ) : null}
                </div>

                <dl className="grid grid-cols-3 gap-2 rounded-lg bg-slate-50 px-3 py-2 text-[11px] tabular-nums">
                  <div>
                    <dt className="text-[#64748B]">Compute</dt>
                    <dd className="font-medium text-[#111827]">
                      {formatInr(opt.computeCostInr)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#64748B]">Storage</dt>
                    <dd className="font-medium text-[#111827]">
                      {formatInr(opt.storageCostInr)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#64748B]">Transfer</dt>
                    <dd className="font-medium text-[#111827]">
                      {formatInr(opt.transferCostInr)}
                    </dd>
                  </div>
                </dl>
              </div>
            ))}
          </div>

          {/* Desktop 7-column comparison table */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-y border-slate-200 bg-slate-50 text-xs font-semibold text-[#64748B]">
                  <th className="px-5 py-3">Model</th>
                  <th className="px-4 py-3">Provisioning</th>
                  <th className="px-4 py-3 text-right">Compute</th>
                  <th className="px-4 py-3 text-right">Storage</th>
                  <th className="px-4 py-3 text-right">Transfer</th>
                  <th className="px-4 py-3 text-right">Total / Mo</th>
                  <th className="px-5 py-3 text-right">vs On-Demand</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 tabular-nums">
                {options.map((opt) => (
                  <tr
                    key={opt.id}
                    className={cn(
                      "transition-colors hover:bg-slate-50/70",
                      opt.isCheapest && "bg-emerald-50/30"
                    )}
                  >
                    <td className="px-5 py-3.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-semibold text-[#111827]">
                          {opt.name}
                        </span>
                        {opt.isCheapest ? (
                          <Badge variant="success">Cheapest (5 models)</Badge>
                        ) : null}
                        {opt.isRecommended ? (
                          <Badge variant="primary">Recommended</Badge>
                        ) : null}
                        {opt.isReferenceOnly ? (
                          <Badge variant="warning">Reference only (off-campus)</Badge>
                        ) : null}
                      </div>
                      <p className="mt-0.5 text-[11px] text-[#64748B]">
                        {opt.formulaNote}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#475569]">
                      <span className="font-medium text-[#111827]">
                        {opt.instanceLabel}
                      </span>
                      <span className="block text-[11px] text-[#64748B]">
                        {opt.unitRateLabel}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right text-xs text-[#111827]">
                      {formatInr(opt.computeCostInr)}
                    </td>
                    <td className="px-4 py-3.5 text-right text-xs text-[#475569]">
                      {formatInr(opt.storageCostInr)}
                    </td>
                    <td className="px-4 py-3.5 text-right text-xs text-[#475569]">
                      {formatInr(opt.transferCostInr)}
                    </td>
                    <td className="px-4 py-3.5 text-right text-sm font-semibold text-[#111827]">
                      {formatInr(opt.totalMonthlyCostInr)}
                    </td>
                    <td className="px-5 py-3.5 text-right text-xs">
                      {opt.id === "on-demand-iaas" ? (
                        <span className="text-[#64748B]">Baseline</span>
                      ) : opt.savingsVsOnDemandInr >= 0 ? (
                        <span className="font-semibold text-emerald-700">
                          -{opt.pctSavingsVsOnDemand}%
                        </span>
                      ) : (
                        <span className="font-semibold text-red-700">
                          +{Math.abs(opt.pctSavingsVsOnDemand)}%
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Sizing & Assumptions */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>IaaS VM Tier Sizing</CardTitle>
            <CardDescription>
              Smallest cost-optimal tier at {targetUtilPct}% target utilization for{" "}
              {formatIndianNumber(sizing.peakRps)} req/s peak.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {sizing.iaasEvaluations.map((tier) => {
              const isSelected = tier.id === sizing.iaasTier.id;
              return (
                <div
                  key={tier.id}
                  className={cn(
                    "flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-xs",
                    isSelected
                      ? "border-[#2563EB] bg-blue-50/50"
                      : "border-slate-200/80 bg-slate-50/50"
                  )}
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-[#111827]">
                        {tier.name} ({tier.vcpu} vCPU / {tier.ramGb} GB)
                      </span>
                      {isSelected ? (
                        <Badge variant="primary">Selected</Badge>
                      ) : null}
                    </div>
                    <p className="mt-0.5 text-[#64748B]">
                      {formatIndianNumber(tier.effectiveCapacityRps)} eff. req/s ·{" "}
                      {formatIndianNumber(tier.requiredInstances)} instance(s) needed
                    </p>
                  </div>
                  <div className="text-right tabular-nums">
                    <p className="font-semibold text-[#111827]">
                      ₹{formatIndianNumber(tier.hourlyComputeInr)}/hr
                    </p>
                    <p className="text-[11px] text-[#64748B]">
                      {formatInr(tier.monthlyOnDemandComputeInr)}/mo
                    </p>
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Info className="h-4.5 w-4.5 text-[#2563EB]" />
              <CardTitle>Cost Drivers &amp; Assumptions</CardTitle>
            </div>
            <CardDescription>
              How rate-card rules, server counts, storage, and egress shape monthly totals.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <p className="text-xs font-semibold text-[#111827]">
                Key economic drivers
              </p>
              <ul className="space-y-1.5 text-xs leading-relaxed text-[#475569]">
                {driverInsights.map((insight) => (
                  <li key={insight} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#2563EB]" />
                    <span>{insight}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-2 border-t border-slate-100 pt-3">
              <p className="text-xs font-semibold text-[#111827]">
                Billing &amp; sizing assumptions
              </p>
              <ul className="space-y-1.5 text-xs leading-relaxed text-[#64748B]">
                {assumptions.map((item) => (
                  <li key={item}>• {item}</li>
                ))}
              </ul>
            </div>

            <div className="pt-1">
              <Link
                href="/simulator"
                className={buttonVariants({ variant: "navy", size: "sm" })}
              >
                <span>Compare Peak vs Elastic Scaling</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Break-Even, Mixed Base+Burst & PDF */}
      <BonusAnalyticsPanel workload={workload} />
    </div>
  );
}
