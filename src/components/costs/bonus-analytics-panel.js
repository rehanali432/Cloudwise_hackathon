"use client";

import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Download, Layers, TrendingUp } from "lucide-react";
import { CLOUDWISE_COLORS } from "@/lib/design-tokens";
import {
  calculateBreakEvenAnalysis,
  calculateMixedInfrastructure,
} from "@/lib/bonus-models";
import { calculateMonthlyCosts, formatInr } from "@/lib/cost-engine";
import { RATE_CARD_METRICS, SYSTEM_PARAMETERS } from "@/lib/rate-card";
import { downloadWorkloadPdfReport } from "@/lib/pdf-report";
import { useCompactViewport } from "@/lib/use-compact-viewport";
import { formatCompactInr, formatIndianNumber } from "@/lib/utils";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui";

function BreakEvenTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-3 text-xs shadow-md tabular-nums">
      <p className="font-semibold text-[#111827]">{label}</p>
      <div className="mt-1.5 space-y-1">
        {payload.map((entry) => (
          <p
            key={entry.name}
            className="flex items-center justify-between gap-4 text-[#475569]"
          >
            <span>{entry.name}:</span>
            <span className="font-semibold text-[#111827]">
              {formatInr(entry.value)}
            </span>
          </p>
        ))}
      </div>
    </div>
  );
}

/**
 * Bonus analytics suite: On-premise break-even chart,
 * Mixed Reserved Base + On-Demand Peak optimizer, and PDF report export.
 */
export function BonusAnalyticsPanel({ workload }) {
  const isCompact = useCompactViewport();
  const costReport = calculateMonthlyCosts(workload);
  const breakEven = calculateBreakEvenAnalysis(workload);
  const mixed = calculateMixedInfrastructure(workload);
  const isCampusRestricted = costReport.isCampusRestricted;
  const standardCheapest = costReport.cheapestOption;
  const cheaperThanFiveModels =
    mixed.optimal.totalMonthlyInr < standardCheapest.totalMonthlyCostInr;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-[#111827]">
            Break-Even, Mixed Base+Burst &amp; PDF Report
          </h2>
          <p className="mt-1 text-xs text-[#64748B]">
            Export a structured PDF report or evaluate {breakEven.horizonMonths}-month capex break-even and the separate Mixed Reserved + On-demand plan.
          </p>
        </div>
        <Button
          variant="navy"
          size="sm"
          onClick={() => downloadWorkloadPdfReport(workload)}
        >
          <Download className="h-3.5 w-3.5" />
          <span>Download PDF Report</span>
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* On-Premise Break-Even Chart */}
        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4.5 w-4.5 text-[#2563EB]" />
                <CardTitle>{breakEven.horizonMonths}-Month On-Premise Break-Even</CardTitle>
              </div>
              <Badge
                variant={
                  breakEven.breakEvenMonthRecommended ? "success" : "outline"
                }
              >
                {breakEven.breakEvenMonthRecommended
                  ? `Break-even: Month ${breakEven.breakEvenMonthRecommended}`
                  : `No break-even in ${breakEven.horizonMonths}m`}
              </Badge>
            </div>
            <CardDescription>
              {formatIndianNumber(breakEven.onPremServers)} Large server(s) ({formatInr(breakEven.onPremInitialCapexInr)} capex + {formatInr(breakEven.onPremMonthlyUpkeepInr)}/mo upkeep) vs {breakEven.comparedCloudOption}
              {isCampusRestricted ? " (off-campus reference only)" : ""} and On-demand IaaS. Formula: max({formatIndianNumber(SYSTEM_PARAMETERS.minimumInstances)}, ceil(peak / ({formatIndianNumber(RATE_CARD_METRICS.onPremSingleServerNominalRps)} × {RATE_CARD_METRICS.targetUtilizationPct}%))).
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={breakEven.months}
                  margin={{ top: 10, right: 8, left: 0, bottom: 4 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#E2E8F0"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 10, fill: "#64748B" }}
                    tickLine={false}
                    tickMargin={6}
                    axisLine={{ stroke: "#E2E8F0" }}
                    interval={isCompact ? 8 : 5}
                  />
                  <YAxis
                    width={isCompact ? 50 : 58}
                    tick={{ fontSize: 10, fill: "#64748B" }}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={formatCompactInr}
                  />
                  <Tooltip content={<BreakEvenTooltip />} />
                  <Legend wrapperStyle={{ fontSize: "11px", paddingTop: "6px" }} />
                  <Line
                    type="monotone"
                    dataKey="onPremCumulativeInr"
                    name="On-Premise Cumulative"
                    stroke={CLOUDWISE_COLORS.brand.deepNavy}
                    strokeWidth={2.5}
                    dot={false}
                    isAnimationActive={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="recommendedCloudCumulativeInr"
                    name={breakEven.comparedCloudOption}
                    stroke={CLOUDWISE_COLORS.brand.electricBlueAction}
                    strokeWidth={2}
                    dot={false}
                    isAnimationActive={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="onDemandCumulativeInr"
                    name="On-Demand IaaS"
                    stroke="#64748B"
                    strokeWidth={1.75}
                    strokeDasharray="4 4"
                    dot={false}
                    isAnimationActive={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Mixed Reserved Base + On-Demand Peak */}
        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Layers className="h-4.5 w-4.5 text-[#2563EB]" />
                <CardTitle>Mixed Base + Burst Strategy</CardTitle>
              </div>
              <Badge variant={isCampusRestricted ? "warning" : "primary"}>
                {isCampusRestricted
                  ? "Reference only (off-campus)"
                  : `${mixed.optimal.baseReservedInstances} Reserved + Burst`}
              </Badge>
            </div>
            <CardDescription>
              Blends {RATE_CARD_METRICS.reservedDiscountPct}%-discounted Reserved base VMs ({mixed.tier.name}) with hourly On-demand instances. Evaluated separately from the 5 standard models
              {cheaperThanFiveModels
                ? ` and costs ${formatInr(standardCheapest.totalMonthlyCostInr - mixed.optimal.totalMonthlyInr)}/mo less than ${standardCheapest.name}.`
                : "."}
              {isCampusRestricted
                ? " Off-campus reference only because data must remain on campus."
                : ""}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5">
                <p className="text-xs font-medium text-[#64748B]">
                  Optimal mixed total
                </p>
                <p className="mt-1 text-lg font-semibold tabular-nums text-[#111827]">
                  {formatInr(mixed.optimal.totalMonthlyInr)}
                </p>
                <p className="mt-0.5 text-[11px] text-[#64748B]">
                  {formatIndianNumber(mixed.optimal.baseReservedInstances)} base · up to{" "}
                  {formatIndianNumber(mixed.optimal.maxBurstInstances)} burst
                </p>
              </div>
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3.5">
                <p className="text-xs font-medium text-emerald-800">
                  Savings vs peak fixed
                </p>
                <p className="mt-1 text-lg font-semibold tabular-nums text-emerald-900">
                  {formatInr(mixed.savingsVsPeakOnDemandInr)}
                </p>
                <p className="mt-0.5 text-[11px] text-emerald-700">
                  vs {formatInr(mixed.peakFixedOnDemandTotalInr)} fixed peak
                </p>
              </div>
            </div>

            <dl className="divide-y divide-slate-100 text-xs tabular-nums">
              <div className="flex items-center justify-between py-2">
                <dt className="text-[#64748B]">
                  Reserved Base Compute ({formatIndianNumber(mixed.optimal.baseReservedInstances)} VM)
                </dt>
                <dd className="font-semibold text-[#111827]">
                  {formatInr(mixed.optimal.reservedComputeInr)}
                </dd>
              </div>
              <div className="flex items-center justify-between py-2">
                <dt className="text-[#64748B]">On-Demand Peak Burst Compute</dt>
                <dd className="font-semibold text-[#111827]">
                  {formatInr(mixed.optimal.onDemandBurstComputeInr)}
                </dd>
              </div>
              <div className="flex items-center justify-between py-2">
                <dt className="text-[#64748B]">100% Reserved Peak Equivalent</dt>
                <dd className="text-[#475569]">
                  {formatInr(mixed.allReserved.totalMonthlyInr)}
                </dd>
              </div>
            </dl>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
