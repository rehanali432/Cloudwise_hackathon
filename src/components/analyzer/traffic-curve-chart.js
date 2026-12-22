"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { CLOUDWISE_COLORS } from "@/lib/design-tokens";
import { useCompactViewport } from "@/lib/use-compact-viewport";
import { formatIndianNumber } from "@/lib/utils";
import { formatHourLabel } from "@/lib/workload";

function TrafficTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  const rps = payload[0]?.value ?? 0;

  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs shadow-md">
      <p className="font-semibold text-[#111827]">{label}</p>
      <p className="mt-0.5 tabular-nums text-[#2563EB]">
        Demand:{" "}
        <span className="font-semibold">{formatIndianNumber(rps)} req/s</span>
      </p>
    </div>
  );
}

/**
 * Live 24-hour Recharts preview reacting as users edit hourly req/s values.
 */
export function TrafficCurveChart({ hourlyTraffic }) {
  const isCompact = useCompactViewport();

  const chartData = hourlyTraffic.map((value, hour) => ({
    hour: formatHourLabel(hour),
    rps: Number.isFinite(Number(value)) && Number(value) >= 0 ? Number(value) : 0,
  }));

  return (
    <div className="h-56 w-full" aria-label="24-hour traffic curve preview">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={chartData}
          margin={{ top: 10, right: 8, left: 0, bottom: 0 }}
        >
          <defs>
            <linearGradient id="cwTrafficFill" x1="0" y1="0" x2="0" y2="1">
              <stop
                offset="5%"
                stopColor={CLOUDWISE_COLORS.brand.electricBlueAction}
                stopOpacity={0.25}
              />
              <stop
                offset="95%"
                stopColor={CLOUDWISE_COLORS.brand.electricBlueAction}
                stopOpacity={0.02}
              />
            </linearGradient>
          </defs>
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="#E2E8F0"
            vertical={false}
          />
          <XAxis
            dataKey="hour"
            tick={{ fontSize: 10, fill: "#64748B" }}
            tickLine={false}
            tickMargin={6}
            axisLine={{ stroke: "#E2E8F0" }}
            interval={isCompact ? 5 : 2}
          />
          <YAxis
            tick={{ fontSize: 10, fill: "#64748B" }}
            tickLine={false}
            axisLine={false}
            width={isCompact ? 38 : 46}
            tickFormatter={(v) => formatIndianNumber(v)}
          />
          <Tooltip content={<TrafficTooltip />} />
          <Area
            type="monotone"
            dataKey="rps"
            stroke={CLOUDWISE_COLORS.brand.electricBlueAction}
            strokeWidth={2}
            fill="url(#cwTrafficFill)"
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
