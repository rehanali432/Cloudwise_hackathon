"use client";

import Link from "next/link";
import { useState } from "react";
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  IndianRupee,
  Info,
  ShieldAlert,
  SlidersHorizontal,
  TrendingDown,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { formatInr } from "@/lib/cost-engine";
import {
  resolveSimulatorProfile,
  simulateElasticity,
  SIMULATOR_PROFILES,
} from "@/lib/elasticity-simulator";
import { summarizeTraffic, validateWorkload } from "@/lib/workload";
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

  if (!validation.valid) {
    return (
      <div className="space-y-6">
        <PageHeader
          eyebrow="Advisory & Modeling"
          title="24-Hour Elasticity Simulator"
          description="Simulate hourly instance provisioning, 1-hour scale-up delays, SLA breach windows, and scaling savings."
        />
        <StateBlock
          variant="error"
          icon={ShieldAlert}
          title="Valid Workload Required"
          description="Resolve invalid inputs in the Workload Analyzer before running the 24-hour elasticity simulation."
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

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Advisory & Modeling"
        title="24-Hour Elasticity Simulator"
        description={`Hourly auto-scaling model for "${workload.name}" using ${profile.label} (${effectiveCapacityPerInstance} eff. req/s per instance · 1h scale-up delay).`}
        badge="1h Scale-Up Delay"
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
            Adjust instance profile or hour-0 initialization to inspect scaling lag and SLA impact.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:items-end">
          <FieldGroup
            id="sim-profile"
            label="Compute Unit Profile"
            hint={`Auto-selected optimal tier for ${traffic.peakRps} req/s peak: ${autoProfile.label}.`}
          >
            <Select
              id="sim-profile"
              value={selectedProfileId}
              onChange={(e) => setSelectedProfileId(e.target.value)}
            >
              <option value="auto">Auto Optimal ({autoProfile.label})</option>
              {SIMULATOR_PROFILES.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label} ({p.capacityRps} req/s · ₹{p.hourlyPriceInr}/hr)
                </option>
              ))}
            </Select>
          </FieldGroup>

          <FieldGroup
            id="sim-start"
            label="Hour 00:00 Initial State"
            hint="Cold start begins at minimum 1 instance; warm start pre-provisions hour 00:00 demand."
          >
            <Select
              id="sim-start"
              value={warmStart ? "warm" : "cold"}
              onChange={(e) => setWarmStart(e.target.value === "warm")}
            >
              <option value="cold">Cold Baseline (1 instance at 00:00)</option>
              <option value="warm">Pre-Warmed (Match 00:00 demand)</option>
            </Select>
          </FieldGroup>

          <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 px-4 py-2.5 text-xs text-[#475569]">
            <p className="font-semibold text-[#111827]">
              Fixed Peak Baseline: {metrics.fixedInstances} instance(s)
            </p>
            <p className="mt-0.5 tabular-nums">
              {metrics.totalFixedInstanceHours} inst-hrs/day vs{" "}
              {metrics.totalElasticInstanceHours} elastic inst-hrs/day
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
          badge={<Badge variant="cyanDark">{metrics.savingsPct}% saved</Badge>}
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
          value={`${metrics.slaBreachHours} / 24h`}
          icon={metrics.slaBreachHours > 0 ? AlertTriangle : CheckCircle2}
          badge={
            <Badge variant={metrics.slaBreachHours > 0 ? "error" : "success"}>
              {metrics.slaBreachHours > 0 ? "Warm-up Lag" : "Zero Breaches"}
            </Badge>
          }
          detail="Red dots on the chart mark hours where 1h delay caused shortfall."
        />
        <MetricTile
          label="30-Day Elastic Compute"
          value={formatInr(metrics.monthlyElasticCostInr)}
          icon={IndianRupee}
          badge={<Badge variant="primary">{profile.label}</Badge>}
          detail={`Compared to ${formatInr(metrics.monthlyFixedCostInr)}/mo fixed peak provisioning.`}
        />
      </div>

      {metrics.slaBreachHours > 0 ? (
        <Alert variant="warning" title="1-Hour Scale-Up Delay Impact Detected">
          During {metrics.slaBreachHours} hour(s), sudden request surges exceeded
          the available 70%-utilization capacity while new instances requested at
          hour t waited until hour t+1 to come online.
        </Alert>
      ) : null}

      {/* Dual Interactive Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Required vs Available vs Fixed Instances</CardTitle>
            <CardDescription>
              Red markers indicate SLA breach hours caused by the 1-hour provisioning delay.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <InstanceProvisioningChart hourly={hourly} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>24h Demand vs Available Effective Capacity</CardTitle>
            <CardDescription>
              Comparison of incoming req/s against 70%-utilization available capacity.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <TrafficCapacityChart hourly={hourly} />
          </CardContent>
        </Card>
      </div>

      {/* Hourly Simulation Table */}
      <Card className="overflow-hidden">
        <CardHeader>
          <CardTitle>Hourly Scaling Trace (00:00 – 23:00)</CardTitle>
          <CardDescription>
            Inspect per-hour demand, required vs available instances, delayed arrivals, utilization %, and SLA status.
          </CardDescription>
        </CardHeader>
        <CardContent className="px-0 pb-0">
          <div className="overflow-x-auto">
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
                    <td className="px-4 py-2 font-mono font-semibold text-[#111827]">
                      {row.hourLabel}
                    </td>
                    <td className="px-3 py-2 text-right font-mono text-[#111827]">
                      {row.rps} req/s
                    </td>
                    <td className="px-3 py-2 text-right font-mono font-semibold text-[#2563EB]">
                      {row.requiredInstances}
                    </td>
                    <td className="px-3 py-2 text-right font-mono font-semibold text-[#111827]">
                      {row.availableInstances}
                    </td>
                    <td className="px-3 py-2 text-right font-mono text-[#64748B]">
                      {row.fixedInstances}
                    </td>
                    <td className="px-3 py-2 text-right font-mono text-amber-700">
                      {row.scaleUpRequested > 0 ? `+${row.scaleUpRequested}` : "—"}
                    </td>
                    <td className="px-3 py-2 text-right font-mono text-emerald-700">
                      {row.delayedInstancesArrived > 0
                        ? `+${row.delayedInstancesArrived}`
                        : "—"}
                    </td>
                    <td className="px-3 py-2 text-right font-mono text-[#475569]">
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
