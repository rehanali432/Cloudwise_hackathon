"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowRight, Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { PUBLIC_NAV_LINKS } from "@/lib/navigation";
import { CloudWiseLogo } from "@/components/brand/cloudwise-logo";
import { buttonVariants } from "@/components/ui/button";
import { AppFooter } from "./app-footer";

/**
 * Clean top-bar layout shell intended for public product and shared scenario pages.
 */
export function PublicShell({ children }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return undefined;
    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [menuOpen]);

  return (
    <div className="flex min-h-screen flex-col bg-[#F6F8FC] text-[#111827]">
      <header className="sticky top-0 z-30 border-b border-slate-200/90 bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex h-15 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link href="/" className="shrink-0 rounded-md">
            <CloudWiseLogo tone="light" subtitle="Cloud Advisor" />
          </Link>

          <nav
            aria-label="Primary"
            className="hidden items-center gap-1 lg:flex"
          >
            {PUBLIC_NAV_LINKS.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "rounded-lg px-3 py-1.5 text-[13px] font-medium transition-colors whitespace-nowrap",
                    isActive
                      ? "bg-blue-50 text-[#2563EB]"
                      : "text-[#64748B] hover:bg-slate-100 hover:text-[#111827]"
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <Link
              href="/dashboard"
              className={cn(
                buttonVariants({ variant: "navy", size: "sm" }),
                "hidden sm:inline-flex"
              )}
            >
              <span>Open Console</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>

            <button
              type="button"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((prev) => !prev)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-[#111827] hover:bg-slate-50 lg:hidden cursor-pointer"
            >
              {menuOpen ? (
                <X className="h-4.5 w-4.5" />
              ) : (
                <Menu className="h-4.5 w-4.5" />
              )}
            </button>
          </div>
        </div>

        {menuOpen ? (
          <div className="border-t border-slate-200 bg-white px-4 py-4 shadow-sm lg:hidden">
            <nav aria-label="Mobile" className="mx-auto flex max-w-7xl flex-col space-y-1">
              {PUBLIC_NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className="rounded-lg px-3 py-2 text-sm font-medium text-[#111827] hover:bg-slate-100"
                >
                  {link.label}
                </Link>
              ))}
              <div className="pt-2 sm:hidden">
                <Link
                  href="/dashboard"
                  onClick={() => setMenuOpen(false)}
                  className={cn(
                    buttonVariants({ variant: "navy", size: "md" }),
                    "w-full"
                  )}
                >
                  <span>Open Console</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </nav>
          </div>
        ) : null}
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        {children}
      </main>

      <AppFooter />
    </div>
  );
}
