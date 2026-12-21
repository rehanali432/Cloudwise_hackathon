import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium leading-5 whitespace-nowrap",
  {
    variants: {
      variant: {
        default: "border-slate-200 bg-slate-100 text-slate-700",
        primary: "border-blue-200 bg-blue-50 text-[#2563EB]",
        navy: "border-slate-700 bg-[#111A2E] text-slate-100",
        cyan: "border-cyan-500/30 bg-cyan-500/10 text-cyan-700",
        cyanDark: "border-cyan-400/30 bg-[#111A2E] text-[#22D3EE]",
        success: "border-emerald-200 bg-emerald-50 text-emerald-700",
        warning: "border-amber-200 bg-amber-50 text-amber-800",
        error: "border-red-200 bg-red-50 text-red-700",
        outline: "border-slate-200 bg-white text-[#64748B]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

/**
 * Compact status or classification pill with semantic CloudWise palettes.
 */
export function Badge({ className, variant, children, ...props }) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props}>
      {children}
    </span>
  );
}
