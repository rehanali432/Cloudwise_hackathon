# CloudWise — Final Submission Checklist

## Verified Locally & Live on Vercel (Free Tiers Only)
- [x] Next.js JavaScript App Router application (`npm run lint` passes with 0 errors)
- [x] Production build passes cleanly (`npm run build`, all static and dynamic routes)
- [x] Automated unit test suite passes (`npm test` — 31/31 tests across rate card, workload validation, recommendations, cost engine, elasticity simulator, scenario store, comparison, API estimate, health, bonus features, and Supabase security hardening)
- [x] Official ABES rate card & parameters enforced (`720h`, `70%` util, `1` min instance, `1h` scale-up delay)
- [x] All 11 required UI sections implemented (`/`, `/dashboard`, `/analyzer`, `/results`, `/costs`, `/simulator`, `/scenarios`, `/compare`, `/how-we-decide`, `/architecture`, `/about`) plus shareable `/scenario/[id]`
- [x] Supabase PostgreSQL free-tier project provisioned (`cloudwise`, `qwhkuyfseqqhdcifcldo`, `us-east-1`), schema applied (`public.scenarios` & `public.scenario_analyses` with restrictive server-only RLS)
- [x] `NEXT_PUBLIC_SUPABASE_URL`, `CLOUDWISE_ROLL_NUMBER=2500320100907`, and `NEXT_PUBLIC_APP_URL` configured on Vercel (`cloudwise-hackathon`)
- [x] Deployed to Vercel free Hobby tier: https://cloudwise-hackathon-gold.vercel.app
- [x] Live `/health` and `POST /api/estimate` verified on production (`rollNumber: "2500320100907"`, `problemNumber: 2`)
- [x] `.env.example` contains variable names only; `.env*` secrets ignored by `.gitignore`
- [x] Architecture diagram generated at `docs/architecture-diagram.png`
- [x] Complete `README.md` with all 17 required sections and `docs/demo-video-outline.md`

## Final Action Required for Live Production DB Writes
- [ ] **Add `SUPABASE_SERVICE_ROLE_KEY`:** Copy your `service_role` secret key from `https://supabase.com/dashboard/project/qwhkuyfseqqhdcifcldo/settings/api` into Vercel (`cloudwise-hackathon` -> Settings -> Environment Variables) and `.env.local`, then trigger a redeploy in Vercel so `/api/scenarios` and `/scenario/{id}` authenticate server-side against PostgreSQL.
- [ ] **Record Demo Video:** Record a 2–3 minute walkthrough following `docs/demo-video-outline.md`.
