import Link from "next/link";
import { ArrowLeft, Layers } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
            href="/dashboard"
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Dashboard</span>
          </Link>
        }
      />

      <Card>
        <CardHeader className="border-b border-slate-100">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-[#2563EB]">
              <Layers className="h-4.5 w-4.5" />
            </div>
            <div>
              <CardTitle>{title} Route Shell</CardTitle>
              <CardDescription className="mt-0.5">
                Responsive navigation and layout container verified; functional
                logic will be delivered in {phaseLabel}.
              </CardDescription>
            </div>
          </div>
        </CardHeader>

        {plannedCapabilities.length > 0 ? (
          <CardContent className="pt-5">
            <p className="mb-3 text-xs font-semibold tracking-wider text-[#64748B] uppercase">
              Planned Module Scope
            </p>
            <ul className="grid gap-2.5 text-sm text-[#475569] sm:grid-cols-2">
              {plannedCapabilities.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 rounded-lg border border-slate-200/80 bg-slate-50/70 px-3.5 py-2.5"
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
        ) : null}
      </Card>
    </div>
  );
}
