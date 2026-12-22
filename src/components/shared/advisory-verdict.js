import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { calculateMonthlyCosts, formatInr } from "@/lib/cost-engine";
import { SYSTEM_PARAMETERS } from "@/lib/rate-card";
import { formatIndianNumber } from "@/lib/utils";
import { Badge, Card, CardContent } from "@/components/ui";

/**
 * Verdict-first summary shown at the top of Results and Cost Comparison pages:
 * recommended model, monthly cost, rule-based reason, and cheapest 5-model alternative.
 */
export function AdvisoryVerdict({
  workload,
  ctaHref,
  ctaLabel,
}) {
  const report = calculateMonthlyCosts(workload);
  const {
    recommendation,
    options,
    cheapestOption,
    recommendedOption,
    isCampusRestricted,
  } = report;

  const { serviceModel, deploymentModel } = recommendation;
  const sortedOptions = [...options].sort(
    (a, b) => a.totalMonthlyCostInr - b.totalMonthlyCostInr
  );

  const isRecommendedCheapest = recommendedOption.id === cheapestOption.id;
  const alternativeOption = isRecommendedCheapest
    ? sortedOptions[1]
    : cheapestOption;
  const diffVsAlternative =
    recommendedOption.totalMonthlyCostInr -
    alternativeOption.totalMonthlyCostInr;

  return (
    <Card tone="navy" className="overflow-hidden">
      <CardContent className="p-5 sm:p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0 flex-1 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-[#93C5FD]">
                Recommendation verdict
              </span>
              {isCampusRestricted ? (
                <Badge variant="warning">On-campus residency</Badge>
              ) : null}
            </div>

            <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
              <h2 className="text-xl font-semibold tracking-tight text-white sm:text-2xl">
                {serviceModel.model} on {deploymentModel.model}
              </h2>
              <p className="font-sans text-xl font-semibold tabular-nums text-white sm:text-2xl">
                {formatInr(recommendedOption.totalMonthlyCostInr)}
                <span className="text-sm font-normal text-slate-300">
                  {" "}
                  / month
                </span>
              </p>
            </div>

            <div className="space-y-1.5 text-sm leading-relaxed text-slate-200">
              <p className="flex items-start gap-2">
                <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-[#4F8CFF]" />
                <span>
                  <strong className="font-medium text-white">Why this fits:</strong>{" "}
                  {serviceModel.reasons[0]} {deploymentModel.reasons[0]}
                </span>
              </p>
              <p className="pl-6 text-xs text-slate-300">
                {isCampusRestricted
                  ? `Cost reflects compliant ${recommendedOption.name} (${formatIndianNumber(recommendedOption.instances)} Large server(s)). Public-cloud prices are off-campus reference only.`
                  : `Cost reflects ${recommendedOption.name} (${recommendedOption.instanceLabel}) across ${formatIndianNumber(SYSTEM_PARAMETERS.hoursPerMonth)} hours/month.`}
              </p>
            </div>
          </div>

          <div className="shrink-0 rounded-xl border border-white/10 bg-[#111A2E] p-4 lg:w-80">
            <p className="text-xs font-medium text-slate-300">
              {isRecommendedCheapest
                ? "Cheapest of 5 standard models (next alternative)"
                : "Cheapest alternative (5 standard models)"}
            </p>
            <div className="mt-1.5 flex items-baseline justify-between gap-2">
              <span className="text-sm font-semibold text-white">
                {alternativeOption.name}
              </span>
              <span className="tabular-nums text-base font-semibold text-[#93C5FD]">
                {formatInr(alternativeOption.totalMonthlyCostInr)}/mo
              </span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
              {isRecommendedCheapest
                ? `Your recommended model is already lowest of the 5 standard models; ${alternativeOption.name} costs +${formatInr(Math.abs(diffVsAlternative))}/mo.`
                : `${formatInr(diffVsAlternative)}/mo lower than ${recommendedOption.name}${
                    alternativeOption.isReferenceOnly
                      ? " (reference only — off-campus)"
                      : ""
                  }. Separate Mixed plan may cost less.`}
            </p>
            {ctaHref ? (
              <Link
                href={ctaHref}
                className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-[#93C5FD] hover:text-white"
              >
                <span>{ctaLabel}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            ) : null}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
