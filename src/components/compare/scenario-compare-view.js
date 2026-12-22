"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  GitCompareArrows,
  RefreshCw,
  SlidersHorizontal,
} from "lucide-react";
import { CLOUDWISE_COLORS } from "@/lib/design-tokens";
import { formatInr } from "@/lib/cost-engine";
import { SYSTEM_PARAMETERS } from "@/lib/rate-card";
import { compareScenarios } from "@/lib/scenario-compare";
import { useCompactViewport } from "@/lib/use-compact-viewport";
import { formatCompactInr, formatIndianNumber } from "@/lib/utils";
import { PageHeader } from "@/components/layout/page-header";
import {
  Badge,
  Button,
  buttonVariants,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardSkeleton,
  FieldGroup,
  MetricTile,
  Select,
  StateBlock,
} from "@/components/ui";

function CompareTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-3 text-xs shadow-md tabular-nums">
      <p className="font-semibold text-[#111827]">{label}</p>
      <div className="mt-1.5 space-y-1">
        {payload.map((item) => (
          <p
            key={item.name}
            className="flex items-center justify-between gap-4 text-[#475569]"
          >
            <span>{item.name}:</span>
            <span className="font-semibold text-[#111827]">
              {formatInr(item.value)}
            </span>
          </p>
        ))}
      </div>
    </div>
  );
}

const COMPACT_COMPARE_LABELS = {
  "On-demand IaaS": "On-Dmd",
  "Reserved IaaS": "Reserved",
  PaaS: "PaaS",
  SaaS: "SaaS",
  "On-premise": "On-Prem",
};

export function ScenarioCompareView() {
  const isCompact = useCompactViewport();
  const [scenarios, setScenarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [idA, setIdA] = useState("");
  const [idB, setIdB] = useState("");

  const fetchCompareScenarios = useCallback(async () => {
    try {
      const response = await fetch("/api/scenarios", { cache: "no-store" });
      const payload = await response.json();
      if (!response.ok) {
        return {
          list: [],
          errorMsg:
            payload?.error ||
            "Unable to load saved scenarios from the database. Check database status on /about and click Retry.",
        };
      }
      return { list: payload.scenarios || [], errorMsg: "" };
    } catch {
      return {
        list: [],
        errorMsg:
          "Network error while connecting to the scenarios API. Check your internet connection or local server and click Retry.",
      };
    }
  }, []);

  const applyFetchedList = useCallback((result) => {
    setScenarios(result.list);
    setErrorMsg(result.errorMsg);
    if (result.list.length >= 2) {
      setIdA((prev) => prev || result.list[0].id);
      setIdB((prev) => prev || result.list[1].id);
    } else if (result.list.length === 1) {
      setIdA(result.list[0].id);
      setIdB(result.list[0].id);
    }
    setLoading(false);
  }, []);

  async function handleRefresh() {
    setLoading(true);
    setErrorMsg("");
    const result = await fetchCompareScenarios();
    applyFetchedList(result);
  }

  useEffect(() => {
    let active = true;
    fetchCompareScenarios().then((result) => {
      if (active) applyFetchedList(result);
    });
    return () => {
      active = false;
    };
  }, [fetchCompareScenarios, applyFetchedList]);

  const scenarioA = scenarios.find((s) => s.id === idA) || scenarios[0];
  const scenarioB = scenarios.find((s) => s.id === idB) || scenarios[1];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Scenarios"
        title="Scenario Comparison"
        description="Compare any two persisted workload scenarios side by side across models, monthly cost, compute sizing, and elasticity."
        badge={`${scenarios.length} Available`}
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={handleRefresh}
              disabled={loading}
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
              />
              <span>Refresh</span>
            </Button>
            <Link
              href="/analyzer"
              className={buttonVariants({ variant: "primary", size: "sm" })}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>New Scenario</span>
            </Link>
          </>
        }
      />

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2">
          <CardSkeleton lines={5} />
          <CardSkeleton lines={5} />
        </div>
      ) : errorMsg ? (
        <StateBlock
          variant="error"
          title="Cannot Load Scenarios for Comparison"
          description={errorMsg}
          actions={
            <Button variant="outline" size="sm" onClick={handleRefresh}>
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Retry</span>
            </Button>
          }
        />
      ) : scenarios.length < 2 ? (
        <StateBlock
          variant="empty"
          icon={GitCompareArrows}
          title="Save at Least Two Scenarios to Compare"
          description={`You currently have ${scenarios.length} saved scenario(s). Save two distinct workloads in the Analyzer to compare them side by side.`}
          actions={
            <>
              <Link
                href="/analyzer"
                className={buttonVariants({ variant: "primary", size: "sm" })}
              >
                Create Scenario in Analyzer
              </Link>
              <Link
                href="/scenarios"
                className={buttonVariants({ variant: "outline", size: "sm" })}
              >
                View Saved Scenarios
              </Link>
            </>
          }
        />
      ) : (
        (() => {
          const comparison = compareScenarios(scenarioA, scenarioB);
          const chartData = comparison.modelComparisons.map((row) => ({
            model: row.name,
            [scenarioA.workload.name]: row.scenarioACostInr,
            [scenarioB.workload.name]: row.scenarioBCostInr,
          }));

          return (
            <div className="space-y-6">
              {/* Selector Controls */}
              <Card>
                <CardHeader>
                  <CardTitle>Select Scenarios to Compare</CardTitle>
                </CardHeader>
                <CardContent className="grid gap-4 sm:grid-cols-2">
                  <FieldGroup id="compare-a" label="Scenario A (Baseline)">
                    <Select
                      id="compare-a"
                      value={scenarioA.id}
                      onChange={(e) => setIdA(e.target.value)}
                    >
                      {scenarios.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.workload.name} ({formatIndianNumber(s.workload.users)} users)
                        </option>
                      ))}
                    </Select>
                  </FieldGroup>
                  <FieldGroup id="compare-b" label="Scenario B (Comparison)">
                    <Select
                      id="compare-b"
                      value={scenarioB.id}
                      onChange={(e) => setIdB(e.target.value)}
                    >
                      {scenarios.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.workload.name} ({formatIndianNumber(s.workload.users)} users)
                        </option>
                      ))}
                    </Select>
                  </FieldGroup>
                </CardContent>
              </Card>

              {/* High-Level Delta Tiles */}
              <div className="grid gap-4 sm:grid-cols-3">
                <MetricTile
                  tone="navy"
                  label="Cheapest Delta (5 Standard Models, B - A)"
                  value={`${comparison.summary.cheapestDeltaInr >= 0 ? "+" : ""}${formatInr(comparison.summary.cheapestDeltaInr)}`}
                  badge={
                    <Badge variant="primary">
                      Lower: {comparison.summary.lowerCheapestScenario}
                    </Badge>
                  }
                  detail="Compares only the 5 standard models; separate Mixed Base + Burst can cost less."
                />
                <MetricTile
                  label="Recommended Cost Delta"
                  value={`${comparison.summary.recommendedDeltaInr >= 0 ? "+" : ""}${formatInr(comparison.summary.recommendedDeltaInr)}`}
                  badge={
                    <Badge variant="primary">
                      Lower: {comparison.summary.lowerRecommendedScenario}
                    </Badge>
                  }
                />
                <MetricTile
                  label="Model Fit Alignment"
                  value={
                    scenarioA.summary.recommendedServiceModel ===
                    scenarioB.summary.recommendedServiceModel
                      ? "Same Service"
                      : "Different Fit"
                  }
                  detail={`A: ${scenarioA.summary.recommendedServiceModel} / ${scenarioA.summary.recommendedDeploymentModel} · B: ${scenarioB.summary.recommendedServiceModel} / ${scenarioB.summary.recommendedDeploymentModel}`}
                />
              </div>

              {/* Cost Chart */}
              <Card>
                <CardHeader>
                  <CardTitle>Monthly Cost Comparison Across 5 Standard Models</CardTitle>
                  <CardDescription>
                    Grouped comparison of total {SYSTEM_PARAMETERS.hoursPerMonth}-hour monthly spend for Scenario A vs Scenario B (public-cloud figures are reference only for scenarios with on-campus residency).
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-72 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={chartData}
                        margin={{ top: 12, right: 8, left: 0, bottom: 8 }}
                      >
                        <CartesianGrid
                          strokeDasharray="3 3"
                          stroke="#E2E8F0"
                          vertical={false}
                        />
                        <XAxis
                          dataKey="model"
                          interval={0}
                          tick={{ fontSize: isCompact ? 10 : 11, fill: "#475569" }}
                          tickLine={false}
                          tickMargin={6}
                          axisLine={{ stroke: "#E2E8F0" }}
                          tickFormatter={(name) =>
                            isCompact
                              ? COMPACT_COMPARE_LABELS[name] || name
                              : name
                          }
                        />
                        <YAxis
                          width={isCompact ? 50 : 58}
                          tick={{ fontSize: 10, fill: "#64748B" }}
                          tickLine={false}
                          axisLine={false}
                          tickFormatter={formatCompactInr}
                        />
                        <Tooltip content={<CompareTooltip />} />
                        <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "6px" }} />
                        <Bar
                          dataKey={scenarioA.workload.name}
                          fill={CLOUDWISE_COLORS.brand.electricBlueAction}
                          radius={[4, 4, 0, 0]}
                          isAnimationActive={false}
                        />
                        <Bar
                          dataKey={scenarioB.workload.name}
                          fill={CLOUDWISE_COLORS.brand.deepNavy}
                          radius={[4, 4, 0, 0]}
                          isAnimationActive={false}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              {/* Side-by-side Metrics Matrix (Mobile stacked + Desktop table) */}
              <Card className="overflow-hidden">
                <CardHeader>
                  <CardTitle>Side-by-Side Attribute Matrix</CardTitle>
                </CardHeader>
                <CardContent className="px-0 pb-0">
                  <div className="divide-y divide-slate-100 border-t border-slate-200 md:hidden">
                    {comparison.workloadDiffs.map((row) => (
                      <div key={row.label} className="space-y-1.5 px-4 py-3 text-xs tabular-nums">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-[#111827]">{row.label}</span>
                          <span className="font-semibold text-[#2563EB]">{row.delta}</span>
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-[#475569]">
                          <p className="truncate">A: {row.a}</p>
                          <p className="truncate text-right">B: {row.b}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="hidden overflow-x-auto md:block">
                    <table className="w-full text-left text-sm">
                      <thead>
                        <tr className="border-y border-slate-200 bg-slate-50 text-xs font-semibold text-[#64748B]">
                          <th className="px-5 py-3">Dimension</th>
                          <th className="px-4 py-3">{scenarioA.workload.name}</th>
                          <th className="px-4 py-3">{scenarioB.workload.name}</th>
                          <th className="px-5 py-3 text-right">Delta (B - A)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-xs sm:text-sm tabular-nums">
                        {comparison.workloadDiffs.map((row) => (
                          <tr key={row.label} className="hover:bg-slate-50/60">
                            <td className="px-5 py-3 font-medium text-[#111827]">
                              {row.label}
                            </td>
                            <td className="px-4 py-3 text-xs text-[#475569]">
                              {row.a}
                            </td>
                            <td className="px-4 py-3 text-xs text-[#475569]">
                              {row.b}
                            </td>
                            <td className="px-5 py-3 text-right text-xs font-semibold text-[#2563EB]">
                              {row.delta}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </div>
          );
        })()
      )}
    </div>
  );
}
