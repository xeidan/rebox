# Rebox Verify — Roadmap

> **North Star:** Move Rebox beyond a standard used-tech marketplace into a verifiable **device trust & intelligence platform**—where every listing has an auditable, tamper-proof passport, honest diagnostics, and AI explanations grounded strictly in evidence.

---

## Done (Completed Milestones)
- [x] **Storefront UI & Theme Polish (`feat/electric-ui-upgrade`)**
  - Unified color palette: `#f8f7fb` background, `#211832` plum, `#6b50c9` brand violet.
  - Upgraded `components/layout/navbar.tsx` with smooth hover-intent + click-toggle mega-menu, staggered card entrances, and mobile drill-down drawer.
  - Fixed 404s across all 8 category pages (`great-deals`, `smartphones`, `laptops`, `tablets`, `gaming`, `smartwatches`, `audio`, `accessories`) via `KNOWN_CATEGORIES` fallback in `app/products/[category]/page.tsx`.
  - Cleaned up TypeScript types in `ProductGrid` and `CategoryPage`.
- [x] **Device Detection:** Client-side hardware/OS detection (`components/intelligence/device-detection.tsx`, `/device` page).
- [x] **IMEI Provider Adapter:** Modular lookup adapter (`lib/rebox/providers/imei-info.ts`).
- [x] **Evidence Persistence & Hashing:** SHA-256 evidence hashing and device registration (`persist-device-evidence.ts`, `register-physical-device-with-evidence.ts`).
- [x] **Device Passport Schema & AI Context Builder:** Structured schema + strict `aiContext` serializer (`lib/rebox/passport.ts`).
- [x] **Cart & Checkout UI:** Polished shopping cart and checkout layout.

---

## Phase 1 — Flagship Frontend Trust & Differentiators (No DB Changes Needed)
- [ ] **Trust Report / Device Passport UI (`components/intelligence/trust-report.tsx`)**
  - Consume `buildDevicePassport()` output to render a crisp, buyer-facing verification report.
  - Display **honest status badges** only: `Verified`, `Clear`, `Flagged`, `Not Checked`, `Unavailable` (no fabricated scores).
  - Show SHA-256 evidence hash preview, verification timestamp, and copyable passport ID.
- [ ] **Public Verification Page (`app/verify/[passportId]/page.tsx`)**
  - Shareable link buyers can open from WhatsApp, Instagram, or Jiji to confirm a device's report hasn't been tampered with.
  - Add a **downloadable/scannable QR Verification Card** for sellers to attach to listings (tracks real verification scan counts).
- [ ] **Interactive Trade-In / Swap Estimator (`/trade-in`)**
  - Multi-step client calculator: `Category → Model → Storage → Condition (Flawless / Good / Fair / Cracked)` → instant estimated swap range in Naira (₦).
  - Direct CTA: *"Apply ₦X toward a verified upgrade"*.
- [ ] **Side-by-Side Device Compare Drawer**
  - Toggle "Compare" on product cards in `/products` and `/products/[category]` to slide up a tray comparing Price, Storage, Condition Grade, Rebox Verify Status, and Warranty.
- [ ] **Honest Condition Grade Guide & "What Rebox Checks" Modal**
  - Clickable info modal on condition badges explaining exact cosmetic/functional standards (screen, battery health %, Face ID/biometrics, cameras, ports).
- [ ] **Hero Image Polish**
  - Replace the baked-in `92/100` visual in `components/home/hero/index.tsx` `imageSrc` with a clean device render so the score is driven honestly by real verification state.

---

## Phase 2 — Supabase Account & Data Integrity (Deferred)
- [ ] **Supabase Account Fix:** Audit `public.users` row creation trigger and RLS `SELECT` policy for `app/account/page.tsx`.
- [ ] **Seed Categories Table:** Populate all 8 storefront slugs in `categories` so live DB records take priority over the `KNOWN_CATEGORIES` fallback.
- [ ] **Price-Drop & Restock Alerts:** Wire `"Notify me when under ₦X"` alerts from empty category states / listings into Supabase.

---

## Phase 3 — Verification Engine & Stage 2–3 Backend
- [ ] **Stage 2 — Blacklist & Carrier Lock**
  - Plug an authoritative blacklist & carrier-lock check endpoint into `lib/rebox/providers/imei-info.ts`.
  - Persist `checkedAt` ISO timestamp and raw immutable provider payload alongside its hash.
- [ ] **Stage 3 — Transparent Diagnostics, Scoring & Valuation**
  - Implement `lib/rebox/diagnostics.ts` (structured checklist: battery, display, cameras, biometrics, ports, speakers).
  - Implement `lib/rebox/score.ts` (reproducible, weighted calculation—no black-box numbers).
  - Implement `lib/rebox/trust.ts` (maps raw evidence + timestamps to honest trust tiers).
  - Rename and implement `lib/rebox/valutaion.ts` → `lib/rebox/valuation.ts` (market-calibrated Naira pricing engine).

---

## Phase 4 — Evidence-Grounded AI Layer
- [ ] **Hallucination-Free AI Risk Brief**
  - Create an API endpoint that reads **only** `passport.aiContext` and outputs a plain-English buyer summary (e.g., *"Carrier unlocked, clear for Nigerian GSM networks; battery health not independently checked"*).
- [ ] **OCR "About Phone" Screenshot Parser**
  - Allow sellers/buyers to upload an iOS (*Settings → General → About*) or Android (*About Phone*) screenshot to auto-extract **Model, Model Number, Serial, and IMEI**, reducing manual entry fraud/errors.

---

## Phase 5 — Ecosystem & Infrastructure (Global Talent Evidence)
- [ ] **Public Verification API (`GET /api/v1/passport/[id]`)**
  - Read-only JSON endpoint returning public verification status, `checkedAt`, and evidence hash so external marketplaces and vendors can verify Rebox passports programmatically.
- [ ] **Embeddable `<ReboxBadge />` Widget**
  - Lightweight script/component independent Nigerian tech vendors can drop on their own sites or WhatsApp storefronts to display live verified status.
- [ ] **Open-Source Passport Schema**
  - Publish the JSON schema & verification status specification on GitHub (MIT license) as a reusable standard for emerging-market used-device trust.
- [ ] **Impact Telemetry Dashboard**
  - Track verifiable metrics: total devices verified, QR scans, flagged/blocked IMEIs, and partner vendors integrated.

---

## Housekeeping
- [ ] Remove unused backup files (`app/products/page.tsx.backup`, `components/home/hero/index.tsx.backup`, `device-detection.ts.backup`).
- [ ] Rename `valutaion.ts` → `valuation.ts`.
- [ ] Run quick desktop + mobile QA pass across `/`, `/products/great-deals`, `/cart`, `/checkout`, and `/account`.