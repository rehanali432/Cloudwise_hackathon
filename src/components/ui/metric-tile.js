import { cn } from "@/lib/utils";
import { Card } from "./card";

/**
 * Key figure display tile using tabular-nums alignment and clear supporting copy.
 */
export function MetricTile({
  label,
  value,
  detail,
  icon: Icon,
  badge,
  tone = "default",
  className,
}) {
  const isDark = tone === "navy" || tone === "navyElevated";

  return (
    <Card tone={tone} className={cn("p-4 sm:p-5", className)}>
      <div className="flex items-start justify-between gap-3">
        <span
          className={cn(
            "text-xs font-medium",
            isDark ? "text-slate-300" : "text-[#64748B]"
          )}
        >
          {label}
        </span>
        {Icon ? (
          <div
            className={cn(
              "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg",
              isDark
                ? "bg-[#111A2E] text-[#4F8CFF] ring-1 ring-slate-700"
                : "bg-blue-50 text-[#2563EB]"
            )}
          >
            <Icon className="h-4 w-4" />
          </div>
        ) : null}
      </div>

      <div className="mt-2.5 flex flex-wrap items-baseline justify-between gap-2">
        <p
          className={cn(
            "tabular-nums text-xl font-semibold tracking-tight sm:text-2xl",
            isDark ? "text-white" : "text-[#111827]"
          )}
        >
          {value}
        </p>
        {badge ? <div>{badge}</div> : null}
      </div>

      {detail ? (
        <p
          className={cn(
            "mt-2 text-xs leading-relaxed",
            isDark ? "text-slate-400" : "text-[#64748B]"
          )}
        >
          {detail}
        </p>
      ) : null}
    </Card>
  );
}
