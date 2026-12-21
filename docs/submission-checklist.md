# CloudWise — Final Submission Checklist

## Verified Locally & Live in Production (Free Tiers Only)
- [x] Next.js JavaScript App Router application (`npm run lint` passes with 0 errors)
- [x] Production build passes cleanly (`npm run build`, all static and dynamic routes)
- [x] Automated unit test suite passes (`npm test` — 28/28 tests across rate card, workload validation, recommendations, cost engine, elasticity simulator, scenario store, comparison, API estimate, health, and bonus features)
- [x] Official ABES rate card & parameters enforced (`720h`, `70%` util, `1` min instance, `1h` scale-up delay)
- [x] All 11 required UI sections implemented (`/`, `/dashboard`, `/analyzer`, `/results`, `/costs`, `/simulator`, `/scenarios`, `/compare`, `/how-we-decide`, `/architecture`, `/about`) plus shareable `/scenario/[id]`
- [x] Supabase PostgreSQL free-tier project provisioned (`cloudwise` in `us-east-1`), schema applied (`public.scenarios` & `public.scenario_analyses` with RLS), and live CRUD (`POST`, `GET`, `PATCH`, `/scenario/{id}`, `DELETE`) verified
- [x] REST endpoints implemented and tested locally & on live Vercel (`POST /api/estimate`, `GET /health`, `/api/scenarios`, `/api/scenarios/[id]`)
- [x] Deployed to Vercel free Hobby tier: https://cloudwise-hackathon-gold.vercel.app
- [x] Live `/health` verified (`rollNumber: "2500320100907"`, `problemNumber: 2`, live Git commit SHA): https://cloudwise-hackathon-gold.vercel.app/health
- [x] `.env.example` contains variable names only; `.env*` secrets ignored by `.gitignore`
- [x] Architecture diagram generated at `docs/architecture-diagram.png`
- [x] Complete `README.md` with all 17 required sections and `docs/demo-video-outline.md`

## Final Presentation Step
- [ ] **Record Demo Video:** Record a 2–3 minute walkthrough following `docs/demo-video-outline.md`.
