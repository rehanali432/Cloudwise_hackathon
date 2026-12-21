import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

const baseInputClasses =
  "w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-[#111827] placeholder:text-slate-400 shadow-[0_1px_2px_rgba(11,16,32,0.03)] transition-colors focus:border-[#4F8CFF] focus:outline-none focus:ring-3 focus:ring-[#4F8CFF]/15 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400";

export function Label({ className, htmlFor, required, children, ...props }) {
  return (
    <label
      htmlFor={htmlFor}
      className={cn("block text-[13px] font-medium text-[#111827]", className)}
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
        "min-h-[84px] resize-y",
        error && "border-[#DC2626] focus:border-[#DC2626] focus:ring-red-500/15",
        className
      )}
      {...props}
    />
  );
}

export function Select({ className, error, children, ...props }) {
  return (
    <div className="relative">
      <select
        aria-invalid={error ? "true" : undefined}
        className={cn(
          baseInputClasses,
          "appearance-none pr-9 cursor-pointer",
          error &&
            "border-[#DC2626] focus:border-[#DC2626] focus:ring-red-500/15",
          className
        )}
        {...props}
      >
        {children}
      </select>
      <ChevronDown
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[#64748B]"
      />
    </div>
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
  const hintId = id && hint ? `${id}-hint` : undefined;
  const errorId = id && error ? `${id}-error` : undefined;

  return (
    <div className={cn("space-y-1.5", className)}>
      {label ? (
        <Label htmlFor={id} required={required}>
          {label}
        </Label>
      ) : null}
      {children}
      {error ? (
        <p id={errorId} className="text-xs font-medium text-[#DC2626]" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p id={hintId} className="text-xs leading-relaxed text-[#64748B]">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
