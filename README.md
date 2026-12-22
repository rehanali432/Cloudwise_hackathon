# CloudWise

## 1. Project overview

- **Project Name:** CloudWise
- **Developer Name:** Rehan Ali (`rehanali432`)
- **Roll Number:** `2500320100907`
- **Problem Statement:** Problem Statement 2 — Cloud Service and Cost Advisor (ABES Cloud Hackathon 2026)
- **Project Summary (12 words):** CloudWise recommends cloud models, compares 30-day costs, and simulates 24-hour elastic scaling.

CloudWise helps technical teams select appropriate cloud service models (`IaaS`, `PaaS`, `SaaS`) and deployment models (`Public`, `Private`, `Hybrid`, `Community`), compare itemized 30-day monthly costs across five options, simulate 24-hour auto-scaling with a realistic 1-hour scale-up delay, and save/share/compare scenarios persistently.

---

## 2. System parameters

All system parameters and official ABES Cloud Rate Card values are defined once in [`src/lib/rate-card.js`](./src/lib/rate-card.js) and consumed consistently across recommendations, monthly costing, elasticity simulation, API responses, and PDF reports:

| Parameter / Rate Card Item | Value | Source Constant (`src/lib/rate-card.js`) |
|---|---|---|
| **Billing window** | `720` hours/month (`30` days × `24` hours) | `SYSTEM_PARAMETERS.hoursPerMonth` |
| **Target utilization** | `70%` (`0.70`) | `SYSTEM_PARAMETERS.targetUtilization` |
| **Minimum instances** | `1` instance at every hour | `SYSTEM_PARAMETERS.minimumInstances` |
| **Scale-up delay** | `1` hour (`t` → `t+1`) | `SYSTEM_PARAMETERS.scaleUpDelayHours` |
| **IaaS Small** | `2` vCPU, `4` GB RAM, `100` req/s (`70` eff.), `₹4/hour` | `IAAS_INSTANCES[0]` |
| **IaaS Medium** | `4` vCPU, `8` GB RAM, `200` req/s (`140` eff.), `₹8/hour` | `IAAS_INSTANCES[1]` |
| **IaaS Large** | `8` vCPU, `16` GB RAM, `400` req/s (`280` eff.), `₹16/hour` | `IAAS_INSTANCES[2]` |
| **Reserved IaaS** | `40%` discount (`0.60 × hourly price`), billed `720` hours/month | `RESERVED_IAAS_POLICY` |
| **PaaS** | `₹6/instance/hour`, `150` req/s (`105` eff.), `1`-instance step | `PAAS_PRICING` |
| **SaaS** | `₹150/user/month`, unlimited capacity | `SAAS_PRICING` |
| **On-premise** | `max(1, ceil(peak / (400 × 0.70)))` Large servers; per server `₹240,000` capex / `36` months + `₹3,000/month` power & upkeep (`₹9,666.67/server/month`) | `ON_PREMISE_PRICING` + `IAAS_INSTANCES` |
| **Storage** | `₹2/GB/month` | `ANCILLARY_RATES.storagePerGbMonthlyInr` |
| **Data transfer out** | `₹5/GB` | `ANCILLARY_RATES.dataTransferPerGbInr` |

---

## 3. Technical architecture

![CloudWise Architecture Diagram](./docs/architecture-diagram.png)

| Application Layer | Where It Runs | Cloud Service Model | Why This Model Was Chosen |
|---|---|---|---|
| **Frontend** | **Vercel** CDN & Next.js App Router SSR/client runtime (`React`, `Recharts`, `jsPDF`) | **PaaS** | Hosts Next.js pages and bundles directly from Git without managing Linux VMs, reverse proxies, or web servers. |
| **Backend** | **Vercel** Serverless Functions (`/health`, `/api/estimate`, `/api/scenarios`, `/api/scenarios/[id]`) + `src/lib/*` engines | **PaaS** (serverless execution) | Executes stateless API handlers on demand with zero idle infrastructure cost and no OS/container maintenance. |
| **Database** | **Supabase** managed PostgreSQL (`public.scenarios`, `public.scenario_analyses`) | **DBaaS / SaaS** managed Postgres | Provides persistent relational + JSONB storage with strict server-only RLS so no state is stored in serverless memory or local disk. |
| **Storage** | Browser `localStorage` (unsaved drafts), browser `jsPDF` download, and PostgreSQL JSONB snapshots | **No cloud object storage is used** | **No object storage (such as S3 or Supabase Storage buckets) is used** because scenario artifacts are structured JSON rows and PDF reports are generated on demand in the browser. |
| **Source Control & CI** | **GitHub** (`rehanali432/Cloudwise_hackathon`) | **SaaS** | Manages Git history and triggers Vercel builds automatically without self-hosted CI runners. |

---

## 4. Proof of zero cost

CloudWise runs strictly on free-tier infrastructure without any payment cards or paid plans:
- **Vercel Hobby Tier (`$0`):** Hosts the Next.js frontend and serverless API handlers.
- **Supabase Free Tier (`$0`):** Hosts managed PostgreSQL (`500 MB` database limit, pooled HTTPS Data API).
- **GitHub Free Public Repository (`$0`):** Hosts source code and documentation.
- **Zero Paid AI or Rendering APIs (`$0`):** PDF reports generate locally in the browser using `jsPDF`, and optional plain-English workload parsing uses local deterministic keyword extraction (`src/lib/nl-workload-parser.js`) with no paid LLM keys.

---

## 5. Scaling to 800 users

*Analytical architecture evaluation — CloudWise has not been load-tested at 800 concurrent users.*

1. **Why it scales cleanly for interactive modeling:** Editing the 24-hour traffic curve, running rule checks, calculating costs, rendering charts, and generating PDFs run on the client or stateless Next.js functions with `O(24)` time complexity and zero in-memory session affinity.
2. **Database connection handling:** Supabase is accessed server-side over HTTPS (`@supabase/supabase-js`) through Supabase's pooled API gateway rather than opening a direct Postgres TCP socket per serverless function invocation.
3. **What would fail first at 800 users & how to mitigate it:**
   - **First bottleneck:** Concurrent page loads or refreshes of `/scenarios` and `/compare` fetching large `analysis_payload` JSONB columns across many rows could exhaust Supabase Free Tier API egress/rate limits.
   - **Mitigation:** Paginate scenario list endpoints (`limit`/`offset`), fetch lightweight summary columns (`scenarios` + summary metrics without full `analysis_payload`) on list views, cache shared `GET /scenario/[id]` reads briefly with `stale-while-revalidate`, and throttle repeated save clicks.

---

## 6. Setup and API

### Local Setup

1. Clone and install dependencies:
   ```bash
   git clone https://github.com/rehanali432/Cloudwise_hackathon.git
   cd Cloudwise_hackathon
   npm install
   ```
2. Copy `.env.example` to `.env.local` and configure variables:
   ```bash
   cp .env.example .env.local
   ```
   Environment variables declared in [`.env.example`](./.env.example):
   - `NEXT_PUBLIC_SUPABASE_URL` — Supabase project HTTPS URL (or server-only `SUPABASE_URL`)
   - `SUPABASE_SERVICE_ROLE_KEY` — Strictly server-only Supabase service-role/secret key
   - `CLOUDWISE_ADMIN_API_KEY` — Strictly server-only admin key required in `x-admin-key` for `PATCH` and `DELETE` on `/api/scenarios/[id]`
   - `CLOUDWISE_ROLL_NUMBER` — Roll number returned by `GET /health`
   - `NEXT_PUBLIC_APP_URL` — Deployed base URL
3. Run [`supabase/schema.sql`](./supabase/schema.sql) in the Supabase SQL Editor.
4. Run locally and verify:
   ```bash
   npm run dev
   npm test
   npm run lint
   npm run build
   ```

### API Endpoints

#### `GET /health`
Returns health status, student roll number, problem number (`2`), and active Git commit hash (includes both `roll_no`/`problem`/`commit` and legacy compatibility fields).

```json
{
  "status": "ok",
  "service": "CloudWise",
  "roll_no": "2500320100907",
  "problem": 2,
  "commit": "<git-commit-sha>",
  "rollNumber": "2500320100907",
  "problemNumber": 2,
  "commitHash": "<git-commit-sha>",
  "timestamp": "2026-12-22T15:00:00.000Z"
}
```

#### `POST /api/estimate`
Validates a workload JSON object and returns service/deployment recommendations, itemized 720-hour costs (including dynamic On-premise server count), assumptions, and 24-hour elasticity metrics (`400 Bad Request` on invalid fields).

```json
{
  "name": "College ERP Portal",
  "users": 1200,
  "storageGb": 250,
  "dataTransferOutGb": 400,
  "applicationMode": "custom-app",
  "osControlRequired": false,
  "dataResidency": "on-campus",
  "institutionScope": "single",
  "hourlyTraffic": [10,8,6,5,6,12,30,85,190,280,320,310,260,220,240,210,175,120,80,60,45,32,20,14]
}
```

#### `GET /api/scenarios`
Lists saved workload scenarios from Supabase PostgreSQL ordered by `updated_at` descending.

#### `POST /api/scenarios`
Validates workload inputs, computes recommendations/costs/elasticity, and persists a new scenario (`201 Created`). Publicly usable so anyone can save a scenario and obtain a shareable link.

#### `GET /api/scenarios/[id]`
Retrieves a single persisted scenario by UUID (`400` on invalid UUID, `404` when not found) for shareable `/scenario/[id]` pages.

#### `PATCH /api/scenarios/[id]` *(Admin-Protected)*
Updates a saved scenario and recomputes its analysis snapshot. Requires header `x-admin-key: <CLOUDWISE_ADMIN_API_KEY>` (`401` if missing, `403` if invalid, `503` if `CLOUDWISE_ADMIN_API_KEY` is unset on server).

#### `DELETE /api/scenarios/[id]` *(Admin-Protected)*
Deletes a saved scenario by UUID. Requires header `x-admin-key: <CLOUDWISE_ADMIN_API_KEY>` (`401` / `403` / `503` when unauthorized or unconfigured).

---

## 7. Important links

- **GitHub Repository:** https://github.com/rehanali432/Cloudwise_hackathon
- **Deployed Frontend URL:** https://cloudwise-hackathon-gold.vercel.app
- **Live Health Endpoint:** https://cloudwise-hackathon-gold.vercel.app/health
- **Architecture Diagram:** [`docs/architecture-diagram.png`](./docs/architecture-diagram.png)
- **Demo Video Outline:** [`docs/demo-video-outline.md`](./docs/demo-video-outline.md)
- **Demo Video URL:** _[Blank — insert recorded hackathon demo video link before submission]_

---

## 8. Declaration

- **AI Tools Declaration:** AI coding assistance (Google Antigravity) was used to assist scaffolding, UI refactoring, automated tests, and documentation drafting. Every formula, rate-card rule, security boundary, and deployment step was verified directly with `npm test`, `npm run lint`, and `npm run build`.
- **Own-Work Declaration:** Submitted by **Rehan Ali** (Roll Number `2500320100907`, GitHub `rehanali432`) for **ABES Cloud Hackathon 2026 — Problem Statement 2**. All calculations, system boundaries, and trade-offs can be explained independently during the viva.
