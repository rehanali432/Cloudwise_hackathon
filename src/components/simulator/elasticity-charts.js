"use client";

import {
  Area,
  Bar,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { CLOUDWISE_COLORS } from "@/lib/design-tokens";
import { RATE_CARD_METRICS } from "@/lib/rate-card";
import { useCompactViewport } from "@/lib/use-compact-viewport";
import { formatIndianNumber } from "@/lib/utils";

function InstanceTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  const row = payload[0]?.payload;

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-3 text-xs shadow-md">
      <div className="flex items-center justify-between gap-4">
        <span className="font-semibold text-[#111827]">{label}</span>
        {row?.slaBreach ? (
          <span className="rounded bg-red-50 px-1.5 py-0.5 text-[10px] font-semibold text-red-700">
            SLA Breach
          </span>
        ) : (
          <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700">
            Healthy
          </span>
        )}
      </div>
      <div className="mt-2 space-y-1 tabular-nums">
        <p className="flex justify-between gap-4 text-[#64748B]">
          <span>Fixed Peak:</span>
          <span className="font-semibold text-[#111827]">
            {formatIndianNumber(row?.fixedInstances)} inst
          </span>
        </p>
        <p className="flex justify-between gap-4 text-[#2563EB]">
          <span>Required:</span>
          <span className="font-semibold">
            {formatIndianNumber(row?.requiredInstances)} inst
          </span>
        </p>
        <p className="flex justify-between gap-4 text-[#1E40AF]">
          <span>Available:</span>
          <span className="font-semibold">
            {formatIndianNumber(row?.availableInstances)} inst
          </span>
        </p>
        {row?.scaleUpRequested > 0 ? (
          <p className="flex justify-between gap-4 text-amber-700">
            <span>Scale-Up Queued (+1h):</span>
            <span className="font-semibold">+{row.scaleUpRequested}</span>
          </p>
        ) : null}
        {row?.slaBreach ? (
          <p className="mt-2 rounded bg-red-50 px-2 py-1 text-[11px] text-red-800">
            SLA Breach: available instances are fewer than required at{" "}
            {RATE_CARD_METRICS.targetUtilizationPct}% target utilisation.
          </p>
        ) : null}
      </div>
    </div>
  );
}

function CapacityTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  const row = payload[0]?.payload;

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-3 text-xs shadow-md tabular-nums">
      <p className="font-semibold text-[#111827]">{label}</p>
      <div className="mt-2 space-y-1">
        <p className="flex justify-between gap-4 text-[#2563EB]">
          <span>Traffic Demand:</span>
          <span className="font-semibold">
            {formatIndianNumber(row?.rps)} req/s
          </span>
        </p>
        <p className="flex justify-between gap-4 text-emerald-700">
          <span>Available Eff. Cap:</span>
          <span className="font-semibold">
            {formatIndianNumber(row?.availableEffectiveCapacityRps)} req/s
          </span>
        </p>
        <p className="flex justify-between gap-4 text-[#64748B]">
          <span>Nominal Utilization:</span>
          <span className="font-semibold">{row?.utilizationPct}%</span>
        </p>
      </div>
    </div>
  );
}

/**
 * Compares fixed peak provisioning, required instances, and delayed available instances.
 */
export function InstanceProvisioningChart({ hourly }) {
  const isCompact = useCompactViewport();

  return (
    <div
      className="h-72 w-full"
      aria-label="Required vs available vs fixed instances chart"
    >
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart
          data={hourly}
          margin={{ top: 12, right: 8, left: 0, bottom: 4 }}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="#E2E8F0"
            vertical={false}
          />
          <XAxis
            dataKey="hourLabel"
            tick={{ fontSize: 10, fill: "#64748B" }}
            tickLine={false}
            tickMargin={6}
            axisLine={{ stroke: "#E2E8F0" }}
            interval={isCompact ? 5 : 2}
          />
          <YAxis
            width={isCompact ? 30 : 38}
            allowDecimals={false}
            tick={{ fontSize: 10, fill: "#64748B" }}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip content={<InstanceTooltip />} />
          <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }} />
          <Line
            type="stepAfter"
            dataKey="fixedInstances"
            name="Fixed Peak"
            stroke="#94A3B8"
            strokeDasharray="5 5"
            strokeWidth={2}
            dot={false}
            isAnimationActive={false}
          />
          <Bar
            dataKey="availableInstances"
            name="Available Instances"
            fill="#93C5FD"
            radius={[3, 3, 0, 0]}
            isAnimationActive={false}
          />
          <Line
            type="stepAfter"
            dataKey="requiredInstances"
            name="Required Instances"
            stroke={CLOUDWISE_COLORS.brand.electricBlueAction}
            strokeWidth={2.5}
            dot={(props) => {
              const { cx, cy, payload } = props;
              if (!payload?.slaBreach) return null;
              return (
                <circle
                  key={`breach-${payload.hour}`}
                  cx={cx}
                  cy={cy}
                  r={4.5}
                  fill="#DC2626"
                  stroke="#FFFFFF"
                  strokeWidth={1.5}
                />
              );
            }}
            isAnimationActive={false}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}

/**
 * Compares 24h traffic (req/s) against available effective capacity.
 */
export function TrafficCapacityChart({ hourly }) {
  const isCompact = useCompactViewport();

  return (
    <div
      className="h-72 w-full"
      aria-label="Traffic demand vs effective capacity chart"
    >
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart
          data={hourly}
          margin={{ top: 12, right: 8, left: 0, bottom: 4 }}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="#E2E8F0"
            vertical={false}
          />
          <XAxis
            dataKey="hourLabel"
            tick={{ fontSize: 10, fill: "#64748B" }}
            tickLine={false}
            tickMargin={6}
            axisLine={{ stroke: "#E2E8F0" }}
            interval={isCompact ? 5 : 2}
          />
          <YAxis
            width={isCompact ? 40 : 48}
            tick={{ fontSize: 10, fill: "#64748B" }}
            tickLine={false}
            axisLine={false}
            tickFormatter={(v) => formatIndianNumber(v)}
          />
          <Tooltip content={<CapacityTooltip />} />
          <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }} />
          <Area
            type="stepAfter"
            dataKey="availableEffectiveCapacityRps"
            name={`Available ${RATE_CARD_METRICS.targetUtilizationPct}% Cap (req/s)`}
            fill="#10B981"
            fillOpacity={0.14}
            stroke="#059669"
            strokeWidth={2}
            isAnimationActive={false}
          />
          <Line
            type="monotone"
            dataKey="rps"
            name="Traffic Demand (req/s)"
            stroke={CLOUDWISE_COLORS.brand.electricBlueAction}
            strokeWidth={2.5}
            dot={false}
            isAnimationActive={false}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
