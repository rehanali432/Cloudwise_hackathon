"use client";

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
import { cn, formatIndianNumber } from "@/lib/utils";
import { useCompactViewport } from "@/lib/use-compact-viewport";
import { CLOUDWISE_COLORS } from "@/lib/design-tokens";
import { formatInr } from "@/lib/cost-engine";

function CostTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  const total = payload.reduce((acc, item) => acc + Number(item.value || 0), 0);

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-3 text-xs shadow-md">
      <p className="font-semibold text-[#111827]">{label}</p>
      <div className="mt-2 space-y-1">
        {payload.map((entry) => (
          <div
            key={entry.name}
            className="flex items-center justify-between gap-4 tabular-nums"
          >
            <span className="flex items-center gap-1.5 text-[#64748B]">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: entry.color }}
              />
              {entry.name}
            </span>
            <span className="font-semibold text-[#111827]">
              {formatInr(entry.value)}
            </span>
          </div>
        ))}
      </div>
      <div className="mt-2 flex items-center justify-between gap-4 border-t border-slate-100 pt-1.5 font-semibold text-[#111827] tabular-nums">
        <span>Total</span>
        <span>{formatInr(total)}</span>
      </div>
    </div>
  );
}

const COMPACT_MODEL_LABELS = {
  "On-demand IaaS": "On-Dmd",
  "Reserved IaaS": "Reserved",
  PaaS: "PaaS",
  SaaS: "SaaS",
  "On-premise": "On-Prem",
};

/**
 * Stacked bar chart visualizing compute, storage, and transfer costs across models.
 */
export function CostComparisonChart({ options }) {
  const isCompact = useCompactViewport();

  const data = options.map((opt) => ({
    name: opt.name,
    Compute: opt.computeCostInr,
    Storage: opt.storageCostInr,
    Transfer: opt.transferCostInr,
  }));

  return (
    <div className="h-72 w-full" aria-label="Monthly cost comparison chart">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 12, right: 8, left: 0, bottom: 8 }}>
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="#E2E8F0"
            vertical={false}
          />
          <XAxis
            dataKey="name"
            interval={0}
            tick={{ fontSize: isCompact ? 10 : 11, fill: "#475569" }}
            tickLine={false}
            tickMargin={6}
            axisLine={{ stroke: "#E2E8F0" }}
            tickFormatter={(name) =>
              isCompact ? COMPACT_MODEL_LABELS[name] || name : name
            }
          />
          <YAxis
            width={isCompact ? 50 : 58}
            tick={{ fontSize: 10, fill: "#64748B" }}
            tickLine={false}
            axisLine={false}
            tickFormatter={(val) => `₹${formatIndianNumber(Math.round(val))}`}
          />
          <Tooltip content={<CostTooltip />} />
          <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }} />
          <Bar
            dataKey="Compute"
            stackId="cost"
            fill={CLOUDWISE_COLORS.brand.electricBlueAction}
            radius={[0, 0, 0, 0]}
            isAnimationActive={false}
          />
          <Bar
            dataKey="Storage"
            stackId="cost"
            fill="#93C5FD"
            radius={[0, 0, 0, 0]}
            isAnimationActive={false}
          />
          <Bar
            dataKey="Transfer"
            stackId="cost"
            fill={CLOUDWISE_COLORS.brand.deepNavy}
            radius={[4, 4, 0, 0]}
            isAnimationActive={false}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
