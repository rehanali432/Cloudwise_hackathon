# CloudWise

## 1. Project Overview

**CloudWise** is a cloud service-model and deployment-model advisory platform built for **ABES Cloud Hackathon 2026 (Problem Statement 2)**. It translates workload scale, hourly traffic curves, storage/egress volume, OS control requirements, and campus data-residency constraints into transparent architecture recommendations, 30-day (720-hour) rate-card cost breakdowns, and 24-hour elasticity simulations with real 1-hour scale-up provisioning delays.

## 2. Project Identity & Developer Details

- **Project Name:** CloudWise
- **Problem Number:** Problem Statement 2 — Cloud Service and Cost Advisor
- **Event:** ABES Cloud Hackathon 2026
- **Developer GitHub:** `rehanali432`
- **Student Roll Number:** `2500320100907`
- **Repository:** https://github.com/rehanali432/Cloudwise_hackathon

## 3. Project Summary (12 Words)

CloudWise recommends cloud models, compares 30-day costs, and simulates 24-hour elastic scaling.

---

## 4. System Parameters & Official Rate-Card Configuration

All calculations enforce the official Problem Statement 2 rate card (`src/lib/rate-card.js`):

| Component | Rate / Specification |
|---|---|
| **Billing Cycle** | 30 days = `720 hours/month` |
| **Target Utilization** | `70%` (`0.70`) |
| **Minimum Provisioning** | `1` instance at every hour |
| **Scale-Up Delay** | `1 hour` (instance requested at hour `t` becomes available at `t+1`) |
| **IaaS Small** | `2 vCPU`, `4 GB RAM`, `100 req/s` (`70` effective) — `₹4/hour` |
| **IaaS Medium** | `4 vCPU`, `8 GB RAM`, `200 req/s` (`140` effective) — `₹8/hour` |
| **IaaS Large** | `8 vCPU`, `16 GB RAM`, `400 req/s` (`280` effective) — `₹16/hour` |
| **Reserved IaaS** | `40%` discount vs on-demand (`0.60 × hourly price`), billed for all `720` hours |
| **PaaS** | `₹6/instance/hour`, `150 req/s` (`105` effective), 1-instance step increment |
| **SaaS** | `₹150/user/month`, unlimited managed capacity |
| **On-Premise** | `₹240,000` initial VM Large capex / `36` months + `₹3,000/mo` power & upkeep (`₹9,666.67/month`) |
| **Storage** | `₹2/GB/month` |
| **Data Transfer Out** | `₹5/GB` |

---

## 5. Technical Architecture

![CloudWise Architecture Diagram](./docs/architecture-diagram.png)

CloudWise separates UI presentation, deterministic decision/cost/elasticity engines, serverless API handlers, and managed PostgreSQL storage so every core engine runs identically in browser previews, server-side SSR pages, REST endpoints, and automated Node tests.

---

## 6. Application Layers & Services

1. **Presentation Layer (`src/app/`, `src/components/`):**
   - `PublicShell`: Product landing page (`/`), shared scenario view (`/scenario/{id}`), and design system (`/design-system`).
   - `AppShell`: Console navigation rail and mobile drawer for `/dashboard`, `/analyzer`, `/results`, `/costs`, `/simulator`, `/scenarios`, `/compare`, `/how-we-decide`, `/architecture`, and `/about`.
   - Interactive visualizations powered by `Recharts` and client-side PDF generation powered by `jsPDF`.
2. **Business-Logic Layer (`src/lib/`):**
   - `workload.js` & `nl-workload-parser.js`: Template presets, field validation, and zero-cost local brief parser.
   - `recommendation-engine.js`: Transparent Service Model (`IaaS`, `PaaS`, `SaaS`) and Deployment Model (`Public`, `Private`, `Hybrid`, `Community`) rules.
   - `cost-engine.js` & `bonus-models.js`: 720-hour rate-card engine, 36-month on-premise break-even curves, and mixed Reserved base + On-demand burst optimization.
   - `elasticity-simulator.js`: 24-hour capacity state machine tracking delayed availability and SLA breach hours.
   - `scenario-store.js` & `scenario-compare.js`: Supabase persistence wrapper, UUID validation, and side-by-side comparison diffing.
3. **Serverless API Layer (`src/app/api/`, `src/app/health/`):**
   - Stateless Next.js App Router Route Handlers compatible with Vercel Serverless Functions.
4. **Database Layer (`supabase/schema.sql`):**
   - `public.scenarios` and `public.scenario_analyses` tables with foreign-key `ON DELETE CASCADE`, `updated_at` triggers, indexed chronological sorting, and restrictive server-only RLS policies.

---

## 7. Cloud Service Models Used by CloudWise

- **SaaS (Source Control & Collaboration):** GitHub for source control and phase-gated commits.
- **PaaS / Serverless Hosting (Application Platform):** Vercel Hobby tier for Next.js frontend hosting, SSR dynamic routes, and serverless API routes.
- **DBaaS / Managed Database:** Supabase Free Tier PostgreSQL accessed strictly server-side over HTTPS (`@supabase/supabase-js`).

---

## 8. Deployment Architecture

- **Frontend + Backend APIs:** Deployed to **Vercel Free (Hobby) Tier** directly from `rehanali432/Cloudwise_hackathon` (`main` branch).
- **Database:** Deployed on **Supabase Free Tier** using `supabase/schema.sql`.
- **Stateless Design:** Zero important application data is stored in local server memory or local container disk; active session drafts live in browser `localStorage` and saved scenarios persist in Supabase PostgreSQL.

---

## 9. Zero-Cost Services Proof

CloudWise strictly uses free-tier infrastructure with zero credit cards or paid APIs:
- **Vercel Hobby Tier:** Free tier for Next.js frontend and serverless routes.
- **Supabase Free Tier:** Free managed PostgreSQL (500 MB database, HTTPS API).
- **GitHub Public Repository:** Free source hosting.
- **PDF Generation & NL Brief Parser:** Pure client-side (`jsPDF`) and local deterministic JS parsing (`nl-workload-parser.js`) — zero external paid LLM or rendering APIs.

---

## 10. Scaling to 800 Concurrent Users

*Analytical architecture assessment (not claimed as load-tested at 800 concurrent users).*

To support 800 concurrent users smoothly:
- **Client-Side Interactive Compute:** Editing the 24-hour curve, toggling simulator profiles, and rendering Recharts charts execute locally in the user's browser without server round-trips.
- **Stateless Serverless Scaling:** Next.js route handlers (`POST /api/estimate`, `GET /health`) carry zero server-local session state, allowing Vercel to scale concurrent function invocations horizontally.
- **HTTPS Database Access:** `@supabase/supabase-js` communicates over Supabase's pooled PostgREST/Supavisor HTTPS endpoint rather than opening raw TCP Postgres pools per serverless lambda.
- **Pre-Computed Analysis Snapshots:** `scenario_analyses` stores computed recommendations, totals, and elasticity metrics alongside raw inputs so `/scenarios` and `/compare` read indexed summaries directly.

---

## 11. What Would Fail First at 800 Users & Mitigation

1. **First Failure Point — Unbounded Database Reads / Connection Exhaustion:**
   - *Cause:* Simultaneous refreshes of `/scenarios` or `/dashboard` querying full `analysis_payload` JSONB blobs across all rows could saturate Supabase free-tier egress and PostgREST throughput.
   - *Mitigation:* Select only summary columns on list views, apply pagination (`limit` / `range`), add short `Cache-Control` / `stale-while-revalidate` headers on read-only endpoints, and continue using Supavisor/PostgREST pooling rather than direct `pg` TCP connections.
2. **Second Failure Point — High-Frequency Save Writes:**
   - *Cause:* Unthrottled client auto-saves spamming `POST /api/scenarios` or `PATCH /api/scenarios/[id]`.
   - *Mitigation:* Require explicit user save clicks with disabled in-flight buttons and strict server-side payload validation (`validateWorkload`).

---

## 12. Local Setup Instructions

1. Clone the repository:
   ```bash
   git clone https://github.com/rehanali432/Cloudwise_hackathon.git
   cd Cloudwise_hackathon
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure environment variables:
   ```bash
   cp .env.example .env.local
   ```
4. Apply database schema (`supabase/schema.sql`) inside your Supabase project's **SQL Editor**.
5. Start the development server:
   ```bash
   npm run dev
   ```
6. Run verification checks:
   ```bash
   npm test
   npm run lint
   npm run build
   ```

---

## 13. Environment Variables

See [`.env.example`](./.env.example) (variable names only):

- `NEXT_PUBLIC_SUPABASE_URL` (or server-only `SUPABASE_URL`) — Supabase project HTTPS URL
- `SUPABASE_SERVICE_ROLE_KEY` — Strictly server-only Supabase service-role key used exclusively inside Next.js API routes and server components (never expose with `NEXT_PUBLIC_`)
- `CLOUDWISE_ROLL_NUMBER` — Student roll number returned by `GET /health` (defaults to `2500320100907`)
- `NEXT_PUBLIC_APP_URL` — Deployed base URL (optional)

---

## 14. API Documentation

### `GET /health`

Returns live service status, student roll number, problem number `2`, and active Git commit hash.

```bash
curl https://cloudwise-hackathon-gold.vercel.app/health
```

```json
{
  "status": "ok",
  "service": "CloudWise",
  "rollNumber": "2500320100907",
  "problemNumber": 2,
  "commitHash": "<git-commit-sha>",
  "timestamp": "2026-12-21T17:35:00.000Z"
}
```

### `POST /api/estimate`

Accepts workload JSON and returns recommendations, itemized costs, assumptions, and elasticity simulation metrics.

```bash
curl -X POST https://cloudwise-hackathon-gold.vercel.app/api/estimate \
  -H "Content-Type: application/json" \
  -d '{
    "name": "College ERP Portal",
    "users": 1200,
    "storageGb": 250,
    "dataTransferOutGb": 400,
    "applicationMode": "custom-app",
    "osControlRequired": false,
    "dataResidency": "on-campus",
    "institutionScope": "single",
    "hourlyTraffic": [10,8,6,5,6,12,30,85,190,280,320,310,260,220,240,210,175,120,80,60,45,32,20,14]
  }'
```

**Response Structure (`200 OK`):**
- `recommendedServiceModel`, `recommendedDeploymentModel`
- `iaasCostBreakdown`, `reservedIaasCostBreakdown`, `paasCostBreakdown`, `saasCostBreakdown`, `onPremiseCostBreakdown`
- `storageAndDataTransfer`, `totalMonthlyCosts`
- `sizing`, `driverInsights`, `calculationAssumptions`, `elasticitySummary`

Invalid inputs return `400 Bad Request` with `fieldErrors` and `hourlyErrors`.

### Scenario Endpoints

- `GET /api/scenarios` — List all saved scenarios
- `POST /api/scenarios` — Persist a new scenario + computed analysis (`201 Created`)
- `GET /api/scenarios/{id}` — Retrieve scenario by UUID (`400` on invalid UUID, `404` when missing)
- `PATCH /api/scenarios/{id}` — Update scenario inputs and recompute analysis
- `DELETE /api/scenarios/{id}` — Delete scenario by UUID

---

## 15. Important Links

- **GitHub Repository:** https://github.com/rehanali432/Cloudwise_hackathon
- **Deployed Frontend URL:** https://cloudwise-hackathon-gold.vercel.app
- **Live Health Endpoint:** https://cloudwise-hackathon-gold.vercel.app/health
- **Demo Video Outline:** [`docs/demo-video-outline.md`](./docs/demo-video-outline.md)

---

## 16. AI Tools Declaration

AI engineering assistance (Google Antigravity) was used to accelerate scaffolding, UI component structuring, unit test creation, and documentation drafting. Every calculation rule, rate-card formula, 1-hour scale-up delay mechanic, database schema, and API contract was verified against the Problem Statement 2 specification via automated Node tests (`npm test`), ESLint (`npm run lint`), and Next.js production builds (`npm run build`).

---

## 17. Own-Work Declaration

This project was developed specifically for ABES Cloud Hackathon 2026 (Problem Statement 2) under GitHub account `rehanali432` (Roll Number `2500320100907`). All architectural choices, rate-card rules, and verification steps are understood and explainable independently during the hackathon viva.
