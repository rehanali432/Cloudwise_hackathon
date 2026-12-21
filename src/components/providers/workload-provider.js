"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { getDefaultWorkload } from "@/lib/workload";

const STORAGE_KEY = "cloudwise:active-workload:v1";

const WorkloadContext = createContext(null);

/**
 * Provides active workload state across Analyzer, Recommendations,
 * Cost Comparison, and Elasticity Simulator routes without SSR hydration drift.
 */
export function WorkloadProvider({ children }) {
  const [state, setState] = useState(() => ({
    draft: getDefaultWorkload(),
    analyzed: null,
  }));

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed?.draft) {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setState({
          draft: parsed.draft,
          analyzed: parsed.analyzed || null,
        });
      }
    } catch {
      // Ignore malformed stored drafts
    }
  }, []);

  function persist(nextState) {
    setState(nextState);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
    } catch {
      // Ignore storage quota errors
    }
  }

  function updateDraft(nextDraft) {
    persist({ ...state, draft: nextDraft });
  }

  function commitAnalyzedWorkload(validWorkload) {
    persist({ draft: validWorkload, analyzed: validWorkload });
  }

  function loadWorkloadIntoWorkspace(workload) {
    persist({ draft: workload, analyzed: workload });
  }

  return (
    <WorkloadContext.Provider
      value={{
        draftWorkload: state.draft,
        analyzedWorkload: state.analyzed,
        updateDraft,
        commitAnalyzedWorkload,
        loadWorkloadIntoWorkspace,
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
