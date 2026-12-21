"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, SlidersHorizontal, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { WORKSPACE_NAV_GROUPS } from "@/lib/navigation";
import { CloudWiseLogo } from "@/components/brand/cloudwise-logo";
import { buttonVariants } from "@/components/ui/button";
import { NavIcon } from "./nav-icon";
import { AppFooter } from "./app-footer";

function findActiveNavItem(pathname) {
  for (const group of WORKSPACE_NAV_GROUPS) {
    for (const item of group.items) {
      if (item.href === "/" && pathname === "/") return item;
      if (
        item.href !== "/" &&
        (pathname === item.href || pathname.startsWith(`${item.href}/`))
      ) {
        return item;
      }
    }
  }
  return null;
}

function SidebarContent({ pathname, onNavigate }) {
  return (
    <div className="flex h-full flex-col bg-[#0B1020] text-white">
      <div className="flex h-15 shrink-0 items-center justify-between border-b border-white/10 px-5">
        <Link href="/" onClick={onNavigate} className="rounded-md">
          <CloudWiseLogo tone="dark" subtitle="PS-2 Cloud Advisor" />
        </Link>
      </div>

      <nav
        aria-label="Workspace navigation"
        className="flex-1 space-y-6 overflow-y-auto px-3 py-5"
      >
        {WORKSPACE_NAV_GROUPS.map((group) => (
          <div key={group.label}>
            <p className="px-3 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
              {group.label}
            </p>
            <ul className="mt-2 space-y-1">
              {group.items.map((item) => {
                const isActive =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname === item.href ||
                      pathname.startsWith(`${item.href}/`);

                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={onNavigate}
                      aria-current={isActive ? "page" : undefined}
                      className={cn(
                        "group flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-150",
                        isActive
                          ? "bg-[#111A2E] text-white ring-1 ring-[#4F8CFF]/35"
                          : "text-slate-300 hover:bg-[#111A2E]/70 hover:text-white"
                      )}
                    >
                      <NavIcon
                        name={item.icon}
                        className={cn(
                          "h-4 w-4 shrink-0 transition-colors",
                          isActive
                            ? "text-[#22D3EE]"
                            : "text-slate-400 group-hover:text-[#4F8CFF]"
                        )}
                      />
                      <span className="truncate">{item.title}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="shrink-0 border-t border-white/10 p-4">
        <div className="rounded-xl border border-white/10 bg-[#111A2E] p-3.5">
          <p className="text-xs font-medium text-white">ABES Cloud 2026</p>
          <p className="mt-0.5 text-[11px] leading-relaxed text-slate-400">
            Official rate-card modeling &amp; 24h elasticity simulation.
          </p>
        </div>
      </div>
    </div>
  );
}

/**
 * Primary console layout shell with Deep Navy sidebar, sticky utility bar,
 * and responsive mobile drawer.
 */
export function AppShell({ children }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const activeItem = findActiveNavItem(pathname);

  useEffect(() => {
    if (!mobileOpen) return undefined;
    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setMobileOpen(false);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileOpen]);

  return (
    <div className="flex min-h-screen bg-[#F6F8FC] text-[#111827]">
      {/* Desktop persistent navigation rail */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex lg:w-64 lg:flex-col">
        <SidebarContent pathname={pathname} />
      </aside>

      {/* Mobile slide-over navigation drawer */}
      {mobileOpen ? (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 bg-[#0B1020]/60 backdrop-blur-[1px]"
          />
          <div className="relative z-10 flex w-72 max-w-[85vw] flex-col shadow-xl">
            <button
              type="button"
              aria-label="Close navigation drawer"
              onClick={() => setMobileOpen(false)}
              className="absolute top-3.5 right-3 z-20 rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
            <SidebarContent
              pathname={pathname}
              onNavigate={() => setMobileOpen(false)}
            />
          </div>
        </div>
      ) : null}

      {/* Main content column */}
      <div className="flex min-w-0 flex-1 flex-col lg:pl-64">
        <header className="sticky top-0 z-20 flex h-15 items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 backdrop-blur-xs sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              aria-label="Open navigation menu"
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen(true)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-[#111827] hover:bg-slate-50 lg:hidden cursor-pointer"
            >
              <Menu className="h-4.5 w-4.5" />
            </button>
            <div className="flex items-center gap-2 text-sm">
              <span className="hidden font-medium text-[#64748B] sm:inline">
                CloudWise
              </span>
              <span className="hidden text-slate-300 sm:inline">/</span>
              <span className="truncate font-semibold text-[#111827]">
                {activeItem?.title ?? "Workspace"}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/analyzer"
              className={buttonVariants({ variant: "primary", size: "sm" })}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Analyze Workload</span>
            </Link>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          {children}
        </main>

        <AppFooter />
      </div>
    </div>
  );
}
