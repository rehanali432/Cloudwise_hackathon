import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

/**
 * Shared button variant styling exported for both <Button> and <Link> actions.
 */
export const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4F8CFF] disabled:pointer-events-none disabled:opacity-50 cursor-pointer whitespace-nowrap",
  {
    variants: {
      variant: {
        primary:
          "bg-[#2563EB] text-white shadow-xs hover:bg-[#1D4ED8] active:bg-[#1E40AF]",
        navy:
          "bg-[#0B1020] text-white shadow-xs hover:bg-[#111A2E] active:bg-[#1E293B]",
        secondary:
          "bg-slate-100 text-[#111827] hover:bg-slate-200/80 active:bg-slate-200",
        outline:
          "border border-slate-200 bg-white text-[#111827] shadow-2xs hover:bg-slate-50 hover:border-slate-300",
        ghost:
          "bg-transparent text-[#64748B] hover:bg-slate-100 hover:text-[#111827]",
        danger:
          "bg-[#DC2626] text-white shadow-xs hover:bg-[#B91C1C] active:bg-[#991B1B]",
      },
      size: {
        sm: "h-8 px-3 text-xs",
        md: "h-9.5 px-4 text-sm",
        lg: "h-11 px-5 text-sm",
        icon: "h-9 w-9 p-0",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
);

/**
 * Accessible primary action control with consistent CloudWise variants.
 */
export function Button({
  className,
  variant,
  size,
  type = "button",
  children,
  ...props
}) {
  return (
    <button
      type={type}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    >
      {children}
    </button>
  );
}
