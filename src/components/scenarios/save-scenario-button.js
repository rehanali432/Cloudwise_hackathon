"use client";

import Link from "next/link";
import { useState } from "react";
import { BookmarkCheck, Check, Copy, ExternalLink, Loader2, Save } from "lucide-react";
import { validateWorkload } from "@/lib/workload";
import { useWorkload } from "@/components/providers/workload-provider";
import { Alert, Button, buttonVariants } from "@/components/ui";

/**
 * Persists the current workload to Supabase PostgreSQL via /api/scenarios
 * and exposes the shareable /scenario/{id} URL immediately on success.
 */
export function SaveScenarioButton({ workload }) {
  const { editingScenarioId, loadWorkloadIntoWorkspace } = useWorkload();
  const [saving, setSaving] = useState(false);
  const [savedRecord, setSavedRecord] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [copied, setCopied] = useState(false);

  async function handleSave(asNew = false) {
    const check = validateWorkload(workload);
    if (!check.valid) {
      setErrorMessage(
        "Resolve workload validation errors before saving to the database."
      );
      return;
    }

    setSaving(true);
    setErrorMessage("");
    setSavedRecord(null);

    try {
      const targetId = !asNew && editingScenarioId ? editingScenarioId : null;
      const endpoint = targetId
        ? `/api/scenarios/${targetId}`
        : "/api/scenarios";
      const method = targetId ? "PATCH" : "POST";

      const response = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(check.normalized),
      });
      const payload = await response.json();

      if (!response.ok) {
        setErrorMessage(
          payload?.error || "Unable to save scenario to database."
        );
        return;
      }

      const saved = payload.scenario;
      setSavedRecord(saved);
      loadWorkloadIntoWorkspace(saved.workload, saved.id);
    } catch {
      setErrorMessage(
        "Network error while contacting the scenario API. Please try again."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleCopyShareLink() {
    if (!savedRecord?.id) return;
    const url = `${window.location.origin}/scenario/${savedRecord.id}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked in non-HTTPS contexts cleanly ignored
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="navy"
          size="sm"
          disabled={saving}
          onClick={() => handleSave(false)}
        >
          {saving ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Save className="h-3.5 w-3.5" />
          )}
          <span>
            {editingScenarioId ? "Update Saved Scenario" : "Save Scenario"}
          </span>
        </Button>

        {editingScenarioId ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={saving}
            onClick={() => handleSave(true)}
          >
            <span>Save as Copy</span>
          </Button>
        ) : null}
      </div>

      {errorMessage ? (
        <Alert variant="error" title="Could not save scenario">
          {errorMessage}
        </Alert>
      ) : null}

      {savedRecord ? (
        <Alert variant="success" title="Scenario saved to PostgreSQL">
          <div className="mt-1.5 flex flex-wrap items-center gap-2">
            <Link
              href={`/scenario/${savedRecord.id}`}
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>Open Share URL</span>
            </Link>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleCopyShareLink}
            >
              {copied ? (
                <Check className="h-3.5 w-3.5 text-emerald-600" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              <span>{copied ? "Copied Link" : "Copy Share Link"}</span>
            </Button>
            <Link
              href="/scenarios"
              className={buttonVariants({ variant: "ghost", size: "sm" })}
            >
              <BookmarkCheck className="h-3.5 w-3.5" />
              <span>All Scenarios</span>
            </Link>
          </div>
        </Alert>
      ) : null}
    </div>
  );
}
