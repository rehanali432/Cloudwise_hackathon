"use client";

import { useState } from "react";
import { Sparkles, Wand2 } from "lucide-react";
import { parseNaturalLanguageWorkload } from "@/lib/nl-workload-parser";
import {
  Alert,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Textarea,
} from "@/components/ui";

const EXAMPLE_BRIEFS = [
  "College ERP for 1800 students with 300 GB storage, 500 GB transfer, and campus residency.",
  "Food delivery app for 4500 users peaking at 520 req/s with 200 GB storage and public cloud.",
  "Multi-institution shared exam portal for 3000 users needing root OS control on campus.",
];

/**
 * Optional zero-cost natural-language brief parser that populates the Analyzer form.
 */
export function NaturalLanguageWorkloadAssistant({ onApplyWorkload }) {
  const [prompt, setPrompt] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [appliedSummary, setAppliedSummary] = useState("");

  function handleParse(textToParse = prompt) {
    try {
      const parsed = parseNaturalLanguageWorkload(textToParse);
      setErrorMsg("");
      setAppliedSummary(
        `Applied ${parsed.extractedFields.users} users · ${parsed.extractedFields.peakRps} req/s peak · ${parsed.extractedFields.dataResidency} · ${parsed.extractedFields.applicationMode}.`
      );
      onApplyWorkload(parsed.workload);
    } catch (error) {
      setErrorMsg(
        error?.message ||
          "Could not parse workload description. Include user count, storage GB, or select one of the example briefs above."
      );
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Wand2 className="h-4 w-4 text-[#2563EB]" />
            <CardTitle>Describe Workload in Plain English (Optional)</CardTitle>
          </div>
          <Badge variant="outline" className="font-mono text-[11px]">
            Zero-Cost Local Parser
          </Badge>
        </div>
        <CardDescription>
          Quickly extract users, storage, egress, residency, and traffic shape from a sentence—no external API keys required.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <Textarea
          rows={2}
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="e.g. College ERP for 1800 students with 300 GB storage, 500 GB transfer, data must stay on campus..."
        />

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {EXAMPLE_BRIEFS.map((sample, idx) => (
              <button
                key={sample}
                type="button"
                onClick={() => {
                  setPrompt(sample);
                  handleParse(sample);
                }}
                className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-medium text-[#475569] hover:border-slate-300 hover:bg-slate-100 cursor-pointer"
              >
                Example {idx + 1}
              </button>
            ))}
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => handleParse(prompt)}
          >
            <Sparkles className="h-3.5 w-3.5 text-[#2563EB]" />
            <span>Populate Form</span>
          </Button>
        </div>

        {errorMsg ? <Alert variant="error">{errorMsg}</Alert> : null}
        {appliedSummary ? (
          <Alert variant="success">{appliedSummary}</Alert>
        ) : null}
      </CardContent>
    </Card>
  );
}
