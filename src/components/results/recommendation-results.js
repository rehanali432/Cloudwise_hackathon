"use client";

import Link from "next/link";
import {
  Activity,
  ArrowRight,
  BookOpenCheck,
  CheckCircle2,
  Compass,
  Globe2,
  IndianRupee,
  Info,
  Layers,
  ShieldAlert,
  SlidersHorizontal,
} from "lucide-react";
import { generateRecommendations } from "@/lib/recommendation-engine";
import { validateWorkload } from "@/lib/workload";
import { useWorkload } from "@/components/providers/workload-provider";
import { PageHeader } from "@/components/layout/page-header";
import {
  Alert,
  Badge,
  buttonVariants,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  StateBlock,
} from "@/components/ui";

function RecommendationCard({ category, result, icon: Icon }) {
  return (
    <Card tone="navy" className="flex flex-col">
      <CardHeader className="border-b border-white/10">
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs font-semibold tracking-wider text-[#22D3EE] uppercase">
            {category}
          </span>
          <Badge variant="cyanDark" className="font-mono text-[11px]">
            {result.ruleId}
          </Badge>
        </div>
        <div className="mt-2 flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#111A2E] text-[#4F8CFF] ring-1 ring-white/10">
            <Icon className="h-5 w-5" />
          </div>
          <div>
            <CardTitle className="text-xl text-white">{result.model}</CardTitle>
            <CardDescription className="text-slate-400">
              {result.title}
            </CardDescription>
          </div>
        </div>
      </CardHeader>

      <CardContent className="flex-1 space-y-5 pt-5">
        <div>
          <p className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
            Why Recommended
          </p>
          <ul className="mt-2 space-y-2 text-sm text-slate-200">
            {result.reasons.map((reason) => (
              <li key={reason} className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#22D3EE]" />
                <span>{reason}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="grid gap-4 border-t border-white/10 pt-4 sm:grid-cols-2">
          <div>
            <p className="text-xs font-semibold text-emerald-400 uppercase">
              Advantages
            </p>
            <ul className="mt-1.5 space-y-1.5 text-xs leading-relaxed text-slate-300">
              {result.advantages.map((adv) => (
                <li key={adv}>• {adv}</li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-xs font-semibold text-amber-300 uppercase">
              Trade-Offs
            </p>
            <ul className="mt-1.5 space-y-1.5 text-xs leading-relaxed text-slate-300">
              {result.disadvantages.map((dis) => (
                <li key={dis}>• {dis}</li>
              ))}
            </ul>
          </div>
        </div>

        {result.assumptions.length > 0 ? (
          <div className="rounded-xl border border-white/10 bg-[#111A2E] p-3.5">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-200">
              <Info className="h-3.5 w-3.5 text-[#4F8CFF]" />
              <span>Key Assumptions</span>
            </p>
            <ul className="mt-1.5 space-y-1 text-xs leading-relaxed text-slate-400">
              {result.assumptions.map((item) => (
                <li key={item}>• {item}</li>
              ))}
            </ul>
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}

function AlternativesSection({ title, alternatives }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>
          When other models become a better architectural fit as requirements change.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {alternatives.map((alt) => (
          <div
            key={alt.model}
            className="flex flex-col rounded-xl border border-slate-200/90 bg-slate-50/50 p-4"
          >
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-sm font-semibold text-[#111827]">
                {alt.model}
              </h4>
              <Badge variant="outline">Alternative</Badge>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[#475569]">
              <span className="font-semibold text-[#111827]">
                Best when:{" "}
              </span>
              {alt.whenMoreAppropriate}
            </p>
            <div className="mt-3 space-y-2 border-t border-slate-200/70 pt-3 text-xs text-[#64748B]">
              <p>
                <span className="font-medium text-emerald-700">Pros: </span>
                {alt.advantages[0]}
              </p>
              <p>
                <span className="font-medium text-amber-700">Cons: </span>
                {alt.disadvantages[0]}
              </p>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

export function RecommendationResults() {
  const { analyzedWorkload, draftWorkload } = useWorkload();
  const activeCandidate = analyzedWorkload || draftWorkload;
  const validation = validateWorkload(activeCandidate);

  if (!validation.valid) {
    return (
      <div className="space-y-6">
        <PageHeader
          eyebrow="Advisory & Modeling"
          title="Cloud Recommendation Results"
          description="Explainable Service-Model and Deployment-Model guidance generated from your workload constraints."
        />
        <StateBlock
          variant="error"
          icon={ShieldAlert}
          title="Workload Inputs Incomplete"
          description="Fix invalid or missing fields in the Workload Analyzer before generating cloud model recommendations."
          actions={
            <Link
              href="/analyzer"
              className={buttonVariants({ variant: "primary", size: "sm" })}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Return to Workload Analyzer</span>
            </Link>
          }
        />
      </div>
    );
  }

  const recommendation = generateRecommendations(validation.normalized);
  const { workload, trafficSummary, serviceModel, deploymentModel } =
    recommendation;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Advisory & Modeling"
        title="Cloud Recommendation Results"
        description={`Explainable architectural fit for "${workload.name}" (${workload.users} users · peak ${trafficSummary.peakRps} req/s).`}
        badge={analyzedWorkload ? "Analyzed Scenario" : "Active Draft"}
        actions={
          <>
            <Link
              href="/analyzer"
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Edit Workload</span>
            </Link>
            <Link
              href="/how-we-decide"
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              <BookOpenCheck className="h-3.5 w-3.5" />
              <span>Rule Logic</span>
            </Link>
            <Link
              href="/costs"
              className={buttonVariants({ variant: "primary", size: "sm" })}
            >
              <IndianRupee className="h-3.5 w-3.5" />
              <span>Compare Costs</span>
            </Link>
          </>
        }
      />

      {!analyzedWorkload ? (
        <Alert variant="info" title="Previewing Current Analyzer Draft">
          Recommendations below are computed live from your current Workload
          Analyzer draft. Click &ldquo;Analyze &amp; Prepare Results&rdquo; in
          the Analyzer to lock a snapshot.
        </Alert>
      ) : null}

      {/* Primary Recommendation Pair */}
      <div className="grid gap-6 lg:grid-cols-2">
        <RecommendationCard
          category="Recommended Service Model"
          result={serviceModel}
          icon={Layers}
        />
        <RecommendationCard
          category="Recommended Deployment Model"
          result={deploymentModel}
          icon={Globe2}
        />
      </div>

      {/* Alternative Options */}
      <AlternativesSection
        title="Alternative Service Models"
        alternatives={serviceModel.alternatives}
      />
      <AlternativesSection
        title="Alternative Deployment Models"
        alternatives={deploymentModel.alternatives}
      />

      {/* Next Steps */}
      <Card tone="muted">
        <CardContent className="flex flex-col gap-4 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <Compass className="mt-0.5 h-5 w-5 shrink-0 text-[#2563EB]" />
            <div>
              <p className="text-sm font-semibold text-[#111827]">
                Continue to Financial &amp; Elasticity Verification
              </p>
              <p className="mt-0.5 text-xs text-[#64748B]">
                Compare 30-day costs against the official rate card or simulate 24-hour auto-scaling behavior.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link
              href="/costs"
              className={buttonVariants({ variant: "primary", size: "sm" })}
            >
              <span>Monthly Cost Comparison</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/simulator"
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              <Activity className="h-3.5 w-3.5 text-[#2563EB]" />
              <span>Elasticity Simulator</span>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
