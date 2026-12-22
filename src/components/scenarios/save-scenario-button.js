"use client";

import Link from "next/link";
import { useState } from "react";
import {
  BookmarkCheck,
  Check,
  Copy,
  ExternalLink,
  Loader2,
  Plus,
  Save,
} from "lucide-react";
import { validateWorkload } from "@/lib/workload";
import { useWorkload } from "@/components/providers/workload-provider";
import { AdminKeyInput } from "@/components/scenarios/admin-key-input";
import { Alert, Button, buttonVariants } from "@/components/ui";

/**
 * Persists the current workload to Supabase PostgreSQL via /api/scenarios
 * and exposes the shareable /scenario/{id} URL immediately on success.
 */
export function SaveScenarioButton({ workload }) {
  const {
    editingScenarioId,
    loadWorkloadIntoWorkspace,
    clearEditingScenario,
  } = useWorkload();
  const [saving, setSaving] = useState(false);
  const [savedRecord, setSavedRecord] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [adminKey, setAdminKey] = useState("");
  const [copied, setCopied] = useState(false);

  async function handleSave(asNew = false) {
    const check = validateWorkload(workload);
    if (!check.valid) {
      const firstError = Object.values(check.errors)[0];
      setErrorMessage(
        `${firstError || "Workload fields have validation errors."} Fix the highlighted inputs in the form above and try saving again.`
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
      const headers = { "Content-Type": "application/json" };
      if (targetId && adminKey.trim()) {
        headers["x-admin-key"] = adminKey.trim();
      }

      const response = await fetch(endpoint, {
        method,
        headers,
        body: JSON.stringify(check.normalized),
      });
      const payload = await response.json();

      if (!response.ok) {
        if (targetId && response.status === 404) {
          clearEditingScenario();
          setErrorMessage(
            "The previously linked scenario no longer exists in the database, so this draft was detached. Click Save Scenario now to store it as a new record."
          );
          return;
        }
        setErrorMessage(
          payload?.error ||
            "Unable to save scenario. Check your inputs or database settings on /about and try again."
        );
        return;
      }

      const saved = payload.scenario;
      setSavedRecord(saved);
      setAdminKey("");
      loadWorkloadIntoWorkspace(saved.workload, saved.id);
    } catch {
      setErrorMessage(
        "Network error while contacting /api/scenarios. Check your connection or local server and click Save again."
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
      {editingScenarioId ? (
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={saving}
              onClick={() => handleSave(true)}
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Save as Copy (no key needed)</span>
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={saving}
              onClick={() => handleSave(false)}
            >
              {saving ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Save className="h-3.5 w-3.5" />
              )}
              <span>Update Existing</span>
            </Button>
          </div>

          <div className="space-y-1">
            <AdminKeyInput
              id="analyzer-update-admin-key"
              value={adminKey}
              onChange={(e) => setAdminKey(e.target.value)}
              placeholder="Admin key (only to overwrite existing)"
              ariaLabel="Admin key to update existing scenario"
              inputClassName="h-8 text-xs"
            />
            <p className="text-[11px] text-slate-400">
              Admin key is only required to overwrite an existing saved scenario.
            </p>
          </div>
        </div>
      ) : (
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={saving}
          onClick={() => handleSave(true)}
          className="w-full"
        >
          {saving ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Save className="h-3.5 w-3.5" />
          )}
          <span>Save Scenario to Database</span>
        </Button>
      )}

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
