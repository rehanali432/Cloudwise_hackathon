"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  Check,
  Palette,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import { COLOR_PALETTE_SWATCHES } from "@/lib/design-tokens";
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

const HERO_TOKEN_ROWS = [
  { label: "Deep Navy", role: "Navigation rail & dark surfaces", hex: "#0B1020", border: "border-white/25" },
  { label: "Electric Blue", role: "Brand accent & focus rings", hex: "#4F8CFF", border: "border-[#4F8CFF]/50" },
  { label: "Telemetry Cyan", role: "Active icons & chart highlights", hex: "#22D3EE", border: "border-[#22D3EE]/50" },
  { label: "Canvas Light", role: "Primary workspace background", hex: "#F6F8FC", border: "border-white/30" },
];

const BREAKPOINT_SPECS = [
  { range: "< 640px (Mobile)", shell: "Slide-over drawer + compact action bar", spacing: "16px outer · 20px card" },
  { range: "640px – 1023px (Tablet)", shell: "Drawer menu (no nav crowding) + 2-col grids", spacing: "24px outer · 24px card" },
  { range: "≥ 1024px (Desktop)", shell: "256px Deep Navy rail + max-w-7xl workspace", spacing: "32px outer · 24px card" },
];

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
  const [validationMessage, setValidationMessage] = useState("");

  function handleValidateSample(event) {
    event.preventDefault();
    const numeric = Number(sampleInput);
    if (!sampleInput.trim() || !Number.isInteger(numeric) || numeric < 1) {
      setValidationMessage("");
      setInputError("Enter a whole number of 1 or more active users.");
      return;
    }
    setInputError("");
    setValidationMessage(
      `Validation passed: ${numeric} active users (${sampleTemplate}).`
    );
  }

  function handleResetSample() {
    setSampleInput("150");
    setSampleTemplate("college-erp");
    setSampleNotes("");
    setInputError("");
    setValidationMessage("");
  }

  const tabs = [
    {
      id: "palette",
      label: "Color & Tokens",
      badge: "8",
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
                Consistent feedback surfaces for advisory context, validation, and operational guardrails.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3 md:grid-cols-2">
              <Alert variant="info" title="Advisory Rule Context">
                Recommendations follow transparent workload and residency rules.
              </Alert>
              <Alert variant="success" title="Configuration Valid">
                Design tokens and layout primitives meet WCAG AA contrast targets.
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
      label: "Typography & Layout",
      content: (
        <div className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Geist Type Scale</CardTitle>
                <CardDescription>
                  Tight tracking on headings paired with tabular figures for financial and capacity alignment.
                </CardDescription>
              </CardHeader>
              <CardContent className="divide-y divide-slate-100">
                <div className="py-3.5 first:pt-0">
                  <p className="font-mono text-[11px] text-[#64748B]">
                    Display / H1 · 26px–36px Semibold · -0.02em
                  </p>
                  <p className="mt-1 text-2xl font-semibold tracking-tight text-[#111827] sm:text-3xl">
                    Cloud Advisory &amp; Elasticity Modeling
                  </p>
                </div>
                <div className="py-3.5">
                  <p className="font-mono text-[11px] text-[#64748B]">
                    Section Heading / H2 · 18px Semibold
                  </p>
                  <p className="mt-1 text-lg font-semibold tracking-tight text-[#111827]">
                    Service-Model &amp; Deployment Decision Matrix
                  </p>
                </div>
                <div className="py-3.5">
                  <p className="font-mono text-[11px] text-[#64748B]">
                    Body Copy · 14px Regular · 1.6 line-height
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-[#64748B]">
                    Clear explanations ensure reviewers can trace every recommendation
                    back to explicit workload inputs and rate-card rules.
                  </p>
                </div>
                <div className="py-3.5 last:pb-0">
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
                label="Dark Surface Variant"
                value="v1.0"
                icon={Sparkles}
                badge={<Badge variant="cyanDark">Phase P2</Badge>}
                detail="High-contrast Deep Navy summary card for primary advisory callouts."
              />
              <MetricTile
                label="Light Surface Variant"
                value="8 Tokens"
                icon={Palette}
                badge={<Badge variant="primary">WCAG AA</Badge>}
                detail="White card surface with hairline borders and aligned tabular numerals."
              />
            </div>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Responsive Shell Behavior</CardTitle>
              <CardDescription>
                Breakpoint rules preventing horizontal overflow and tablet header crowding.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="divide-y divide-slate-100 rounded-lg border border-slate-200/80">
                {BREAKPOINT_SPECS.map((row) => (
                  <div
                    key={row.range}
                    className="grid gap-1 px-4 py-3 text-xs sm:grid-cols-3 sm:items-center sm:gap-4"
                  >
                    <span className="font-mono font-semibold text-[#111827]">
                      {row.range}
                    </span>
                    <span className="text-[#475569]">{row.shell}</span>
                    <span className="font-mono text-[#64748B] sm:text-right">
                      {row.spacing}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      ),
    },
    {
      id: "controls",
      label: "Components & Forms",
      content: (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Buttons &amp; Classification Badges</CardTitle>
              <CardDescription>
                Unified height scale, tactile press transitions, and keyboard focus outlines.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2.5">
                <p className="text-xs font-semibold tracking-wider text-[#64748B] uppercase">
                  Button Variants
                </p>
                <div className="flex flex-wrap items-center gap-2.5">
                  <Button variant="primary">Primary</Button>
                  <Button variant="navy">Navy</Button>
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
                  <Button size="sm">Small (32px)</Button>
                  <Button size="md">Medium (38px)</Button>
                  <Button size="lg">Large (44px)</Button>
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
                Live input, select, and inline validation feedback across error and valid states.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleValidateSample} className="space-y-4">
                <FieldGroup
                  id="demo-users"
                  label="Expected Active Users"
                  required
                  hint="Enter 0 or leave blank to preview error state; submit a positive integer for confirmation."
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
                      if (validationMessage) setValidationMessage("");
                    }}
                    placeholder="e.g. 250"
                  />
                </FieldGroup>

                <FieldGroup
                  id="demo-template"
                  label="Traffic Curve Preset"
                  hint="Presets populate 24-hour request-per-second curves in Phase 4."
                >
                  <Select
                    id="demo-template"
                    value={sampleTemplate}
                    onChange={(e) => {
                      setSampleTemplate(e.target.value);
                      if (validationMessage) setValidationMessage("");
                    }}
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

                {validationMessage ? (
                  <Alert variant="success">{validationMessage}</Alert>
                ) : null}

                <div className="flex items-center justify-end gap-2.5 pt-1">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleResetSample}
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
              Standardized state blocks shared across database operations and simulation views.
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
                    Open Console Shell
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
      {/* Phase 2 Design Specification Header */}
      <section className="overflow-hidden rounded-2xl border border-slate-800 bg-[#0B1020] p-6 text-white shadow-sm sm:p-8 lg:p-10">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="space-y-4 lg:col-span-7">
            <p className="font-mono text-xs font-medium tracking-wider text-[#22D3EE] uppercase">
              Design System · Phase 2 Specification
            </p>

            <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-4xl">
              CloudWise Interface Architecture
            </h1>

            <p className="max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
              A restrained, high-contrast visual system crafted for cloud model
              recommendations, transparent monthly cost analysis, and 24-hour
              elasticity simulation.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/dashboard"
                className={buttonVariants({ variant: "primary", size: "md" })}
              >
                <span>Explore Console Shell</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/analyzer"
                className="inline-flex h-9.5 items-center justify-center gap-2 rounded-lg border border-slate-700 bg-[#111A2E] px-4 text-sm font-medium text-slate-100 transition-colors hover:border-slate-500 hover:bg-slate-800"
              >
                Inspect Analyzer Shell
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="divide-y divide-white/10 rounded-xl border border-white/10 bg-[#111A2E]">
              {HERO_TOKEN_ROWS.map((row) => (
                <div
                  key={row.label}
                  className="flex items-center justify-between gap-4 px-4 py-3"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className={`h-4 w-4 shrink-0 rounded-full border ${row.border}`}
                      style={{ backgroundColor: row.hex }}
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-medium text-white">
                        {row.label}
                      </p>
                      <p className="truncate text-[11px] text-slate-400">
                        {row.role}
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 font-mono text-xs text-slate-300">
                    {row.hex}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Component & Token Inspector */}
      <Tabs items={tabs} defaultValue="palette" />
    </div>
  );
}
