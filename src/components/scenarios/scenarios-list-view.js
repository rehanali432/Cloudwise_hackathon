"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Check,
  Copy,
  ExternalLink,
  FolderKanban,
  GitCompareArrows,
  Pencil,
  RefreshCw,
  SlidersHorizontal,
  Trash2,
} from "lucide-react";
import { formatInr } from "@/lib/cost-engine";
import { formatIndianNumber } from "@/lib/utils";
import { useWorkload } from "@/components/providers/workload-provider";
import { AdminKeyInput } from "@/components/scenarios/admin-key-input";
import { PageHeader } from "@/components/layout/page-header";
import {
  Alert,
  Badge,
  Button,
  buttonVariants,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  CardSkeleton,
  StateBlock,
} from "@/components/ui";

export function ScenariosListView() {
  const router = useRouter();
  const { loadWorkloadIntoWorkspace } = useWorkload();

  const [scenarios, setScenarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorInfo, setErrorInfo] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [adminKey, setAdminKey] = useState("");
  const [deletingId, setDeletingId] = useState(null);
  const [copiedId, setCopiedId] = useState(null);

  const fetchScenarios = useCallback(async () => {
    try {
      const response = await fetch("/api/scenarios", { cache: "no-store" });
      const payload = await response.json();
      if (!response.ok) {
        return {
          scenarios: [],
          errorInfo: {
            message:
              payload?.error ||
              "Unable to load saved scenarios. Check database configuration on /about and click Retry.",
            code: payload?.code || "FETCH_ERROR",
          },
        };
      }
      return { scenarios: payload.scenarios || [], errorInfo: null };
    } catch {
      return {
        scenarios: [],
        errorInfo: {
          message:
            "Network failure while connecting to the scenarios API. Check your internet connection or local server and click Retry Connection.",
          code: "NETWORK_ERROR",
        },
      };
    }
  }, []);

  async function handleRefresh() {
    setLoading(true);
    setErrorInfo(null);
    const result = await fetchScenarios();
    setScenarios(result.scenarios);
    setErrorInfo(result.errorInfo);
    setLoading(false);
  }

  useEffect(() => {
    let active = true;
    fetchScenarios().then((result) => {
      if (!active) return;
      setScenarios(result.scenarios);
      setErrorInfo(result.errorInfo);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [fetchScenarios]);

  async function handleDelete(id) {
    setDeletingId(id);
    setErrorInfo(null);
    try {
      const response = await fetch(`/api/scenarios/${id}`, {
        method: "DELETE",
        headers: {
          "x-admin-key": adminKey.trim(),
        },
      });
      const payload = await response.json();
      if (!response.ok) {
        setErrorInfo({
          message:
            payload?.error ||
            "Failed to delete scenario. Verify your admin key matches CLOUDWISE_ADMIN_API_KEY and try again.",
          code: payload?.code || "DELETE_ERROR",
        });
        return;
      }
      setScenarios((prev) => prev.filter((item) => item.id !== id));
      setConfirmDeleteId(null);
      setAdminKey("");
    } catch {
      setErrorInfo({
        message:
          "Network error while deleting scenario. Check your connection and try again.",
        code: "NETWORK_ERROR",
      });
    } finally {
      setDeletingId(null);
    }
  }

  function handleLoadIntoAnalyzer(scenario) {
    loadWorkloadIntoWorkspace(scenario.workload, scenario.id);
    router.push("/analyzer");
  }

  async function handleCopyUrl(id) {
    const shareUrl = `${window.location.origin}/scenario/${id}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Ignore clipboard failures
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Scenarios"
        title="Saved Scenarios"
        description="Manage persistent workload scenarios stored in Supabase PostgreSQL, generate shareable URLs, or launch side-by-side comparisons."
        badge={`${scenarios.length} Saved`}
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={handleRefresh}
              disabled={loading}
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
              />
              <span>Refresh</span>
            </Button>
            {scenarios.length >= 2 ? (
              <Link
                href="/compare"
                className={buttonVariants({ variant: "outline", size: "sm" })}
              >
                <GitCompareArrows className="h-3.5 w-3.5" />
                <span>Compare Two</span>
              </Link>
            ) : null}
            <Link
              href="/analyzer"
              className={buttonVariants({ variant: "primary", size: "sm" })}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>New Scenario</span>
            </Link>
          </>
        }
      />

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2">
          <CardSkeleton lines={4} />
          <CardSkeleton lines={4} />
        </div>
      ) : errorInfo ? (
        <div className="space-y-4">
          <StateBlock
            variant="error"
            title={
              errorInfo.code === "SUPABASE_NOT_CONFIGURED"
                ? "Supabase Database Not Yet Configured"
                : "Database Connection Error"
            }
            description={errorInfo.message}
            actions={
              <>
                <Button variant="outline" size="sm" onClick={handleRefresh}>
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>Retry Connection</span>
                </Button>
                <Link
                  href="/analyzer"
                  className={buttonVariants({ variant: "primary", size: "sm" })}
                >
                  Continue in Analyzer
                </Link>
              </>
            }
          />
          {errorInfo.code === "SUPABASE_NOT_CONFIGURED" ? (
            <Alert variant="info" title="Setup Checklist">
              Configure <code>NEXT_PUBLIC_SUPABASE_URL</code> (or{" "}
              <code>SUPABASE_URL</code>) and server-only{" "}
              <code>SUPABASE_SERVICE_ROLE_KEY</code> in your environment and run{" "}
              <code>supabase/schema.sql</code> in the Supabase SQL Editor.
            </Alert>
          ) : null}
        </div>
      ) : scenarios.length === 0 ? (
        <StateBlock
          variant="empty"
          icon={FolderKanban}
          title="No Saved Scenarios Yet"
          description="Model a workload in the Analyzer and click Save Scenario to persist recommendations, cost breakdowns, and shareable URLs."
          actions={
            <Link
              href="/analyzer"
              className={buttonVariants({ variant: "primary", size: "sm" })}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Create First Scenario</span>
            </Link>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {scenarios.map((scenario) => {
            const { workload, summary } = scenario;
            const isConfirming = confirmDeleteId === scenario.id;

            return (
              <Card key={scenario.id} interactive className="flex flex-col">
                <CardHeader>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <CardTitle className="truncate">{workload.name}</CardTitle>
                      <CardDescription className="mt-1">
                        {formatIndianNumber(workload.users)} users · Peak{" "}
                        {formatIndianNumber(summary.peakRps)} req/s ·{" "}
                        {formatIndianNumber(workload.storageGb)} GB
                      </CardDescription>
                    </div>
                    <Badge variant="primary" className="shrink-0">
                      {summary.recommendedServiceModel}
                    </Badge>
                  </div>
                </CardHeader>

                <CardContent className="flex-1 space-y-2.5">
                  <dl className="grid grid-cols-2 gap-2 rounded-lg bg-slate-50 px-3 py-2.5 text-xs tabular-nums">
                    <div>
                      <dt className="text-[#64748B]">Deployment</dt>
                      <dd className="font-medium text-[#111827]">
                        {summary.recommendedDeploymentModel}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[#64748B]">SLA Breach</dt>
                      <dd className="font-medium text-[#111827]">
                        {summary.slaBreachHours}h / 24h
                      </dd>
                    </div>
                    <div className="col-span-2 border-t border-slate-200/80 pt-1.5">
                      <dt className="text-[#64748B]">
                        Cheapest (5 standard models)
                      </dt>
                      <dd className="font-semibold text-[#111827]">
                        {summary.cheapestOptionName} ·{" "}
                        {formatInr(summary.cheapestMonthlyCostInr)}/mo
                        {workload.dataResidency === "on-campus" &&
                        summary.cheapestOptionName !== "On-premise"
                          ? " (reference only)"
                          : ""}
                      </dd>
                    </div>
                  </dl>

                  {workload.notes ? (
                    <p className="line-clamp-2 text-xs leading-relaxed text-[#64748B]">
                      {workload.notes}
                    </p>
                  ) : null}
                </CardContent>

                <CardFooter className="flex-wrap gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/scenario/${scenario.id}`}
                      className={buttonVariants({
                        variant: "primary",
                        size: "sm",
                      })}
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      <span>Open</span>
                    </Link>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleLoadIntoAnalyzer(scenario)}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      <span>Edit</span>
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleCopyUrl(scenario.id)}
                    >
                      {copiedId === scenario.id ? (
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      <span>
                        {copiedId === scenario.id ? "Copied" : "Share"}
                      </span>
                    </Button>
                  </div>

                  {isConfirming ? (
                    <div className="flex w-full flex-col gap-2 pt-1 sm:w-auto sm:flex-row sm:items-center">
                      <AdminKeyInput
                        value={adminKey}
                        onChange={(e) => setAdminKey(e.target.value)}
                        placeholder="Admin key"
                        ariaLabel="Admin key to delete scenario"
                        className="w-full sm:w-44"
                        inputClassName="h-8 text-xs"
                      />
                      <div className="flex items-center gap-1.5">
                        <Button
                          variant="danger"
                          size="sm"
                          disabled={deletingId === scenario.id}
                          onClick={() => handleDelete(scenario.id)}
                        >
                          {deletingId === scenario.id ? "Deleting..." : "Confirm"}
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setConfirmDeleteId(null);
                            setAdminKey("");
                          }}
                        >
                          Cancel
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <Button
                      variant="ghost"
                      size="sm"
                      aria-label={`Delete ${workload.name}`}
                      onClick={() => {
                        setConfirmDeleteId(scenario.id);
                        setAdminKey("");
                      }}
                    >
                      <Trash2 className="h-3.5 w-3.5 text-red-600" />
                    </Button>
                  )}
                </CardFooter>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
