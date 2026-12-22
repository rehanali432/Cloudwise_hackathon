"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { getDefaultWorkload } from "@/lib/workload";

const STORAGE_KEY = "cloudwise:active-workload:v1";

const WorkloadContext = createContext(null);

function saveToStorage(nextState) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
  } catch {
    // Ignore storage quota errors
  }
}

/**
 * Provides active workload state and optional linked saved-scenario ID
 * across Analyzer, Recommendations, Cost Comparison, Simulator, and Scenarios.
 */
export function WorkloadProvider({ children }) {
  const [state, setState] = useState(() => ({
    draft: getDefaultWorkload(),
    analyzed: null,
    editingScenarioId: null,
  }));

  useEffect(() => {
    let active = true;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return undefined;
      const parsed = JSON.parse(raw);
      if (parsed?.draft) {
        const restored = {
          draft: parsed.draft,
          analyzed: parsed.analyzed || null,
          editingScenarioId: parsed.editingScenarioId || null,
        };
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setState(restored);

        // If localStorage points to a scenario that was deleted, detach automatically
        if (restored.editingScenarioId) {
          fetch(`/api/scenarios/${encodeURIComponent(restored.editingScenarioId)}`, {
            cache: "no-store",
          })
            .then((res) => {
              if (!active) return;
              if (res.status === 404) {
                setState((prev) => {
                  const cleaned = { ...prev, editingScenarioId: null };
                  saveToStorage(cleaned);
                  return cleaned;
                });
              }
            })
            .catch(() => {
              // Offline or transient network issue — keep local state intact
            });
        }
      }
    } catch {
      // Ignore malformed stored drafts
    }
    return () => {
      active = false;
    };
  }, []);

  function updateState(updater) {
    setState((prev) => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      saveToStorage(next);
      return next;
    });
  }

  function updateDraft(nextDraft) {
    updateState((prev) => ({ ...prev, draft: nextDraft }));
  }

  function startNewWorkloadDraft(nextDraft) {
    updateState({
      draft: nextDraft,
      analyzed: null,
      editingScenarioId: null,
    });
  }

  function commitAnalyzedWorkload(validWorkload) {
    updateState((prev) => ({
      ...prev,
      draft: validWorkload,
      analyzed: validWorkload,
    }));
  }

  function loadWorkloadIntoWorkspace(workload, scenarioId = null) {
    updateState({
      draft: workload,
      analyzed: workload,
      editingScenarioId: scenarioId,
    });
  }

  function clearEditingScenario() {
    updateState((prev) => ({ ...prev, editingScenarioId: null }));
  }

  return (
    <WorkloadContext.Provider
      value={{
        draftWorkload: state.draft,
        analyzedWorkload: state.analyzed,
        editingScenarioId: state.editingScenarioId,
        updateDraft,
        startNewWorkloadDraft,
        commitAnalyzedWorkload,
        loadWorkloadIntoWorkspace,
        clearEditingScenario,
      }}
    >
      {children}
    </WorkloadContext.Provider>
  );
}

export function useWorkload() {
  const context = useContext(WorkloadContext);
  if (!context) {
    throw new Error("useWorkload must be used within a WorkloadProvider");
  }
  return context;
}
