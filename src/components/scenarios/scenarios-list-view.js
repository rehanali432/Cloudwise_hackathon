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
import { useWorkload } from "@/components/providers/workload-provider";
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
            message: payload?.error || "Unable to load saved scenarios.",
            code: payload?.code || "FETCH_ERROR",
          },
        };
      }
      return { scenarios: payload.scenarios || [], errorInfo: null };
    } catch {
      return {
        scenarios: [],
        errorInfo: {
          message: "Network failure while connecting to the scenarios API.",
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
    try {
      const response = await fetch(`/api/scenarios/${id}`, {
        method: "DELETE",
      });
      const payload = await response.json();
      if (!response.ok) {
        setErrorInfo({
          message: payload?.error || "Failed to delete scenario.",
          code: payload?.code || "DELETE_ERROR",
        });
        return;
      }
      setScenarios((prev) => prev.filter((item) => item.id !== id));
      setConfirmDeleteId(null);
    } catch {
      setErrorInfo({
        message: "Network error while deleting scenario.",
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
              Configure <code>NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
              <code>SUPABASE_SERVICE_ROLE_KEY</code> (or{" "}
              <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code>) in your environment and
              run <code>supabase/schema.sql</code> in the Supabase SQL Editor.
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
                        {workload.users.toLocaleString("en-IN")} users · Peak{" "}
                        {summary.peakRps} req/s · {workload.storageGb} GB
                      </CardDescription>
                    </div>
                    <Badge variant="primary" className="shrink-0">
                      {summary.recommendedServiceModel}
                    </Badge>
                  </div>
                </CardHeader>

                <CardContent className="flex-1 space-y-3">
                  <div className="flex flex-wrap gap-1.5">
                    <Badge variant="outline">
                      {summary.recommendedDeploymentModel}
                    </Badge>
                    <Badge variant="success">
                      Cheapest: {summary.cheapestOptionName} (
                      {formatInr(summary.cheapestMonthlyCostInr)}/mo)
                    </Badge>
                    <Badge
                      variant={
                        summary.slaBreachHours > 0 ? "warning" : "default"
                      }
                    >
                      SLA Breaches: {summary.slaBreachHours}h
                    </Badge>
                  </div>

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
                        onClick={() => setConfirmDeleteId(null)}
                      >
                        Cancel
                      </Button>
                    </div>
                  ) : (
                    <Button
                      variant="ghost"
                      size="sm"
                      aria-label={`Delete ${workload.name}`}
                      onClick={() => setConfirmDeleteId(scenario.id)}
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
