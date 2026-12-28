# Rebox Verify — Roadmap

## Done
- [x] Device detection (`components/intelligence/device-detection.tsx`, `/device` page)
- [x] IMEI provider adapter (`lib/rebox/providers/imei-info.ts`)
- [x] Evidence persistence & hashing (`persist-device-evidence.ts`, `register-physical-device-with-evidence.ts`)
- [x] Device passport schema & AI context builder (`lib/rebox/passport.ts`)
- [x] Upgraded Navbar (mega-menu + mobile drill-down drawer) & Cart UI

## Next Up (When Ready)
- [ ] **Supabase Account Fix:** Check `public.users` row / RLS `SELECT` policy for `app/account/page.tsx`
- [ ] **Trust Report UI:** Build `components/intelligence/trust-report.tsx` consuming `buildDevicePassport()` with honest status badges (`Verified`, `Clear`, `Flagged`, `Not Checked`, `Unavailable`)
- [ ] **Stage 2 — Blacklist & Carrier Lock:** Plug authoritative blacklist/carrier check endpoint into `lib/rebox/providers/imei-info.ts` and record `checkedAt` timestamp + raw payload
- [ ] **Stage 3 — Diagnostics & Scoring:** Implement `lib/rebox/diagnostics.ts`, `score.ts`, `trust.ts`, and rename/implement `valutaion.ts` -> `valuation.ts`
- [ ] **Stage 4 — AI Layer:**
  - Plain-English explanation endpoint reading ONLY `passport.aiContext`
  - Screenshot / About-screen OCR upload to auto-fill Model + Model Number + IMEI 

  what potential features could i add
