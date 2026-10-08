# DECISIONS LOG (ADR-lite)

## DEC-001: Security headers not applied on live site
- **Context:** `vercel.json` contains comprehensive security headers (CSP, COOP, X-Frame-Options, etc.). 
- **Validation:** Testing `GET https://engminaashraf.vercel.app/` directly against the live site confirms none of these headers are returned (only Vercel's default HSTS is present). `vercel.json` is syntactically valid JSON.
- **Root Cause:** UNVERIFIED. (Could be that this repo's `vercel.json` is not deployed, the site is deployed from a different branch/repo, or Vercel routing overrides it).
- **Decision:** Report as UNVERIFIED root cause. We will not change `vercel.json` until the deployment mechanism is clarified.

## DEC-002: Supabase RLS status
- **Context:** The anon key is exposed in 3 client-side JS files, and `admin.js` performs UPSERT/DELETE using it.
- **Validation:** Attempting to reach `lhzqvrdopycmzlzilfrr.supabase.co` results in a DNS resolution failure (`ENOTFOUND`). The Supabase project appears to be deleted or paused.
- **Root Cause:** The database endpoint is inactive.
- **Decision:** UNVERIFIED write permissions because the endpoint is unreachable. Treat as potentially open if reactivated, but not a live vulnerability at this exact moment.

## DEC-003: Splash timing vs LCP (PERF-001)
- **Context:** Splash animation blocks LCP candidate for ~7s.
- **Decision:** **Option A**. Render and load the actual page content immediately behind the Splash while the Splash remains visually on top. Do not block content rendering. Preserve the existing visual identity and rocket/logo-docking animation, but decouple it from content loading.
- **Consequences:** The LCP candidate (hero image/text) will trigger immediately on load, solving the ≥7s LCP delay while keeping the branding intact.
