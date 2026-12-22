"use client";

import Link from "next/link";
import { useState } from "react";
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  Compass,
  IndianRupee,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { cn, formatIndianNumber } from "@/lib/utils";
import { ANCILLARY_RATES, SAAS_PRICING } from "@/lib/rate-card";
import {
  formatHourLabel,
  getDefaultWorkload,
  getTemplateById,
  summarizeTraffic,
  validateWorkload,
  WORKLOAD_TEMPLATES,
} from "@/lib/workload";
import { useWorkload } from "@/components/providers/workload-provider";
import { SaveScenarioButton } from "@/components/scenarios/save-scenario-button";
import { PageHeader } from "@/components/layout/page-header";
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
  FieldGroup,
  Input,
  Select,
  Textarea,
} from "@/components/ui";
import { TrafficCurveChart } from "./traffic-curve-chart";
import { NaturalLanguageWorkloadAssistant } from "./nl-workload-assistant";

function OptionCard({ selected, title, description, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={cn(
        "flex w-full flex-col rounded-xl border p-3.5 text-left transition-all duration-150 cursor-pointer",
        selected
          ? "border-[#2563EB] bg-blue-50/60 ring-1 ring-[#4F8CFF]/40"
          : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/60"
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-semibold text-[#111827]">{title}</span>
        <span
          className={cn(
            "h-2.5 w-2.5 rounded-full border",
            selected
              ? "border-[#2563EB] bg-[#2563EB]"
              : "border-slate-300 bg-white"
          )}
          aria-hidden="true"
        />
      </div>
      <p className="mt-1 text-xs leading-relaxed text-[#64748B]">{description}</p>
    </button>
  );
}

export function WorkloadAnalyzer() {
  const {
    draftWorkload,
    analyzedWorkload,
    updateDraft,
    startNewWorkloadDraft,
    commitAnalyzedWorkload,
  } = useWorkload();

  const [validationState, setValidationState] = useState({
    errors: {},
    hourlyErrors: {},
    submitted: false,
  });

  const form = draftWorkload;
  const trafficSummary = summarizeTraffic(form.hourlyTraffic);

  function setField(key, value) {
    updateDraft({ ...form, [key]: value });
    if (validationState.errors[key]) {
      setValidationState((prev) => {
        const nextErrors = { ...prev.errors };
        delete nextErrors[key];
        return { ...prev, errors: nextErrors };
      });
    }
  }

  function applyTemplate(templateId) {
    const tpl = getTemplateById(templateId);
    if (!tpl) return;
    startNewWorkloadDraft({
      ...tpl.workload,
      hourlyTraffic: [...tpl.workload.hourlyTraffic],
    });
    setValidationState({ errors: {}, hourlyErrors: {}, submitted: false });
  }

  function updateHourValue(hour, rawValue) {
    const nextHours = [...form.hourlyTraffic];
    nextHours[hour] = rawValue === "" ? "" : Number(rawValue);
    updateDraft({ ...form, templateId: "custom", hourlyTraffic: nextHours });

    if (
      validationState.hourlyErrors[hour] ||
      validationState.errors.hourlyTraffic
    ) {
      setValidationState((prev) => {
        const nextHourlyErrors = { ...prev.hourlyErrors };
        delete nextHourlyErrors[hour];
        const nextErrors = { ...prev.errors };
        if (Object.keys(nextHourlyErrors).length === 0) {
          delete nextErrors.hourlyTraffic;
        }
        return { ...prev, errors: nextErrors, hourlyErrors: nextHourlyErrors };
      });
    }
  }

  function scaleTraffic(factor) {
    const nextHours = form.hourlyTraffic.map((val) => {
      const numeric = Number(val);
      if (!Number.isFinite(numeric) || numeric < 0) return 0;
      return Math.round(numeric * factor);
    });
    updateDraft({ ...form, templateId: "custom", hourlyTraffic: nextHours });
  }

  function setFlatTraffic(baseline) {
    updateDraft({
      ...form,
      templateId: "custom",
      hourlyTraffic: Array.from({ length: 24 }, () => baseline),
    });
    setValidationState((prev) => {
      const nextErrors = { ...prev.errors };
      delete nextErrors.hourlyTraffic;
      return { ...prev, errors: nextErrors, hourlyErrors: {} };
    });
  }

  function handleReset() {
    startNewWorkloadDraft(getDefaultWorkload());
    setValidationState({ errors: {}, hourlyErrors: {}, submitted: false });
  }

  function handleAnalyzeSubmit(event) {
    event.preventDefault();
    const result = validateWorkload(form);
    if (!result.valid) {
      setValidationState({
        errors: result.errors,
        hourlyErrors: result.hourlyErrors,
        submitted: false,
      });
      return;
    }

    commitAnalyzedWorkload(result.normalized);
    setValidationState({
      errors: {},
      hourlyErrors: {},
      submitted: true,
    });
  }

  const hasAnyError = Object.keys(validationState.errors).length > 0;
  const activeTemplate = getTemplateById(form.templateId);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Advisory & Modeling"
        title="Workload Analyzer"
        description="Configure active users, 24-hour request-per-second demand, storage, egress, and operational constraints to prepare cloud recommendations and simulations."
        badge="24h Traffic Editor"
        actions={
          <Button variant="outline" size="sm" onClick={handleReset}>
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset Defaults</span>
          </Button>
        }
      />

      <form onSubmit={handleAnalyzeSubmit} noValidate>
        <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
          {/* Left Form & Editor Column */}
          <div className="space-y-6 lg:col-span-8">
            {hasAnyError ? (
              <Alert variant="error" title="Input validation failed">
                {Object.values(validationState.errors).join(" ")} Correct the
                highlighted fields below and click &ldquo;Analyze &amp; Prepare
                Results&rdquo; again.
              </Alert>
            ) : null}

            <NaturalLanguageWorkloadAssistant
              onApplyWorkload={(parsedWorkload) => {
                startNewWorkloadDraft(parsedWorkload);
                setValidationState({
                  errors: {},
                  hourlyErrors: {},
                  submitted: false,
                });
              }}
            />

            {/* Workload Templates */}
            <Card>
              <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <CardTitle>Workload Templates</CardTitle>
                    <CardDescription>
                      Load realistic 24-hour traffic shapes and architectural presets, then customize any value.
                    </CardDescription>
                  </div>
                  <Badge variant="outline" className="font-mono">
                    {activeTemplate ? activeTemplate.name : "Custom Profile"}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {WORKLOAD_TEMPLATES.map((tpl) => {
                  const isSelected = form.templateId === tpl.id;
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => applyTemplate(tpl.id)}
                      className={cn(
                        "flex flex-col rounded-xl border p-3.5 text-left transition-all duration-150 cursor-pointer",
                        isSelected
                          ? "border-[#2563EB] bg-blue-50/70 ring-1 ring-[#4F8CFF]/40"
                          : "border-slate-200 bg-slate-50/50 hover:border-slate-300 hover:bg-white"
                      )}
                    >
                      <span className="text-xs font-medium text-[#2563EB]">
                        {tpl.category}
                      </span>
                      <span className="mt-1 text-sm font-semibold text-[#111827]">
                        {tpl.name}
                      </span>
                      <span className="mt-1 text-xs leading-relaxed text-[#64748B]">
                        {tpl.description}
                      </span>
                    </button>
                  );
                })}
              </CardContent>
            </Card>

            {/* Core Scale & Resource Inputs */}
            <Card>
              <CardHeader>
                <CardTitle>Scale &amp; Resource Requirements</CardTitle>
                <CardDescription>
                  Core monthly dimensions feeding SaaS user licensing, storage, and data transfer estimates.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <FieldGroup
                  id="workload-name"
                  label="Scenario Name"
                  required
                  hint="Descriptive title used when saving and comparing scenarios."
                  error={validationState.errors.name}
                >
                  <Input
                    id="workload-name"
                    type="text"
                    value={form.name}
                    error={Boolean(validationState.errors.name)}
                    onChange={(e) => setField("name", e.target.value)}
                    placeholder="e.g. College ERP Portal"
                  />
                </FieldGroup>

                <div className="grid gap-4 sm:grid-cols-3">
                  <FieldGroup
                    id="workload-users"
                    label="Number of Users"
                    required
                    hint={`Drives per-user SaaS billing (₹${SAAS_PRICING.monthlyPerUserInr}/user/month).`}
                    error={validationState.errors.users}
                  >
                    <Input
                      id="workload-users"
                      type="number"
                      min={1}
                      step={1}
                      value={form.users}
                      error={Boolean(validationState.errors.users)}
                      onChange={(e) =>
                        setField(
                          "users",
                          e.target.value === "" ? "" : Number(e.target.value)
                        )
                      }
                      placeholder="1200"
                    />
                  </FieldGroup>

                  <FieldGroup
                    id="workload-storage"
                    label="Storage Requirement (GB)"
                    required
                    hint={`Billed at ₹${ANCILLARY_RATES.storagePerGbMonthlyInr} per GB per month across models.`}
                    error={validationState.errors.storageGb}
                  >
                    <Input
                      id="workload-storage"
                      type="number"
                      min={0}
                      step="any"
                      value={form.storageGb}
                      error={Boolean(validationState.errors.storageGb)}
                      onChange={(e) =>
                        setField(
                          "storageGb",
                          e.target.value === "" ? "" : Number(e.target.value)
                        )
                      }
                      placeholder="250"
                    />
                  </FieldGroup>

                  <FieldGroup
                    id="workload-transfer"
                    label="Monthly Data Out (GB)"
                    required
                    hint={`Outbound bandwidth billed at ₹${ANCILLARY_RATES.dataTransferPerGbInr} per GB.`}
                    error={validationState.errors.dataTransferOutGb}
                  >
                    <Input
                      id="workload-transfer"
                      type="number"
                      min={0}
                      step="any"
                      value={form.dataTransferOutGb}
                      error={Boolean(validationState.errors.dataTransferOutGb)}
                      onChange={(e) =>
                        setField(
                          "dataTransferOutGb",
                          e.target.value === "" ? "" : Number(e.target.value)
                        )
                      }
                      placeholder="400"
                    />
                  </FieldGroup>
                </div>

                <FieldGroup
                  id="workload-notes"
                  label="Architecture Context (Optional)"
                  hint="Optional context shown on saved and shared scenario pages."
                >
                  <Textarea
                    id="workload-notes"
                    rows={2}
                    value={form.notes}
                    onChange={(e) => setField("notes", e.target.value)}
                    placeholder="Key workload assumptions, peak events, or institutional policies..."
                  />
                </FieldGroup>
              </CardContent>
            </Card>

            {/* Operational & Governance Questions */}
            <Card>
              <CardHeader>
                <CardTitle>Architecture &amp; Governance Constraints</CardTitle>
                <CardDescription>
                  Explicit operational signals used by the explainable service-model and deployment-model rule engines.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="space-y-2">
                  <p className="text-[13px] font-medium text-[#111827]">
                    1. Are you building/deploying an application or using ready-made software?
                  </p>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <OptionCard
                      selected={form.applicationMode === "custom-app"}
                      title="Custom Application"
                      description="Developing, deploying, or hosting custom application code, APIs, or services."
                      onClick={() => setField("applicationMode", "custom-app")}
                    />
                    <OptionCard
                      selected={form.applicationMode === "ready-made"}
                      title="Ready-Made Software"
                      description="Adopting turnkey off-the-shelf software without building or deploying code."
                      onClick={() => setField("applicationMode", "ready-made")}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-[13px] font-medium text-[#111827]">
                    2. Is OS-level control or custom infrastructure tuning required?
                  </p>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <OptionCard
                      selected={form.osControlRequired === false}
                      title="No OS Control Needed"
                      description="Managed runtime or platform abstraction is preferred over VM administration."
                      onClick={() => setField("osControlRequired", false)}
                    />
                    <OptionCard
                      selected={form.osControlRequired === true}
                      title="OS-Level Control Required"
                      description="Needs root SSH, custom OS packages, kernel tuning, or infrastructure control."
                      onClick={() => setField("osControlRequired", true)}
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <FieldGroup
                    id="workload-residency"
                    label="3. Campus Data & Residency Policy"
                    hint="Determines whether Public, Private, or Hybrid cloud fits best."
                  >
                    <Select
                      id="workload-residency"
                      value={form.dataResidency}
                      onChange={(e) => setField("dataResidency", e.target.value)}
                    >
                      <option value="no-restriction">
                        No residency restriction (Public Cloud permitted)
                      </option>
                      <option value="on-campus">
                        Data &amp; compute must remain on campus
                      </option>
                      <option value="hybrid-split">
                        Sensitive data on campus + public burst scaling
                      </option>
                    </Select>
                  </FieldGroup>

                  <FieldGroup
                    id="workload-scope"
                    label="4. Institutional Infrastructure Scope"
                    hint="Community Cloud applies only when shared across multiple partner institutions."
                  >
                    <Select
                      id="workload-scope"
                      value={form.institutionScope}
                      onChange={(e) =>
                        setField("institutionScope", e.target.value)
                      }
                    >
                      <option value="single">
                        Single institution / organization
                      </option>
                      <option value="multi-institution">
                        Shared across multiple institutions
                      </option>
                    </Select>
                  </FieldGroup>
                </div>
              </CardContent>
            </Card>

            {/* 24-Hour Traffic Editor */}
            <Card>
              <CardHeader>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <CardTitle>24-Hour Traffic Curve (req/s)</CardTitle>
                    <CardDescription>
                      Edit each hourly request rate manually or scale the curve to test burst resilience.
                    </CardDescription>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => scaleTraffic(0.5)}
                    >
                      ×0.5
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => scaleTraffic(1.5)}
                    >
                      ×1.5
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setFlatTraffic(50)}
                    >
                      Flat 50
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setFlatTraffic(0)}
                    >
                      Zero
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-5">
                {validationState.errors.hourlyTraffic ? (
                  <Alert variant="error">
                    {validationState.errors.hourlyTraffic}
                  </Alert>
                ) : null}

                <div className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-3 sm:p-4">
                  <TrafficCurveChart hourlyTraffic={form.hourlyTraffic} />
                </div>

                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 md:grid-cols-6 xl:grid-cols-8">
                  {form.hourlyTraffic.map((value, hour) => {
                    const hourErr = validationState.hourlyErrors[hour];
                    return (
                      <div key={hour} className="space-y-1">
                        <label
                          htmlFor={`hour-${hour}`}
                          className="block font-mono text-[11px] font-medium text-[#64748B]"
                        >
                          {formatHourLabel(hour)}
                        </label>
                        <input
                          id={`hour-${hour}`}
                          type="number"
                          min={0}
                          step="any"
                          value={value}
                          aria-invalid={hourErr ? "true" : undefined}
                          onChange={(e) => updateHourValue(hour, e.target.value)}
                          className={cn(
                            "w-full rounded-lg border bg-white px-2.5 py-1.5 font-mono text-xs tabular-nums text-[#111827] transition-colors focus:outline-none focus:ring-2",
                            hourErr
                              ? "border-[#DC2626] focus:border-[#DC2626] focus:ring-red-500/20"
                              : "border-slate-200 focus:border-[#4F8CFF] focus:ring-[#4F8CFF]/20"
                          )}
                        />
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Summary & Action Column */}
          <div className="space-y-5 lg:col-span-4 lg:sticky lg:top-20">
            <Card tone="navy">
              <CardHeader className="border-b border-white/10">
                <div className="flex items-center justify-between gap-2">
                  <CardTitle className="text-white">Workload Summary</CardTitle>
                  <Badge variant="cyanDark" className="font-mono">
                    Live Input
                  </Badge>
                </div>
                <CardDescription className="text-slate-400">
                  Derived strictly from your active form entries.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 pt-5">
                <dl className="divide-y divide-white/10 text-xs">
                  <div className="flex items-center justify-between py-2 first:pt-0">
                    <dt className="text-slate-400">Peak Demand</dt>
                    <dd className="font-semibold tabular-nums text-white">
                      {formatIndianNumber(trafficSummary.peakRps)} req/s @{" "}
                      {formatHourLabel(trafficSummary.peakHour)}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between py-2">
                    <dt className="text-slate-400">24h Average</dt>
                    <dd className="font-semibold tabular-nums text-slate-200">
                      {formatIndianNumber(trafficSummary.averageRps, 1)} req/s
                    </dd>
                  </div>
                  <div className="flex items-center justify-between py-2">
                    <dt className="text-slate-400">Burst Ratio (Peak/Avg)</dt>
                    <dd className="font-semibold tabular-nums text-[#93C5FD]">
                      {trafficSummary.peakToAverageRatio.toFixed(2)}×
                    </dd>
                  </div>
                  <div className="flex items-center justify-between py-2">
                    <dt className="text-slate-400">Active Users</dt>
                    <dd className="font-semibold tabular-nums text-white">
                      {Number.isFinite(Number(form.users))
                        ? formatIndianNumber(form.users)
                        : "—"}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between py-2">
                    <dt className="text-slate-400">Storage / Transfer Out</dt>
                    <dd className="font-semibold tabular-nums text-slate-200">
                      {Number.isFinite(Number(form.storageGb))
                        ? formatIndianNumber(form.storageGb)
                        : "—"}{" "}
                      GB /{" "}
                      {Number.isFinite(Number(form.dataTransferOutGb))
                        ? formatIndianNumber(form.dataTransferOutGb)
                        : "—"}{" "}
                      GB
                    </dd>
                  </div>
                  <div className="flex items-center justify-between py-2">
                    <dt className="text-slate-400">Scope &amp; Residency</dt>
                    <dd className="text-right font-medium text-slate-200">
                      {form.applicationMode === "ready-made"
                        ? "Ready-Made"
                        : "Custom"}{" "}
                      · {form.osControlRequired ? "OS Control" : "Managed"} ·{" "}
                      {form.dataResidency === "on-campus"
                        ? "On-Campus"
                        : form.dataResidency === "hybrid-split"
                          ? "Hybrid"
                          : "Public"}
                      {form.institutionScope === "multi-institution"
                        ? " · Shared"
                        : ""}
                    </dd>
                  </div>
                </dl>

                <Button type="submit" size="lg" className="w-full">
                  <Sparkles className="h-4 w-4" />
                  <span>Analyze &amp; Prepare Results</span>
                </Button>

                <div className="border-t border-white/10 pt-3">
                  <SaveScenarioButton workload={form} />
                </div>
              </CardContent>
            </Card>

            {validationState.submitted || analyzedWorkload ? (
              <Card className="border-emerald-200 bg-emerald-50/40">
                <CardHeader>
                  <div className="flex items-center gap-2 text-emerald-700">
                    <CheckCircle2 className="h-4.5 w-4.5" />
                    <CardTitle className="text-emerald-950">
                      Workload Ready for Advisory
                    </CardTitle>
                  </div>
                  <CardDescription className="text-emerald-900/80">
                    <span className="font-medium">
                      {(analyzedWorkload || form).name}
                    </span>{" "}
                    validated cleanly and saved to active session context.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                  <Link
                    href="/results"
                    className={cn(
                      buttonVariants({ variant: "primary", size: "sm" }),
                      "w-full justify-between"
                    )}
                  >
                    <span className="flex items-center gap-2">
                      <Compass className="h-3.5 w-3.5" />
                      <span>Cloud Recommendations</span>
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    href="/costs"
                    className={cn(
                      buttonVariants({ variant: "outline", size: "sm" }),
                      "w-full justify-between"
                    )}
                  >
                    <span className="flex items-center gap-2">
                      <IndianRupee className="h-3.5 w-3.5 text-[#2563EB]" />
                      <span>Monthly Cost Comparison</span>
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    href="/simulator"
                    className={cn(
                      buttonVariants({ variant: "outline", size: "sm" }),
                      "w-full justify-between"
                    )}
                  >
                    <span className="flex items-center gap-2">
                      <Activity className="h-3.5 w-3.5 text-[#2563EB]" />
                      <span>24h Elasticity Simulator</span>
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </CardContent>
              </Card>
            ) : null}
          </div>
        </div>
      </form>
    </div>
  );
}
