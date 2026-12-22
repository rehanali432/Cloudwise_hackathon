"use client";

import Link from "next/link";
import { useState } from "react";
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  IndianRupee,
  Info,
  ShieldAlert,
  SlidersHorizontal,
  TrendingDown,
} from "lucide-react";
import { cn, formatIndianNumber } from "@/lib/utils";
import { formatInr } from "@/lib/cost-engine";
import {
  resolveSimulatorProfile,
  simulateElasticity,
  SIMULATOR_PROFILES,
  SLA_BREACH_EXPLANATION,
} from "@/lib/elasticity-simulator";
import { RATE_CARD_METRICS, SYSTEM_PARAMETERS } from "@/lib/rate-card";
import { summarizeTraffic, validateWorkload } from "@/lib/workload";
import { useWorkload } from "@/components/providers/workload-provider";
import { PageHeader } from "@/components/layout/page-header";
import {
  Alert,
  Badge,
  Button,
  buttonVariants,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  FieldGroup,
  MetricTile,
  Select,
  StateBlock,
} from "@/components/ui";
import {
  InstanceProvisioningChart,
  TrafficCapacityChart,
} from "./elasticity-charts";

export function ElasticitySimulatorView() {
  const { analyzedWorkload, draftWorkload } = useWorkload();
  const candidate = analyzedWorkload || draftWorkload;
  const validation = validateWorkload(candidate);

  const [selectedProfileId, setSelectedProfileId] = useState("auto");
  const [warmStart, setWarmStart] = useState(false);
  const [showHourlyTable, setShowHourlyTable] = useState(false);

  if (!validation.valid) {
    return (
      <div className="space-y-6">
        <PageHeader
          eyebrow="Advisory & Modeling"
          title="24-Hour Elasticity Simulator"
          description={`Simulate hourly provisioning, ${SYSTEM_PARAMETERS.scaleUpDelayHours}-hour scale-up delays, SLA Breach windows, and scaling savings.`}
        />
        <StateBlock
          variant="error"
          icon={ShieldAlert}
          title="Valid workload inputs required"
          description="Some workload fields or hourly traffic values are missing or negative. Return to the Workload Analyzer, correct any highlighted inputs, and reopen the simulator."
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

  const workload = validation.normalized;
  const traffic = summarizeTraffic(workload.hourlyTraffic);
  const autoProfile = resolveSimulatorProfile(null, traffic.peakRps);
  const effectiveProfileId =
    selectedProfileId === "auto" ? autoProfile.id : selectedProfileId;

  const sim = simulateElasticity(workload, {
    profileId: effectiveProfileId,
    warmStart,
  });

  const { metrics, hourly, profile, effectiveCapacityPerInstance, assumptions } =
    sim;
  const breachRows = hourly.filter((row) => row.slaBreach);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Advisory & Modeling"
        title="24-Hour Elasticity Simulator"
        description={`Hourly auto-scaling model for "${workload.name}" using ${profile.label} (${formatIndianNumber(effectiveCapacityPerInstance)} eff. req/s per instance · ${SYSTEM_PARAMETERS.scaleUpDelayHours}h scale-up delay).`}
        actions={
          <>
            <Link
              href="/analyzer"
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Edit Traffic Curve</span>
            </Link>
            <Link
              href="/costs"
              className={buttonVariants({ variant: "primary", size: "sm" })}
            >
              <IndianRupee className="h-3.5 w-3.5" />
              <span>Monthly Costs</span>
            </Link>
          </>
        }
      />

      {/* Interactive Controls */}
      <Card>
        <CardHeader>
          <CardTitle>Simulation Parameters</CardTitle>
          <CardDescription>
            Adjust instance profile or hour-00:00 initialization to inspect scaling lag and SLA impact.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:items-end">
          <FieldGroup
            id="sim-profile"
            label="Compute Unit Profile"
            hint={`Auto-selected optimal tier for ${formatIndianNumber(traffic.peakRps)} req/s peak: ${autoProfile.label}.`}
          >
            <Select
              id="sim-profile"
              value={selectedProfileId}
              onChange={(e) => setSelectedProfileId(e.target.value)}
            >
              <option value="auto">Auto Optimal ({autoProfile.label})</option>
              {SIMULATOR_PROFILES.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label} ({formatIndianNumber(p.capacityRps)} req/s · ₹
                  {formatIndianNumber(p.hourlyPriceInr)}/hr)
                </option>
              ))}
            </Select>
          </FieldGroup>

          <FieldGroup
            id="sim-start"
            label="Hour 00:00 Initial State"
            hint={`Cold start begins at minimum ${SYSTEM_PARAMETERS.minimumInstances} instance; warm start pre-provisions hour 00:00 demand.`}
          >
            <Select
              id="sim-start"
              value={warmStart ? "warm" : "cold"}
              onChange={(e) => setWarmStart(e.target.value === "warm")}
            >
              <option value="cold">
                Cold Baseline ({SYSTEM_PARAMETERS.minimumInstances} instance at 00:00)
              </option>
              <option value="warm">Pre-Warmed (Match 00:00 demand)</option>
            </Select>
          </FieldGroup>

          <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 px-4 py-2.5 text-xs text-[#475569]">
            <p className="font-semibold text-[#111827]">
              Fixed Peak Baseline: {formatIndianNumber(metrics.fixedInstances)}{" "}
              instance(s)
            </p>
            <p className="mt-0.5 tabular-nums">
              {formatIndianNumber(metrics.totalFixedInstanceHours)} inst-hrs/day
              vs {formatIndianNumber(metrics.totalElasticInstanceHours)} elastic
              inst-hrs/day
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Primary KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricTile
          tone="navy"
          label="Monthly Savings (Elastic)"
          value={formatInr(metrics.monthlySavingsInr)}
          icon={TrendingDown}
          badge={<Badge variant="primary">{metrics.savingsPct}% saved</Badge>}
          detail={`Daily: ${formatInr(metrics.dailyElasticCostInr)} elastic vs ${formatInr(metrics.dailyFixedCostInr)} fixed.`}
        />
        <MetricTile
          label="Fixed Over-Provision Waste"
          value={`${metrics.fixedOverProvisionWastePct}%`}
          icon={Activity}
          badge={<Badge variant="warning">Fixed Peak</Badge>}
          detail={`Elastic scaling lowers excess waste to ${metrics.elasticOverProvisionWastePct}%.`}
        />
        <MetricTile
          label="SLA Breach Hours"
          value={`${metrics.slaBreachHours} / ${SYSTEM_PARAMETERS.hoursPerDay}h`}
          icon={metrics.slaBreachHours > 0 ? AlertTriangle : CheckCircle2}
          badge={
            <Badge variant={metrics.slaBreachHours > 0 ? "error" : "success"}>
              {metrics.slaBreachHours > 0 ? "Warm-up Lag" : "Zero Breaches"}
            </Badge>
          }
          detail={SLA_BREACH_EXPLANATION}
        />
        <MetricTile
          label={`${SYSTEM_PARAMETERS.daysPerMonth}-Day Elastic Compute`}
          value={formatInr(metrics.monthlyElasticCostInr)}
          icon={IndianRupee}
          detail={`Compared to ${formatInr(metrics.monthlyFixedCostInr)}/mo fixed peak provisioning.`}
        />
      </div>

      {/* Dual Interactive Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Required vs Available vs Fixed Instances</CardTitle>
            <CardDescription>
              Red markers indicate SLA Breach hours ({SLA_BREACH_EXPLANATION.toLowerCase()}) caused by the {SYSTEM_PARAMETERS.scaleUpDelayHours}-hour provisioning delay.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <InstanceProvisioningChart hourly={hourly} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>
              {SYSTEM_PARAMETERS.hoursPerDay}h Demand vs Available Effective Capacity
            </CardTitle>
            <CardDescription>
              Incoming req/s compared against {RATE_CARD_METRICS.targetUtilizationPct}%-utilization available capacity.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <TrafficCapacityChart hourly={hourly} />
          </CardContent>
        </Card>
      </div>

      {/* All SLA Breach Hours Shown Clearly Above Collapsed Table */}
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle>
                SLA Breach Hours ({breachRows.length} of {SYSTEM_PARAMETERS.hoursPerDay}h)
              </CardTitle>
              <CardDescription className="mt-1">
                SLA Breach: {SLA_BREACH_EXPLANATION}
              </CardDescription>
            </div>
            <Badge variant={breachRows.length > 0 ? "error" : "success"}>
              {breachRows.length > 0
                ? `${breachRows.length} Breach Hour(s)`
                : "No Breaches"}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          {breachRows.length === 0 ? (
            <Alert variant="success" title="Full 24-hour capacity compliance">
              Available instances meet or exceed required capacity at{" "}
              {RATE_CARD_METRICS.targetUtilizationPct}% target utilization
              during every hour.
            </Alert>
          ) : (
            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {breachRows.map((row) => (
                <div
                  key={row.hour}
                  className="flex items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50/50 px-3.5 py-2.5 text-xs tabular-nums"
                >
                  <div>
                    <p className="font-semibold text-red-950">{row.hourLabel}</p>
                    <p className="text-red-800">
                      Demand {formatIndianNumber(row.rps)} req/s
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-red-900">
                      {row.availableInstances} avail / {row.requiredInstances} req
                    </p>
                    <p className="text-[11px] text-red-700">
                      Queued +{row.scaleUpRequested} for{" "}
                      {String((row.hour + 1) % 24).padStart(2, "0")}:00
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Hourly Simulation Table — Collapsed by Default */}
      <Card className="overflow-hidden">
        <CardHeader>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>
                Hourly Scaling Trace (00:00 – 23:00)
              </CardTitle>
              <CardDescription>
                Per-hour demand, required vs available instances, delayed arrivals, utilization %, and SLA Breach status.
              </CardDescription>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              aria-expanded={showHourlyTable}
              onClick={() => setShowHourlyTable((prev) => !prev)}
            >
              {showHourlyTable ? (
                <ChevronUp className="h-3.5 w-3.5" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" />
              )}
              <span>
                {showHourlyTable ? "Hide Hourly Table" : "Show Hourly Table (24h)"}
              </span>
            </Button>
          </div>
        </CardHeader>

        {showHourlyTable ? (
          <CardContent className="px-0 pb-0">
            {/* Compact 390px mobile list */}
            <div className="divide-y divide-slate-100 border-t border-slate-200 md:hidden">
              {hourly.map((row) => (
                <div
                  key={row.hour}
                  className={cn(
                    "flex items-center justify-between gap-3 px-4 py-3 text-xs tabular-nums",
                    row.slaBreach && "bg-red-50/40"
                  )}
                >
                  <div>
                    <p className="font-semibold text-[#111827]">
                      {row.hourLabel} · {formatIndianNumber(row.rps)} req/s
                    </p>
                    <p className="mt-0.5 text-[#64748B]">
                      Req {row.requiredInstances} · Avail {row.availableInstances} · Fixed {row.fixedInstances} · Util {row.utilizationPct}%
                    </p>
                  </div>
                  <Badge variant={row.slaBreach ? "error" : "success"}>
                    {row.slaBreach ? "SLA Breach" : "OK"}
                  </Badge>
                </div>
              ))}
            </div>

            {/* Desktop table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-y border-slate-200 bg-slate-50 font-semibold text-[#64748B]">
                    <th className="px-4 py-2.5">Hour</th>
                    <th className="px-3 py-2.5 text-right">Demand</th>
                    <th className="px-3 py-2.5 text-right">Required</th>
                    <th className="px-3 py-2.5 text-right">Available</th>
                    <th className="px-3 py-2.5 text-right">Fixed</th>
                    <th className="px-3 py-2.5 text-right">Scale-Up Req</th>
                    <th className="px-3 py-2.5 text-right">Delayed Arrived</th>
                    <th className="px-3 py-2.5 text-right">Utilization</th>
                    <th className="px-4 py-2.5 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 tabular-nums">
                  {hourly.map((row) => (
                    <tr
                      key={row.hour}
                      className={cn(
                        "hover:bg-slate-50/70",
                        row.slaBreach && "bg-red-50/40"
                      )}
                    >
                      <td className="px-4 py-2 font-semibold text-[#111827]">
                        {row.hourLabel}
                      </td>
                      <td className="px-3 py-2 text-right text-[#111827]">
                        {formatIndianNumber(row.rps)} req/s
                      </td>
                      <td className="px-3 py-2 text-right font-semibold text-[#2563EB]">
                        {row.requiredInstances}
                      </td>
                      <td className="px-3 py-2 text-right font-semibold text-[#111827]">
                        {row.availableInstances}
                      </td>
                      <td className="px-3 py-2 text-right text-[#64748B]">
                        {row.fixedInstances}
                      </td>
                      <td className="px-3 py-2 text-right text-amber-700">
                        {row.scaleUpRequested > 0
                          ? `+${row.scaleUpRequested}`
                          : "—"}
                      </td>
                      <td className="px-3 py-2 text-right text-emerald-700">
                        {row.delayedInstancesArrived > 0
                          ? `+${row.delayedInstancesArrived}`
                          : "—"}
                      </td>
                      <td className="px-3 py-2 text-right text-[#475569]">
                        {row.utilizationPct}%
                      </td>
                      <td className="px-4 py-2 text-right">
                        {row.slaBreach ? (
                          <Badge variant="error">SLA Breach</Badge>
                        ) : (
                          <Badge variant="success">OK</Badge>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        ) : null}
      </Card>

      {/* Simulator Assumptions */}
      <Card tone="muted">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Info className="h-4.5 w-4.5 text-[#2563EB]" />
            <CardTitle>Scaling &amp; Scale-Down Assumptions</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <ul className="space-y-1.5 text-xs leading-relaxed text-[#475569]">
            {assumptions.map((item) => (
              <li key={item}>• {item}</li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
