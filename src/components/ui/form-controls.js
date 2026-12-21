import { cn } from "@/lib/utils";

const baseInputClasses =
  "w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-[#111827] placeholder:text-slate-400 shadow-2xs transition-colors focus:border-[#4F8CFF] focus:outline-none focus:ring-3 focus:ring-[#4F8CFF]/15 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400";

export function Label({ className, htmlFor, required, children, ...props }) {
  return (
    <label
      htmlFor={htmlFor}
      className={cn("block text-sm font-medium text-[#111827]", className)}
      {...props}
    >
      {children}
      {required ? (
        <span className="ml-1 text-[#DC2626]" aria-hidden="true">
          *
        </span>
      ) : null}
    </label>
  );
}

export function Input({ className, error, ...props }) {
  return (
    <input
      aria-invalid={error ? "true" : undefined}
      className={cn(
        baseInputClasses,
        error && "border-[#DC2626] focus:border-[#DC2626] focus:ring-red-500/15",
        className
      )}
      {...props}
    />
  );
}

export function Textarea({ className, error, rows = 3, ...props }) {
  return (
    <textarea
      rows={rows}
      aria-invalid={error ? "true" : undefined}
      className={cn(
        baseInputClasses,
        "min-h-[88px] resize-y",
        error && "border-[#DC2626] focus:border-[#DC2626] focus:ring-red-500/15",
        className
      )}
      {...props}
    />
  );
}

export function Select({ className, error, children, ...props }) {
  return (
    <select
      aria-invalid={error ? "true" : undefined}
      className={cn(
        baseInputClasses,
        "pr-8",
        error && "border-[#DC2626] focus:border-[#DC2626] focus:ring-red-500/15",
        className
      )}
      {...props}
    >
      {children}
    </select>
  );
}

/**
 * Accessible form wrapper binding label, hint text, and validation feedback.
 */
export function FieldGroup({
  id,
  label,
  hint,
  error,
  required,
  className,
  children,
}) {
  return (
    <div className={cn("space-y-1.5", className)}>
      {label ? (
        <Label htmlFor={id} required={required}>
          {label}
        </Label>
      ) : null}
      {children}
      {error ? (
        <p className="text-xs font-medium text-[#DC2626]" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className="text-xs leading-relaxed text-[#64748B]">{hint}</p>
      ) : null}
    </div>
  );
}
