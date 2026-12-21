import {
  AlertCircle,
  CheckCircle2,
  Inbox,
  Loader2,
} from "lucide-react";
import { cn } from "@/lib/utils";

const STATE_VARIANTS = {
  loading: {
    Icon: Loader2,
    iconWrap: "bg-blue-50 text-[#2563EB] ring-blue-200/80",
    iconClass: "animate-spin",
    border: "border-slate-200 bg-white",
  },
  empty: {
    Icon: Inbox,
    iconWrap: "bg-slate-100 text-[#64748B] ring-slate-200",
    iconClass: "",
    border: "border-dashed border-slate-300 bg-white",
  },
  success: {
    Icon: CheckCircle2,
    iconWrap: "bg-emerald-50 text-emerald-600 ring-emerald-200",
    iconClass: "",
    border: "border-emerald-200 bg-white",
  },
  error: {
    Icon: AlertCircle,
    iconWrap: "bg-red-50 text-red-600 ring-red-200",
    iconClass: "",
    border: "border-red-200 bg-white",
  },
};

/**
 * Uniform state presentation block for loading, empty, success, and error states.
 */
export function StateBlock({
  variant = "empty",
  icon: CustomIcon,
  title,
  description,
  actions,
  className,
}) {
  const config = STATE_VARIANTS[variant] || STATE_VARIANTS.empty;
  const Icon = CustomIcon || config.Icon;

  return (
    <div
      role={variant === "error" ? "alert" : "status"}
      className={cn(
        "flex flex-col items-center justify-center rounded-xl border px-6 py-10 text-center",
        config.border,
        className
      )}
    >
      <div
        className={cn(
          "flex h-11 w-11 items-center justify-center rounded-xl ring-1",
          config.iconWrap
        )}
      >
        <Icon className={cn("h-5 w-5", config.iconClass)} />
      </div>
      <h3 className="mt-4 text-base font-semibold tracking-tight text-[#111827]">
        {title}
      </h3>
      {description ? (
        <p className="mt-1.5 max-w-md text-sm leading-relaxed text-[#64748B]">
          {description}
        </p>
      ) : null}
      {actions ? (
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
          {actions}
        </div>
      ) : null}
    </div>
  );
}
