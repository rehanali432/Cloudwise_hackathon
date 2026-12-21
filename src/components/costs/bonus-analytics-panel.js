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
import { formatInr } from "@/lib/cost-engine";
import { downloadWorkloadPdfReport } from "@/lib/pdf-report";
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
      <p className="font-mono font-semibold text-[#111827]">{label}</p>
      <div className="mt-1.5 space-y-1">
        {payload.map((entry) => (
          <p
            key={entry.name}
            className="flex items-center justify-between gap-4 text-[#475569]"
          >
            <span>{entry.name}:</span>
            <span className="font-mono font-semibold text-[#111827]">
              {formatInr(entry.value)}
            </span>
          </p>
        ))}
      </div>
    </div>
  );
}

/**
 * Bonus analytics suite: On-premise 36-month break-even chart,
 * Reserved Base + On-Demand Peak hybrid optimizer, and PDF report export.
 */
export function BonusAnalyticsPanel({ workload }) {
  const breakEven = calculateBreakEvenAnalysis(workload);
  const mixed = calculateMixedInfrastructure(workload);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Badge variant="primary">Bonus Analytics</Badge>
            <h2 className="text-base font-semibold text-[#111827]">
              Break-Even, Mixed Base+Burst &amp; PDF Report
            </h2>
          </div>
          <p className="mt-1 text-xs text-[#64748B]">
            Export a structured PDF summary or inspect 36-month capex break-even and optimal Reserved + On-demand blending.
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
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4.5 w-4.5 text-[#2563EB]" />
                <CardTitle>36-Month On-Premise Break-Even</CardTitle>
              </div>
              <Badge
                variant={
                  breakEven.breakEvenMonthRecommended ? "success" : "outline"
                }
              >
                {breakEven.breakEvenMonthRecommended
                  ? `Break-even: Month ${breakEven.breakEvenMonthRecommended}`
                  : "No break-even in 36m"}
              </Badge>
            </div>
            <CardDescription>
              Cumulative capex (₹240,000 + ₹3,000/mo) vs {breakEven.comparedCloudOption} and On-demand IaaS.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={breakEven.months}
                  margin={{ top: 10, right: 12, left: 4, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#E2E8F0"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 11, fill: "#64748B" }}
                    tickLine={false}
                    axisLine={{ stroke: "#E2E8F0" }}
                    interval={5}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: "#64748B" }}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(v) =>
                      v >= 100000
                        ? `₹${(v / 100000).toFixed(1)}L`
                        : `₹${Math.round(v / 1000)}k`
                    }
                  />
                  <Tooltip content={<BreakEvenTooltip />} />
                  <Legend wrapperStyle={{ fontSize: "11px" }} />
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
                    stroke={CLOUDWISE_COLORS.brand.electricBlue}
                    strokeWidth={2}
                    dot={false}
                    isAnimationActive={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="onDemandCumulativeInr"
                    name="On-Demand IaaS"
                    stroke={CLOUDWISE_COLORS.brand.cyan}
                    strokeWidth={2}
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
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Layers className="h-4.5 w-4.5 text-[#2563EB]" />
                <CardTitle>Mixed Base + Burst Strategy</CardTitle>
              </div>
              <Badge variant="cyan">
                {mixed.optimal.baseReservedInstances} Reserved + Burst
              </Badge>
            </div>
            <CardDescription>
              Blends 40%-discounted Reserved base VMs ({mixed.tier.name}) with hourly On-demand instances for peak surges.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5">
                <p className="text-[11px] font-medium text-[#64748B] uppercase">
                  Optimal Mixed Total
                </p>
                <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-[#111827]">
                  {formatInr(mixed.optimal.totalMonthlyInr)}
                </p>
                <p className="mt-0.5 text-[11px] text-[#64748B]">
                  {mixed.optimal.baseReservedInstances} base · up to{" "}
                  {mixed.optimal.maxBurstInstances} burst
                </p>
              </div>
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3.5">
                <p className="text-[11px] font-medium text-emerald-800 uppercase">
                  Savings vs Peak Fixed
                </p>
                <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-emerald-900">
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
                  Reserved Base Compute ({mixed.optimal.baseReservedInstances} VM)
                </dt>
                <dd className="font-mono font-semibold text-[#111827]">
                  {formatInr(mixed.optimal.reservedComputeInr)}
                </dd>
              </div>
              <div className="flex items-center justify-between py-2">
                <dt className="text-[#64748B]">On-Demand Peak Burst Compute</dt>
                <dd className="font-mono font-semibold text-[#111827]">
                  {formatInr(mixed.optimal.onDemandBurstComputeInr)}
                </dd>
              </div>
              <div className="flex items-center justify-between py-2">
                <dt className="text-[#64748B]">100% Reserved Peak Equivalent</dt>
                <dd className="font-mono text-[#475569]">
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
