import Link from "next/link";
import {
  ArrowRight,
  Cpu,
  Database,
  Globe2,
  Layers,
  Server,
  ShieldCheck,
} from "lucide-react";
import { SYSTEM_PARAMETERS } from "@/lib/rate-card";
import { PageHeader } from "@/components/layout/page-header";
import {
  Badge,
  buttonVariants,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui";

const ARCHITECTURE_LAYERS = [
  {
    layer: "1. Presentation Layer",
    tech: "Next.js App Router, React 19, Tailwind CSS v4, Recharts",
    responsibility:
      "Responsive PublicShell and AppShell layouts, Workload Analyzer 24h editor, cost comparison charts, elasticity timelines, and shareable scenario reports.",
    Icon: Layers,
  },
  {
    layer: "2. Business-Logic Modules",
    tech: "Pure JavaScript ES Modules (src/lib/*)",
    responsibility:
      `Deterministic validation (workload.js), explainable decision rules (recommendation-engine.js), ${SYSTEM_PARAMETERS.hoursPerMonth}-hour rate-card engine (cost-engine.js), ${SYSTEM_PARAMETERS.scaleUpDelayHours}h-delay simulator (elasticity-simulator.js), and bonus calculators.`,
    Icon: Cpu,
  },
  {
    layer: "3. Serverless API Layer",
    tech: "Next.js Route Handlers (Vercel Functions)",
    responsibility:
      "Stateless endpoints: POST /api/estimate, GET /health, GET/POST /api/scenarios, and GET/PATCH/DELETE /api/scenarios/[id] with strict input and UUID validation.",
    Icon: Server,
  },
  {
    layer: "4. Persistent Data Layer",
    tech: "Supabase PostgreSQL (Free Tier)",
    responsibility:
      "Relational scenarios and scenario_analyses tables with CASCADE deletes, JSONB hourly curves, updated_at triggers, and indexed chronological sorting.",
    Icon: Database,
  },
];

const SCALING_BOTTLENECKS = [
  {
    bottleneck: "PostgreSQL Direct Connection Exhaustion",
    whyFirst:
      "Serverless functions spin up concurrently under 800 active users; opening raw TCP Postgres sockets per invocation exhausts free-tier connection limits quickly.",
    mitigation:
      "CloudWise uses Supabase HTTP/PostgREST over HTTPS (@supabase/supabase-js) with stateless serverless requests rather than holding idle TCP pg pools.",
  },
  {
    bottleneck: "Supabase Free-Tier Bandwidth & Query Volume",
    whyFirst:
      "Repeated full-payload fetches for large scenario lists or rapid polling across 800 users can hit API throughput or egress ceilings.",
    mitigation:
      "Pre-compute scenario summaries in scenario_analyses, run client calculations locally during interactive form editing, and paginate or limit dashboard queries.",
  },
  {
    bottleneck: "Heavy Client Re-renders on 24h Curve Editing",
    whyFirst:
      "Re-rendering Recharts SVG charts on every keystroke across 24 inputs can introduce frame jank on low-end mobile devices.",
    mitigation:
      "Disable expensive chart transition animations on interactive editors (isAnimationActive={false}) and compute deterministic math in O(24) linear time.",
  },
];

export function ArchitectureView() {
  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Documentation"
        title="System Architecture"
        description="Serverless multi-layer design running entirely on free-tier Vercel, GitHub, and Supabase PostgreSQL."
        badge="Zero-Cost Stack"
        actions={
          <>
            <Link
              href="/about"
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              <span>About &amp; Health Check</span>
            </Link>
            <Link
              href="/analyzer"
              className={buttonVariants({ variant: "primary", size: "sm" })}
            >
              <span>Launch Analyzer</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </>
        }
      />

      {/* Architecture Layers */}
      <section className="grid gap-4 md:grid-cols-2">
        {ARCHITECTURE_LAYERS.map((item) => {
          const Icon = item.Icon;
          return (
            <Card key={item.layer}>
              <CardHeader>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-[#2563EB]">
                      <Icon className="h-4.5 w-4.5" />
                    </div>
                    <CardTitle>{item.layer}</CardTitle>
                  </div>
                </div>
                <CardDescription className="font-mono text-xs text-[#2563EB]">
                  {item.tech}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm leading-relaxed text-[#475569]">
                  {item.responsibility}
                </p>
              </CardContent>
            </Card>
          );
        })}
      </section>

      {/* Free Tier Deployment Model */}
      <Card tone="navy">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Globe2 className="h-4.5 w-4.5 text-[#4F8CFF]" />
            <CardTitle className="text-white">
              Zero-Cost Deployment Topology
            </CardTitle>
          </div>
          <CardDescription className="text-slate-400">
            No credit cards, no paid VMs, and no local disk persistence.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-white/10 bg-[#111A2E] p-4">
            <Badge variant="cyanDark">Frontend + API</Badge>
            <p className="mt-2 text-sm font-semibold text-white">
              Vercel Hobby (Free)
            </p>
            <p className="mt-1 text-xs leading-relaxed text-slate-400">
              Hosts static pages, SSR dynamic routes (/scenario/[id]), and serverless API functions.
            </p>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#111A2E] p-4">
            <Badge variant="cyanDark">Database (DBaaS)</Badge>
            <p className="mt-2 text-sm font-semibold text-white">
              Supabase Free Tier
            </p>
            <p className="mt-1 text-xs leading-relaxed text-slate-400">
              Managed PostgreSQL storing scenario inputs and analysis snapshots over HTTPS.
            </p>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#111A2E] p-4">
            <Badge variant="cyanDark">Source &amp; CI</Badge>
            <p className="mt-2 text-sm font-semibold text-white">
              GitHub Public Repo
            </p>
            <p className="mt-1 text-xs leading-relaxed text-slate-400">
              Tracks phase-gated commits, triggers automatic Vercel previews, and serves commit SHA metadata.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Scaling to 800 Users */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4.5 w-4.5 text-[#2563EB]" />
            <CardTitle>Scaling Analysis: Preparing for 800 Concurrent Users</CardTitle>
          </div>
          <CardDescription>
            Architectural bottlenecks identified analytically (not claimed as load-tested unless explicitly executed).
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {SCALING_BOTTLENECKS.map((item) => (
            <div
              key={item.bottleneck}
              className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-4"
            >
              <h4 className="text-sm font-semibold text-[#111827]">
                {item.bottleneck}
              </h4>
              <p className="mt-1 text-xs leading-relaxed text-[#64748B]">
                <span className="font-semibold text-[#111827]">Why it fails first: </span>
                {item.whyFirst}
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-[#475569]">
                <span className="font-semibold text-[#2563EB]">Mitigation: </span>
                {item.mitigation}
              </p>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
