import { cn } from "@/lib/utils";

/**
 * Geometric CloudWise brand mark pairing layered cloud architecture nodes
 * with electric blue and cyan telemetry accents.
 */
export function CloudWiseMark({ className }) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("h-8 w-8 shrink-0", className)}
      aria-hidden="true"
    >
      <rect width="36" height="36" rx="9" fill="#111A2E" />
      <rect
        x="0.75"
        y="0.75"
        width="34.5"
        height="34.5"
        rx="8.25"
        stroke="#4F8CFF"
        strokeOpacity="0.35"
        strokeWidth="1.5"
      />
      {/* Upper cloud arc */}
      <path
        d="M11.5 21.5C9.567 21.5 8 19.933 8 18C8 16.258 9.272 14.813 10.938 14.545C11.61 11.933 13.978 10 16.8 10C19.832 10 22.348 12.226 22.789 15.134C23.164 15.046 23.555 15 23.957 15C26.19 15 28 16.79 28 19C28 21.21 26.19 23 23.957 23H11.5"
        stroke="#4F8CFF"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Elasticity baseline nodes */}
      <path
        d="M12 26H24"
        stroke="#93C5FD"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle cx="14" cy="18.5" r="1.5" fill="#93C5FD" />
      <circle cx="18.5" cy="16.5" r="1.5" fill="#FFFFFF" />
      <circle cx="23" cy="19" r="1.5" fill="#93C5FD" />
    </svg>
  );
}

/**
 * Brand lockup supporting light and dark header/sidebar backgrounds.
 */
export function CloudWiseLogo({
  tone = "dark",
  subtitle = "Cloud Advisor",
  compact = false,
  className,
}) {
  const isDarkSurface = tone === "dark";

  return (
    <div className={cn("inline-flex items-center gap-2.5", className)}>
      <CloudWiseMark />
      <div className="flex flex-col leading-none">
        <span
          className={cn(
            "text-[15px] font-semibold tracking-tight",
            isDarkSurface ? "text-white" : "text-[#111827]"
          )}
        >
          Cloud<span className="text-[#4F8CFF]">Wise</span>
        </span>
        {!compact && subtitle ? (
          <span
            className={cn(
              "mt-1 text-[11px] font-medium tracking-wide",
              isDarkSurface ? "text-slate-400" : "text-[#64748B]"
            )}
          >
            {subtitle}
          </span>
        ) : null}
      </div>
    </div>
  );
}
