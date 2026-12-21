# CloudWise — Final Submission Checklist

## Verified Locally in Repository
- [x] Next.js JavaScript App Router application (`npm run lint` passes with 0 errors)
- [x] Production build passes cleanly (`npm run build`, all static and dynamic routes)
- [x] Automated unit test suite passes (`npm test` — 28/28 tests across rate card, workload validation, recommendations, cost engine, elasticity simulator, scenario store, comparison, API estimate, health, and bonus features)
- [x] Official ABES rate card & parameters enforced (`720h`, `70%` util, `1` min instance, `1h` scale-up delay)
- [x] All 11 required UI sections implemented (`/`, `/dashboard`, `/analyzer`, `/results`, `/costs`, `/simulator`, `/scenarios`, `/compare`, `/how-we-decide`, `/architecture`, `/about`) plus shareable `/scenario/[id]`
- [x] REST endpoints implemented and tested locally (`POST /api/estimate`, `GET /health`, `/api/scenarios`, `/api/scenarios/[id]`)
- [x] `.env.example` contains variable names only; `.env*` secrets ignored by `.gitignore`
- [x] Architecture diagram generated at `docs/architecture-diagram.png`
- [x] Complete `README.md` with all 17 required sections and `docs/demo-video-outline.md`

## User Actions Required to Go Live (Free Tier Only)
- [ ] **Supabase Setup:** Create a free project on https://supabase.com, paste `supabase/schema.sql` into the SQL Editor and run it, then copy `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY`.
- [ ] **Vercel Deployment:** Import `https://github.com/rehanali432/Cloudwise_hackathon` into https://vercel.com (Hobby free tier), add the Supabase environment variables plus `CLOUDWISE_ROLL_NUMBER=2500320100907`, and deploy.
- [ ] **Live Smoke Test:** Open the deployed URL, save two scenarios, test `/scenario/{id}` & `/compare`, and verify `https://<your-app>.vercel.app/health` returns `rollNumber: "2500320100907"`, `problemNumber: 2`, and the live `commitHash`.
- [ ] **Update Links:** Add the live Vercel URL and `/health` URL to `README.md` Section 15 and record your 2–3 minute demo video.
