"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Activity,
  ArrowLeft,
  Check,
  Copy,
  Download,
  GitCompareArrows,
  Globe2,
  Layers,
  Pencil,
  Save,
  Trash2,
} from "lucide-react";
import { formatInr } from "@/lib/cost-engine";
import { downloadWorkloadPdfReport } from "@/lib/pdf-report";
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
  MetricTile,
  Textarea,
} from "@/components/ui";
import { CostComparisonChart } from "@/components/costs/cost-comparison-chart";
import { InstanceProvisioningChart } from "@/components/simulator/elasticity-charts";

export function SharedScenarioView({ initialScenario }) {
  const router = useRouter();
  const [scenario, setScenario] = useState(initialScenario);
  const [copied, setCopied] = useState(false);
  const [isEditingMeta, setIsEditingMeta] = useState(false);
  const [editName, setEditName] = useState(initialScenario.workload.name);
  const [editNotes, setEditNotes] = useState(initialScenario.workload.notes);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [actionError, setActionError] = useState("");
  const [actionSuccess, setActionSuccess] = useState("");

  const { workload, summary, analysis } = scenario;
  const { recommendations, costs, elasticity, trafficSummary } = analysis;

  async function handleCopyLink() {
    const shareUrl = `${window.location.origin}/scenario/${scenario.id}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failures
    }
  }

  async function handleSaveMeta(event) {
    event.preventDefault();
    setSaving(true);
    setActionError("");
    setActionSuccess("");

    try {
      const response = await fetch(`/api/scenarios/${scenario.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...workload,
          name: editName,
          notes: editNotes,
        }),
      });
      const payload = await response.json();
      if (!response.ok) {
        setActionError(payload?.error || "Failed to update scenario.");
        return;
      }
      setScenario(payload.scenario);
      setIsEditingMeta(false);
      setActionSuccess("Scenario metadata updated in Supabase.");
    } catch {
      setActionError("Network error while updating scenario.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    setDeleting(true);
    setActionError("");
    try {
      const response = await fetch(`/api/scenarios/${scenario.id}`, {
        method: "DELETE",
      });
      const payload = await response.json();
      if (!response.ok) {
        setActionError(payload?.error || "Failed to delete scenario.");
        setDeleting(false);
        return;
      }
      router.push("/scenarios");
    } catch {
      setActionError("Network error while deleting scenario.");
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Shared Scenario"
        title={workload.name}
        description={`${workload.users.toLocaleString("en-IN")} users · ${trafficSummary.peakRps} req/s peak · ${workload.storageGb} GB storage · ${workload.dataTransferOutGb} GB transfer out`}
        badge={`ID · ${scenario.id.slice(0, 8)}`}
        actions={
          <>
            <Link
              href="/scenarios"
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>All Scenarios</span>
            </Link>
            <Button variant="outline" size="sm" onClick={handleCopyLink}>
              {copied ? (
                <Check className="h-3.5 w-3.5 text-emerald-600" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              <span>{copied ? "Copied URL" : "Copy Share URL"}</span>
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setIsEditingMeta((prev) => !prev);
                setActionError("");
                setActionSuccess("");
              }}
            >
              <Pencil className="h-3.5 w-3.5" />
              <span>Rename / Edit Notes</span>
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => downloadWorkloadPdfReport(workload)}
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export PDF</span>
            </Button>
            <Link
              href="/compare"
              className={buttonVariants({ variant: "primary", size: "sm" })}
            >
              <GitCompareArrows className="h-3.5 w-3.5" />
              <span>Compare</span>
            </Link>
          </>
        }
      />

      {actionError ? <Alert variant="error">{actionError}</Alert> : null}
      {actionSuccess ? <Alert variant="success">{actionSuccess}</Alert> : null}

      {isEditingMeta ? (
        <Card>
          <CardHeader>
            <CardTitle>Update Scenario Details</CardTitle>
            <CardDescription>
              Updates persist directly to PostgreSQL and reflect at this share URL.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSaveMeta} className="space-y-4">
              <FieldGroup id="edit-name" label="Scenario Name" required>
                <Input
                  id="edit-name"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                />
              </FieldGroup>
              <FieldGroup id="edit-notes" label="Notes">
                <Textarea
                  id="edit-notes"
                  rows={2}
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                />
              </FieldGroup>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  {confirmDelete ? (
                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        variant="danger"
                        size="sm"
                        disabled={deleting}
                        onClick={handleDelete}
                      >
                        {deleting ? "Deleting..." : "Confirm Permanent Delete"}
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setConfirmDelete(false)}
                      >
                        Cancel
                      </Button>
                    </div>
                  ) : (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setConfirmDelete(true)}
                    >
                      <Trash2 className="h-3.5 w-3.5 text-red-600" />
                      <span className="text-red-700">Delete Scenario</span>
                    </Button>
                  )}
                </div>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setIsEditingMeta(false)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" size="sm" disabled={saving}>
                    <Save className="h-3.5 w-3.5" />
                    <span>{saving ? "Saving..." : "Save Changes"}</span>
                  </Button>
                </div>
              </div>
            </form>
          </CardContent>
        </Card>
      ) : null}

      {/* Summary Tiles */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricTile
          tone="navy"
          label="Service Model"
          value={summary.recommendedServiceModel}
          icon={Layers}
          badge={<Badge variant="cyanDark">{recommendations.serviceModel.ruleId}</Badge>}
          detail={recommendations.serviceModel.reasons[0]}
        />
        <MetricTile
          label="Deployment Model"
          value={summary.recommendedDeploymentModel}
          icon={Globe2}
          badge={<Badge variant="primary">{recommendations.deploymentModel.ruleId}</Badge>}
          detail={recommendations.deploymentModel.reasons[0]}
        />
        <MetricTile
          label="Cheapest Monthly Cost"
          value={formatInr(summary.cheapestMonthlyCostInr)}
          icon={Check}
          badge={<Badge variant="success">{summary.cheapestOptionName}</Badge>}
          detail={`Recommended fit (${costs.recommendedOption.name}): ${formatInr(summary.recommendedMonthlyCostInr)}/mo.`}
        />
        <MetricTile
          label="Elasticity & SLA"
          value={`${summary.slaBreachHours}h Breach`}
          icon={Activity}
          badge={
            <Badge variant={summary.slaBreachHours > 0 ? "warning" : "success"}>
              {elasticity.metrics.savingsPct}% saved
            </Badge>
          }
          detail={`Elastic scaling saves ${formatInr(summary.elasticMonthlySavingsInr)}/mo vs fixed peak.`}
        />
      </div>

      {/* Cost & Elasticity Visuals */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>30-Day Cost Comparison</CardTitle>
            <CardDescription>
              Compute, storage, and transfer totals across all 5 rate-card models.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <CostComparisonChart options={costs.options} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>24-Hour Elasticity Profile</CardTitle>
            <CardDescription>
              Required vs available instances honoring the 1-hour scale-up delay.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <InstanceProvisioningChart hourly={elasticity.hourly} />
          </CardContent>
        </Card>
      </div>

      {workload.notes ? (
        <Card tone="muted">
          <CardHeader>
            <CardTitle>Workload Notes</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm leading-relaxed text-[#475569]">
              {workload.notes}
            </p>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
