import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

/**
 * Standard header block for CloudWise workspace pages with responsive actions slot.
 */
export function PageHeader({
  eyebrow,
  title,
  description,
  badge,
  actions,
  className,
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between",
        className
      )}
    >
      <div className="min-w-0 space-y-1.5">
        {eyebrow || badge ? (
          <div className="flex flex-wrap items-center gap-2">
            {eyebrow ? (
              <span className="text-xs font-semibold tracking-wider text-[#2563EB] uppercase">
                {eyebrow}
              </span>
            ) : null}
            {badge ? (
              <Badge variant="outline" className="font-mono text-[11px]">
                {badge}
              </Badge>
            ) : null}
          </div>
        ) : null}
        <h1 className="text-2xl font-semibold tracking-tight text-[#111827] sm:text-[28px]">
          {title}
        </h1>
        {description ? (
          <p className="max-w-2xl text-sm leading-relaxed text-[#64748B]">
            {description}
          </p>
        ) : null}
      </div>

      {actions ? (
        <div className="flex shrink-0 flex-wrap items-center gap-2.5">
          {actions}
        </div>
      ) : null}
    </div>
  );
}
