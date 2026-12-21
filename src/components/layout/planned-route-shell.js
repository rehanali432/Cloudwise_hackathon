import Link from "next/link";
import { ArrowLeft, Layers } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StateBlock } from "@/components/ui/state-block";
import { PageHeader } from "./page-header";

/**
 * Clean responsive page shell for routes scheduled in upcoming phases.
 */
export function PlannedRouteShell({
  eyebrow,
  title,
  description,
  phaseLabel,
  plannedCapabilities = [],
}) {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={eyebrow}
        title={title}
        description={description}
        badge={`Scheduled · ${phaseLabel}`}
        actions={
          <Link
            href="/"
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Design System</span>
          </Link>
        }
      />

      <StateBlock
        variant="empty"
        icon={Layers}
        title={`${title} Shell Ready`}
        description={`This responsive route shell is wired into the CloudWise navigation layout. Interactive functionality for ${title} will be implemented in ${phaseLabel}.`}
        actions={
          <Link
            href="/"
            className={buttonVariants({ variant: "primary", size: "sm" })}
          >
            Inspect Design System
          </Link>
        }
      />

      {plannedCapabilities.length > 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>Planned Scope for {phaseLabel}</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="grid gap-2.5 text-sm text-[#64748B] sm:grid-cols-2">
              {plannedCapabilities.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2 rounded-lg border border-slate-100 bg-slate-50/60 px-3.5 py-2.5"
                >
                  <span
                    className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#4F8CFF]"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
