import { CheckCircle2, Cloud, FolderTree, Layers } from "lucide-react";
import { APP_INFO } from "@/lib/app-info";

export default function Home() {
  return (
    <div className="min-h-screen bg-[#F6F8FC] text-[#111827]">
      <header className="border-b border-slate-200 bg-[#0B1020] text-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#4F8CFF]/15 text-[#22D3EE] ring-1 ring-[#4F8CFF]/40">
              <Cloud className="h-5 w-5" />
            </div>
            <div>
              <span className="text-base font-semibold tracking-tight">
                {APP_INFO.name}
              </span>
              <p className="text-xs text-slate-400">{APP_INFO.hackathon}</p>
            </div>
          </div>
          <span className="rounded-full border border-slate-700 bg-[#111A2E] px-3 py-1 font-mono text-xs text-[#22D3EE]">
            {APP_INFO.phase.id} · Foundation Shell
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-12">
        <section className="rounded-xl border border-slate-200 bg-white p-8 shadow-xs">
          <div className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-[#4F8CFF]">
            <CheckCircle2 className="h-3.5 w-3.5" />
            {APP_INFO.problemStatement}
          </div>

          <h1 className="mt-4 text-3xl font-semibold tracking-tight text-[#111827]">
            {APP_INFO.name} Project Foundation
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[#64748B]">
            {APP_INFO.tagline}. This application shell verifies the Next.js App
            Router, JavaScript runtime, Tailwind CSS styling, and project
            directory structure established in Phase 1.
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {APP_INFO.stack.map((item) => (
              <div
                key={item.name}
                className="rounded-lg border border-slate-200 bg-slate-50/60 p-4"
              >
                <div className="flex items-center gap-2 text-sm font-medium text-[#111827]">
                  <Layers className="h-4 w-4 text-[#4F8CFF]" />
                  {item.name}
                </div>
                <p className="mt-1 text-xs text-[#64748B]">{item.role}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-6 rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#111827]">
            <FolderTree className="h-4 w-4 text-[#4F8CFF]" />
            Phase 1 Directory Structure
          </div>
          <div className="mt-3 grid gap-2 font-mono text-xs text-[#64748B] sm:grid-cols-2">
            <div className="rounded-md bg-slate-50 px-3 py-2">
              src/app/layout.js · Root layout &amp; font configuration
            </div>
            <div className="rounded-md bg-slate-50 px-3 py-2">
              src/app/page.js · Working foundation shell
            </div>
            <div className="rounded-md bg-slate-50 px-3 py-2">
              src/lib/app-info.js · Core project metadata
            </div>
            <div className="rounded-md bg-slate-50 px-3 py-2">
              src/lib/utils.js · Class merge utility (cn)
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
