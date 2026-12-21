# CloudWise

**Problem Statement 2 — Cloud Service and Cost Advisor** | ABES Cloud Hackathon 2026

CloudWise is a cloud service-model and deployment-model recommendation platform with monthly cost estimation and 24-hour elasticity simulation.

> **Current Status:** Phase 10 (P10) — REST API and Health Endpoint complete.

---

## Technology Stack

- **Framework:** Next.js (App Router, JavaScript)
- **Styling:** Tailwind CSS v4 with custom CloudWise tokens
- **UI Primitives & Icons:** Custom `cva` primitives (`src/components/ui`), `lucide-react`
- **Charts:** `recharts`
- **Database (Planned in P8):** Supabase PostgreSQL (Free Tier)
- **Deployment Target:** Vercel (Free Tier)

---

## Project Structure

```text
.
├── .env.example          # Environment variable names only (no secrets)
├── eslint.config.mjs     # ESLint flat configuration
├── jsconfig.json         # Path alias configuration (@/* -> ./src/*)
├── next.config.mjs       # Next.js configuration
├── package.json          # Project dependencies and scripts
├── public/               # Static assets
├── tests/                # Automated Node test suites
└── src/
    ├── app/              # App Router pages, global styles, and (workspace) shells
    ├── components/       # Brand identity, layout shells, and reusable UI primitives
    └── lib/              # Design tokens, navigation config, and utilities
```

---

## Local Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env.local` and fill in values as later phases introduce database and metadata settings:

   ```bash
   cp .env.example .env.local
   ```

3. Run the development server:

   ```bash
   npm run dev
   ```

4. Run automated checks (`test`, `lint`, and `build`):

   ```bash
   npm test
   npm run lint
   npm run build
   ```

---

## REST API Reference

### `GET /health`

Returns service readiness, configurable student roll number, problem number `2`, and active Git commit hash.

**Example Response (`200 OK`):**

```json
{
  "status": "ok",
  "service": "CloudWise",
  "rollNumber": "2500320100907",
  "problemNumber": 2,
  "commitHash": "<git-commit-sha>",
  "timestamp": "2026-12-21T16:55:00.000Z"
}
```

### `POST /api/estimate`

Validates workload JSON and returns recommendations, itemized rate-card costs, total monthly costs, calculation assumptions, and 24-hour elasticity summary.

**Example Request:**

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
  "hourlyTraffic": [
    10, 8, 6, 5, 6, 12, 30, 85, 190, 280, 320, 310,
    260, 220, 240, 210, 175, 120, 80, 60, 45, 32, 20, 14
  ]
}
```

**Example Response (`200 OK`):**

- `recommendedServiceModel`: `{ model, title, ruleId, reasons, assumptions, alternatives }`
- `recommendedDeploymentModel`: `{ model, title, ruleId, reasons, assumptions, alternatives }`
- `iaasCostBreakdown`, `reservedIaasCostBreakdown`, `paasCostBreakdown`, `saasCostBreakdown`, `onPremiseCostBreakdown`
- `storageAndDataTransfer`: `{ storageGb, storageCostInr, dataTransferOutGb, transferCostInr }`
- `totalMonthlyCosts`: `{ onDemandIaasInr, reservedIaasInr, paasInr, saasInr, onPremiseInr, cheapestOption, cheapestMonthlyCostInr, recommendedOption, recommendedMonthlyCostInr }`
- `calculationAssumptions`: string array documenting 720-hour cycle, 70% utilization, and ancillary rules.

### Scenario Persistence Endpoints

- `GET /api/scenarios` — List persisted scenarios from Supabase PostgreSQL
- `POST /api/scenarios` — Save a validated workload scenario and computed analysis
- `GET /api/scenarios/{id}` — Retrieve a single scenario by UUID
- `PATCH /api/scenarios/{id}` — Update an existing scenario and recompute its analysis
- `DELETE /api/scenarios/{id}` — Delete a saved scenario by UUID
