# CloudWise

**Problem Statement 2 — Cloud Service and Cost Advisor** | ABES Cloud Hackathon 2026

CloudWise is a cloud service-model and deployment-model recommendation platform with monthly cost estimation and 24-hour elasticity simulation.

> **Current Status:** Phase 1 (P1) — Repository Inspection and Project Foundation complete.

---

## Technology Stack

- **Framework:** Next.js (App Router, JavaScript)
- **Styling:** Tailwind CSS
- **UI Utilities & Icons:** `clsx`, `tailwind-merge`, `class-variance-authority`, `lucide-react`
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
└── src/
    ├── app/              # Next.js App Router pages and global styles
    └── lib/              # Shared utilities and project metadata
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

4. Run lint and production build checks:

   ```bash
   npm run lint
   npm run build
   ```
