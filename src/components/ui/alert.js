import { AlertCircle, AlertTriangle, CheckCircle2, Info } from "lucide-react";
import { cn } from "@/lib/utils";

const ALERT_CONFIG = {
  info: {
    container: "border-blue-200 bg-blue-50/70 text-[#1E3A8A]",
    iconColor: "text-[#2563EB]",
    Icon: Info,
  },
  success: {
    container: "border-emerald-200 bg-emerald-50/80 text-emerald-950",
    iconColor: "text-emerald-600",
    Icon: CheckCircle2,
  },
  warning: {
    container: "border-amber-200 bg-amber-50/80 text-amber-950",
    iconColor: "text-amber-600",
    Icon: AlertTriangle,
  },
  error: {
    container: "border-red-200 bg-red-50/80 text-red-950",
    iconColor: "text-red-600",
    Icon: AlertCircle,
  },
};

/**
 * Semantic feedback banner for validation notices, system messages, and outcomes.
 */
export function Alert({
  variant = "info",
  title,
  children,
  className,
  ...props
}) {
  const config = ALERT_CONFIG[variant] || ALERT_CONFIG.info;
  const Icon = config.Icon;

  return (
    <div
      role={variant === "error" ? "alert" : "status"}
      className={cn(
        "flex items-start gap-3 rounded-xl border p-4 text-sm",
        config.container,
        className
      )}
      {...props}
    >
      <Icon className={cn("mt-0.5 h-4.5 w-4.5 shrink-0", config.iconColor)} />
      <div className="min-w-0 flex-1">
        {title ? <p className="font-semibold leading-5">{title}</p> : null}
        {children ? (
          <div className={cn("text-sm leading-relaxed opacity-90", title && "mt-1")}>
            {children}
          </div>
        ) : null}
      </div>
    </div>
  );
}
