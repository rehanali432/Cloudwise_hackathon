import Link from "next/link";
import { CloudWiseLogo } from "@/components/brand/cloudwise-logo";

/**
 * Shared footer displaying project scope and reference links.
 */
export function AppFooter() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-6 text-xs text-[#64748B] sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center gap-3">
          <CloudWiseLogo tone="light" compact />
          <span className="hidden text-slate-300 sm:inline">|</span>
          <span>
            ABES Cloud Hackathon 2026 · Problem Statement 2 — Cloud Service &amp; Cost Advisor
          </span>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap items-center gap-4">
          <Link
            href="/how-we-decide"
            className="transition-colors hover:text-[#111827]"
          >
            How We Decide
          </Link>
          <Link
            href="/architecture"
            className="transition-colors hover:text-[#111827]"
          >
            Architecture
          </Link>
          <Link
            href="/about"
            className="transition-colors hover:text-[#111827]"
          >
            About &amp; Settings
          </Link>
        </nav>
      </div>
    </footer>
  );
}
