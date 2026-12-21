"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  Check,
  Palette,
  RefreshCw,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { COLOR_PALETTE_SWATCHES } from "@/lib/design-tokens";
import { CloudWiseLogo } from "@/components/brand/cloudwise-logo";
import {
  Alert,
  Badge,
  Button,
  buttonVariants,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardSkeleton,
  FieldGroup,
  Input,
  MetricTile,
  Select,
  StateBlock,
  Tabs,
  Textarea,
} from "@/components/ui";

const INTERACTION_STATES = ["empty", "loading", "success", "error"];

/**
 * Interactive P2 showcase verifying CloudWise visual identity, typography,
 * color contrast, reusable primitives, and responsive state blocks.
 */
export function DesignSystemShowcase() {
  const [sampleInput, setSampleInput] = useState("150");
  const [sampleTemplate, setSampleTemplate] = useState("college-erp");
  const [sampleNotes, setSampleNotes] = useState("");
  const [activeState, setActiveState] = useState("empty");
  const [inputError, setInputError] = useState("");

  function handleValidateSample(event) {
    event.preventDefault();
    const numeric = Number(sampleInput);
    if (!sampleInput.trim() || Number.isNaN(numeric) || numeric < 1) {
      setInputError("Enter a positive integer of 1 or more active users.");
      return;
    }
    setInputError("");
  }

  const tabs = [
    {
      id: "palette",
      label: "Color & Brand",
      badge: "8 tokens",
      content: (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {COLOR_PALETTE_SWATCHES.map((swatch) => (
              <Card key={swatch.name} className="overflow-hidden">
                <div
                  className="flex h-20 items-end justify-between border-b border-slate-200/80 p-3.5"
                  style={{ backgroundColor: swatch.hex }}
                >
                  <span
                    className={`font-mono text-xs font-semibold ${
                      swatch.darkText ? "text-[#111827]" : "text-white"
                    }`}
                  >
                    {swatch.hex}
                  </span>
                </div>
                <div className="p-4">
                  <p className="text-sm font-semibold text-[#111827]">
                    {swatch.name}
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] text-[#2563EB]">
                    {swatch.token}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-[#64748B]">
                    {swatch.usage}
                  </p>
                </div>
              </Card>
            ))}
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Semantic Status Alerts</CardTitle>
              <CardDescription>
                Accessible feedback patterns for system notices, validation, and operational warnings.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3 md:grid-cols-2">
              <Alert variant="info" title="Advisory Rule Context">
                Recommendations follow transparent workload and residency rules.
              </Alert>
              <Alert variant="success" title="Configuration Valid">
                Design tokens and layout primitives pass contrast guidelines.
              </Alert>
              <Alert variant="warning" title="Scale-Up Delay Notice">
                Elastic provisioning models a 1-hour warm-up window for new capacity.
              </Alert>
              <Alert variant="error" title="Validation Guardrail">
                Traffic arrays require non-negative numeric values across all 24 hours.
              </Alert>
            </CardContent>
          </Card>
        </div>
      ),
    },
    {
      id: "typography",
      label: "Typography & Cards",
      content: (
        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Geist Type Scale</CardTitle>
              <CardDescription>
                Clean geometric hierarchy paired with tabular figures for financial and capacity alignment.
              </CardDescription>
            </CardHeader>
            <CardContent className="divide-y divide-slate-100">
              <div className="py-3 first:pt-0">
                <p className="font-mono text-[11px] text-[#64748B]">
                  Display / H1 · 28px–36px Semibold
                </p>
                <p className="mt-1 text-2xl font-semibold tracking-tight text-[#111827] sm:text-3xl">
                  Cloud Advisory &amp; Elasticity Modeling
                </p>
              </div>
              <div className="py-3">
                <p className="font-mono text-[11px] text-[#64748B]">
                  Section Heading / H2 · 18px Semibold
                </p>
                <p className="mt-1 text-lg font-semibold tracking-tight text-[#111827]">
                  Service-Model &amp; Deployment Decision Matrix
                </p>
              </div>
              <div className="py-3">
                <p className="font-mono text-[11px] text-[#64748B]">
                  Body Copy · 14px Regular / 1.6 line-height
                </p>
                <p className="mt-1 text-sm leading-relaxed text-[#64748B]">
                  Clear narrative explanations ensure engineering and non-technical
                  reviewers can trace every recommendation back to explicit inputs.
                </p>
              </div>
              <div className="py-3 last:pb-0">
                <p className="font-mono text-[11px] text-[#64748B]">
                  Tabular Numerals · Geist Mono &amp; .tabular-nums
                </p>
                <p className="mt-1 font-mono text-sm font-medium tabular-nums text-[#111827]">
                  720 hrs/mo · 70% target utilization · 100 req/s baseline
                </p>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-4">
            <MetricTile
              tone="navy"
              label="Brand Surface Preview"
              value="Design v1"
              icon={Sparkles}
              badge={<Badge variant="cyanDark">Phase P2</Badge>}
              detail="High-contrast dark navy card variant for summary callouts."
            />
            <MetricTile
              label="Light Surface Preview"
              value="8 Tokens"
              icon={Palette}
              badge={<Badge variant="primary">WCAG AA</Badge>}
              detail="White card surface with hairline slate borders and tabular numerals."
            />
          </div>
        </div>
      ),
    },
    {
      id: "controls",
      label: "Controls & Forms",
      content: (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Buttons &amp; Classification Badges</CardTitle>
              <CardDescription>
                Consistent hover, active, and keyboard focus states across interactive surfaces.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2.5">
                <p className="text-xs font-semibold tracking-wider text-[#64748B] uppercase">
                  Button Variants
                </p>
                <div className="flex flex-wrap items-center gap-2.5">
                  <Button variant="primary">Primary Action</Button>
                  <Button variant="navy">Navy Action</Button>
                  <Button variant="secondary">Secondary</Button>
                  <Button variant="outline">Outline</Button>
                  <Button variant="ghost">Ghost</Button>
                  <Button variant="danger">Danger</Button>
                </div>
              </div>

              <div className="space-y-2.5">
                <p className="text-xs font-semibold tracking-wider text-[#64748B] uppercase">
                  Sizes
                </p>
                <div className="flex flex-wrap items-center gap-2.5">
                  <Button size="sm">Small</Button>
                  <Button size="md">Medium</Button>
                  <Button size="lg">Large</Button>
                </div>
              </div>

              <div className="space-y-2.5">
                <p className="text-xs font-semibold tracking-wider text-[#64748B] uppercase">
                  Semantic Badges
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="default">Neutral</Badge>
                  <Badge variant="primary">PaaS</Badge>
                  <Badge variant="navy">IaaS</Badge>
                  <Badge variant="cyan">Public Cloud</Badge>
                  <Badge variant="success">Recommended</Badge>
                  <Badge variant="warning">Scale Delay</Badge>
                  <Badge variant="error">SLA Breach</Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Accessible Form Pattern</CardTitle>
              <CardDescription>
                Interactive field validation preview demonstrating helper hints and error states.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleValidateSample} className="space-y-4">
                <FieldGroup
                  id="demo-users"
                  label="Expected Active Users"
                  required
                  hint="Try submitting 0 or a blank value to preview inline validation."
                  error={inputError}
                >
                  <Input
                    id="demo-users"
                    type="number"
                    value={sampleInput}
                    error={Boolean(inputError)}
                    onChange={(e) => {
                      setSampleInput(e.target.value);
                      if (inputError) setInputError("");
                    }}
                    placeholder="e.g. 250"
                  />
                </FieldGroup>

                <FieldGroup
                  id="demo-template"
                  label="Traffic Curve Preset"
                  hint="Select presets will populate hourly workload shapes in Phase 4."
                >
                  <Select
                    id="demo-template"
                    value={sampleTemplate}
                    onChange={(e) => setSampleTemplate(e.target.value)}
                  >
                    <option value="college-erp">College ERP</option>
                    <option value="food-delivery">Food Delivery</option>
                    <option value="steady-saas">Steady Enterprise</option>
                  </Select>
                </FieldGroup>

                <FieldGroup id="demo-notes" label="Architecture Notes">
                  <Textarea
                    id="demo-notes"
                    rows={2}
                    value={sampleNotes}
                    onChange={(e) => setSampleNotes(e.target.value)}
                    placeholder="Optional compliance or residency context..."
                  />
                </FieldGroup>

                <div className="flex items-center justify-end gap-2.5 pt-1">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setSampleInput("150");
                      setSampleTemplate("college-erp");
                      setSampleNotes("");
                      setInputError("");
                    }}
                  >
                    Reset
                  </Button>
                  <Button type="submit" size="sm">
                    <Check className="h-3.5 w-3.5" />
                    Validate Input
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      ),
    },
    {
      id: "states",
      label: "System States",
      content: (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-[#64748B]">
              Toggle between standardized system states used across async database and simulation views.
            </p>
            <div className="flex flex-wrap gap-1.5">
              {INTERACTION_STATES.map((stateKey) => (
                <Button
                  key={stateKey}
                  size="sm"
                  variant={activeState === stateKey ? "navy" : "outline"}
                  onClick={() => setActiveState(stateKey)}
                  className="capitalize"
                >
                  {stateKey}
                </Button>
              ))}
            </div>
          </div>

          {activeState === "loading" ? (
            <div className="grid gap-4 md:grid-cols-2">
              <StateBlock
                variant="loading"
                title="Running Simulation State"
                description="Consistent spinner, calm border, and clear status messaging while async work completes."
              />
              <CardSkeleton lines={4} />
            </div>
          ) : (
            <StateBlock
              variant={activeState}
              title={
                activeState === "empty"
                  ? "No Workload Scenarios Yet"
                  : activeState === "success"
                    ? "Scenario Persisted Successfully"
                    : "Database Connection Unavailable"
              }
              description={
                activeState === "empty"
                  ? "Empty states guide users directly to their next action without placeholder metrics."
                  : activeState === "success"
                    ? "Success confirmations provide crisp visual clarity and follow-up navigation."
                    : "Error states surface actionable recovery options when external checks fail."
              }
              actions={
                activeState === "error" ? (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setActiveState("loading")}
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Retry Preview
                  </Button>
                ) : (
                  <Link
                    href="/dashboard"
                    className={buttonVariants({ variant: "primary", size: "sm" })}
                  >
                    Open Dashboard Shell
                  </Link>
                )
              }
            />
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-8">
      {/* Phase 2 Identity Hero Surface */}
      <section className="overflow-hidden rounded-2xl border border-slate-800 bg-[#0B1020] p-6 text-white shadow-sm sm:p-8 lg:p-10">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl space-y-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <Badge variant="cyanDark">
                <ShieldCheck className="h-3.5 w-3.5" />
                Phase 2 · Brand Identity &amp; Design System
              </Badge>
              <Badge variant="navy" className="font-mono">
                PS-2 · ABES Cloud 2026
              </Badge>
            </div>

            <CloudWiseLogo
              tone="dark"
              subtitle="Cloud Service-Model, Deployment & Cost Advisory"
            />

            <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-4xl">
              Precision Cloud Advisory Design System
            </h1>

            <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
              Built for clear architectural decisions, transparent monthly cost
              comparisons, and 24-hour elasticity visualization across desktop,
              tablet, and mobile layouts.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/dashboard"
                className={buttonVariants({ variant: "primary", size: "md" })}
              >
                <span>Explore Workspace Shell</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/how-we-decide"
                className="inline-flex h-9.5 items-center justify-center gap-2 rounded-lg border border-slate-700 bg-[#111A2E] px-4 text-sm font-medium text-slate-100 transition-colors hover:border-slate-500 hover:bg-slate-800"
              >
                Inspect Route Shells
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:w-80 lg:shrink-0">
            <div className="rounded-xl border border-white/10 bg-[#111A2E] p-4">
              <p className="text-[11px] font-medium tracking-wide text-slate-400 uppercase">
                Primary Dark
              </p>
              <p className="mt-1.5 font-mono text-sm font-semibold text-white">
                #0B1020
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#111A2E] p-4">
              <p className="text-[11px] font-medium tracking-wide text-slate-400 uppercase">
                Electric Accent
              </p>
              <p className="mt-1.5 font-mono text-sm font-semibold text-[#4F8CFF]">
                #4F8CFF
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#111A2E] p-4">
              <p className="text-[11px] font-medium tracking-wide text-slate-400 uppercase">
                Telemetry Cyan
              </p>
              <p className="mt-1.5 font-mono text-sm font-semibold text-[#22D3EE]">
                #22D3EE
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#111A2E] p-4">
              <p className="text-[11px] font-medium tracking-wide text-slate-400 uppercase">
                Canvas Light
              </p>
              <p className="mt-1.5 font-mono text-sm font-semibold text-slate-200">
                #F6F8FC
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Component & Token Inspector */}
      <Tabs items={tabs} defaultValue="palette" />
    </div>
  );
}
