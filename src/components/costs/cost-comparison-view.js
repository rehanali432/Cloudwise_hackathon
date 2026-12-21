"use client";

import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Compass,
  IndianRupee,
  Info,
  ShieldAlert,
  SlidersHorizontal,
  TrendingDown,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { calculateMonthlyCosts, formatInr } from "@/lib/cost-engine";
import { validateWorkload } from "@/lib/workload";
import { useWorkload } from "@/components/providers/workload-provider";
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
          description="Compare 720-hour monthly cloud and on-premise costs under the official ABES rate card."
        />
        <StateBlock
          variant="error"
          icon={ShieldAlert}
          title="Valid Workload Required"
          description="Correct invalid workload inputs in the Analyzer before generating cost comparisons."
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
    cheapestOption,
    recommendedOption,
    driverInsights,
    assumptions,
  } = report;

  const onPremOption = options.find((o) => o.id === "on-premise");
  const recommendedDiffVsCheapest =
    recommendedOption.totalMonthlyCostInr - cheapestOption.totalMonthlyCostInr;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Advisory & Modeling"
        title="Monthly Cost Comparison"
        description={`30-day (720-hour) cost estimate for "${workload.name}" (${workload.users} users · ${sizing.peakRps} req/s peak · ${ancillary.storageGb} GB storage · ${ancillary.dataTransferOutGb} GB out).`}
        badge="720 hrs / mo"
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

      {!analyzedWorkload ? (
        <Alert variant="info" title="Live Draft Estimate">
          Calculating costs from your active Workload Analyzer draft.
        </Alert>
      ) : null}

      {/* Key Summary Tiles */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricTile
          tone="navy"
          label="Cheapest Option"
          value={formatInr(cheapestOption.totalMonthlyCostInr)}
          icon={TrendingDown}
          badge={<Badge variant="cyanDark">{cheapestOption.name}</Badge>}
          detail={`${cheapestOption.pctSavingsVsMostExpensive}% lower than the highest-cost option.`}
        />
        <MetricTile
          label="Recommended Fit"
          value={formatInr(recommendedOption.totalMonthlyCostInr)}
          icon={Compass}
          badge={<Badge variant="primary">{recommendedOption.name}</Badge>}
          detail={
            recommendedDiffVsCheapest <= 0.01
              ? "Recommended architectural option is also the lowest-cost option."
              : `+${formatInr(recommendedDiffVsCheapest)}/mo vs cheapest due to architectural requirements.`
          }
        />
        <MetricTile
          label="Optimal IaaS Sizing"
          value={`${sizing.iaasTier.requiredInstances} × ${sizing.iaasTier.name}`}
          icon={IndianRupee}
          badge={<Badge variant="outline">70% util</Badge>}
          detail={`${sizing.iaasTier.effectiveCapacityRps} eff. req/s per VM · ₹${sizing.iaasTier.hourlyComputeInr}/hr on-demand.`}
        />
        <MetricTile
          label="Storage & Egress"
          value={formatInr(ancillary.storageCostInr + ancillary.transferCostInr)}
          icon={CheckCircle2}
          badge={<Badge variant="default">Cloud Add-ons</Badge>}
          detail={`Storage ${formatInr(ancillary.storageCostInr)} + Transfer ${formatInr(ancillary.transferCostInr)}.`}
        />
      </div>

      {onPremOption?.exceedsSingleVmCapacity ? (
        <Alert variant="warning" title="On-Premise Single-VM Capacity Note">
          Your peak demand ({sizing.peakRps} req/s) exceeds a single On-premise
          Large VM&apos;s {onPremOption.effectiveCapacityRps} req/s effective
          capacity (70% of 400 req/s). Additional on-premise servers would be
          needed in production.
        </Alert>
      ) : null}

      {/* Stacked Cost Visualization */}
      <Card>
        <CardHeader>
          <CardTitle>Total Monthly Cost Breakdown (Compute + Storage + Transfer)</CardTitle>
          <CardDescription>
            Visual comparison across all 5 CloudWise models over 720 monthly hours.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <CostComparisonChart options={options} />
        </CardContent>
      </Card>

      {/* Detailed Comparison Table */}
      <Card className="overflow-hidden">
        <CardHeader>
          <CardTitle>Side-by-Side Rate-Card Breakdown</CardTitle>
          <CardDescription>
            Itemized compute, storage, data transfer, and savings relative to On-demand IaaS.
          </CardDescription>
        </CardHeader>
        <CardContent className="px-0 pb-0">
          <div className="overflow-x-auto">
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
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-[#111827]">
                          {opt.name}
                        </span>
                        {opt.isCheapest ? (
                          <Badge variant="success">Cheapest</Badge>
                        ) : null}
                        {opt.isRecommended ? (
                          <Badge variant="primary">Recommended</Badge>
                        ) : null}
                        {opt.exceedsSingleVmCapacity ? (
                          <Badge variant="warning">
                            <AlertTriangle className="h-3 w-3" />
                            Over 1 VM cap
                          </Badge>
                        ) : null}
                      </div>
                      <p className="mt-0.5 font-mono text-[11px] text-[#64748B]">
                        {opt.formulaNote}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#475569]">
                      <span className="font-medium text-[#111827]">
                        {opt.instanceLabel}
                      </span>
                      <span className="block font-mono text-[11px] text-[#64748B]">
                        {opt.unitRateLabel}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-xs text-[#111827]">
                      {formatInr(opt.computeCostInr)}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-xs text-[#475569]">
                      {formatInr(opt.storageCostInr)}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-xs text-[#475569]">
                      {formatInr(opt.transferCostInr)}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-sm font-semibold text-[#111827]">
                      {formatInr(opt.totalMonthlyCostInr)}
                    </td>
                    <td className="px-5 py-3.5 text-right font-mono text-xs">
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

      {/* IaaS Sizing Justification + Cost Drivers + Assumptions */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>IaaS VM Tier Sizing Comparison</CardTitle>
            <CardDescription>
              Evaluating Small, Medium, and Large instances at 70% target utilization for {sizing.peakRps} req/s peak.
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
                      Effective capacity {tier.effectiveCapacityRps} req/s ·{" "}
                      {tier.requiredInstances} instance(s) needed
                    </p>
                  </div>
                  <div className="text-right font-mono tabular-nums">
                    <p className="font-semibold text-[#111827]">
                      ₹{tier.hourlyComputeInr}/hr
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
              Why total costs diverge across models and how storage/transfer apply.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <p className="text-xs font-semibold tracking-wider text-[#64748B] uppercase">
                Key Economic Drivers
              </p>
              <ul className="space-y-1.5 text-xs leading-relaxed text-[#475569]">
                {driverInsights.map((insight) => (
                  <li key={insight} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#4F8CFF]" />
                    <span>{insight}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-2 border-t border-slate-100 pt-3">
              <p className="text-xs font-semibold tracking-wider text-[#64748B] uppercase">
                Billing &amp; Sizing Assumptions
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

      {/* Phase 11 Bonus Analytics */}
      <BonusAnalyticsPanel workload={workload} />
    </div>
  );
}
