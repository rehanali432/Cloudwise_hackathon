import { cn } from "@/lib/utils";

const TONE_CLASSES = {
  default: "border-slate-200 bg-white text-[#111827] shadow-[0_1px_2px_rgba(11,16,32,0.04)]",
  muted: "border-slate-200 bg-slate-50/70 text-[#111827]",
  navy: "border-slate-800 bg-[#0B1020] text-white shadow-sm",
  navyElevated: "border-slate-700/80 bg-[#111A2E] text-white shadow-sm",
};

/**
 * Structural container card with consistent border, radius, and surface elevation.
 */
export function Card({
  className,
  tone = "default",
  interactive = false,
  children,
  ...props
}) {
  return (
    <div
      className={cn(
        "rounded-xl border",
        TONE_CLASSES[tone] || TONE_CLASSES.default,
        interactive &&
          "transition-all duration-150 hover:border-slate-300 hover:shadow-[0_4px_12px_rgba(11,16,32,0.06)]",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({ className, children, ...props }) {
  return (
    <div className={cn("flex flex-col gap-1.5 p-6", className)} {...props}>
      {children}
    </div>
  );
}

export function CardTitle({ className, children, ...props }) {
  return (
    <h3
      className={cn("text-base font-semibold tracking-tight", className)}
      {...props}
    >
      {children}
    </h3>
  );
}

export function CardDescription({ className, children, ...props }) {
  return (
    <p className={cn("text-sm leading-relaxed text-[#64748B]", className)} {...props}>
      {children}
    </p>
  );
}

export function CardContent({ className, children, ...props }) {
  return (
    <div className={cn("px-6 pb-6", className)} {...props}>
      {children}
    </div>
  );
}

export function CardFooter({ className, children, ...props }) {
  return (
    <div
      className={cn(
        "flex items-center justify-between gap-3 border-t border-slate-100 px-6 py-4",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
