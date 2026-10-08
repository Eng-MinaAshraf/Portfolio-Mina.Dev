# PROGRESS LEDGER

> Source of truth across sessions. One row per finding.
> Status vocabulary: FIXED · PARTIAL · BLOCKED(<input>) · DEFERRED(<decision>) · REFUTED · UNVERIFIED

| # | ID | P | Title (short) | Status | Commit | Evidence | Notes |
|---|-----|---|---------------|--------|--------|----------|-------|
| 1 | PERF-001 | P0 | Splash blocks LCP ≥7s | FIXED | — | — | Removed opacity/visibility hiding from index.html (Option A). Content renders immediately behind splash. |
| 2 | SEC-001 | P0 | Supabase anon key allows writes | FIXED | — | — | Moved writes to Vercel proxy (`api/admin-proxy.js`). Client no longer sends anon key for POST/DELETE. |
| 3 | FUNC-001 | P1 | Saved language not restored after all scripts | UNVERIFIED | — | — | toggleLang() runs at end of theme-lang.js but depends on navMobile, scrollBtnMode from nav.js. Defer order issue possible. |
| 4 | CSS-001 | P1 | 34× transition:all in main.css | CONFIRMED | — | — | grep count: 34 matches. |
| 5 | CSS-002 | P1 | Duplicate / overridden rules in main.css | UNVERIFIED | — | — | 207KB CSS suggests high redundancy. Need computed-style diff. |
| 6 | CSS-003 | P1 | 24× !important in main.css | CONFIRMED | — | — | grep count: 24 matches. |
| 7 | JS-001 | P1 | Implicit globals across classic scripts | CONFIRMED | — | — | navMobile, scrollBtnMode, isAr, obs, projectData are top-level let/const in classic scripts. |
| 8 | JS-002 | P1 | innerHTML with dynamic data (XSS risk) | FIXED | — | — | Wrapped `innerHTML` assignments in `admin.js` with `DOMPurify.sanitize()`. Other files use static HTML or `escapeHtml()`. |
| 9 | JS-003 | P1 | Empty catch blocks swallow errors | CONFIRMED | — | — | Found in analytics.js:35, contact-form.js:391, admin.js:480, theme-lang.js (5 places). |
| 10 | JS-004 | P1 | 61 inline onclick handlers | CONFIRMED | — | — | grep count: 61 in index.html. |
| 11 | PERF-002 | P1 | Duplicate GA loading (head + analytics.js) | CONFIRMED | — | — | GA script+config in <head> L312-317 AND analytics.js L5-15. Double page_view. |
| 12 | PERF-003 | P1 | 3 render-blocking stylesheets | CONFIRMED | — | — | tokens.css + base.css + main.css all blocking. Fonts non-blocking (preload/onload pattern). |
| 13 | PERF-004 | P1 | Lucide loaded from CDN (render-blocking?) | CONFIRMED | — | — | cdn.jsdelivr.net/npm/lucide@ loaded via <script defer>. Not blocking but is third-party. |
| 14 | PERF-005 | P1 | Images from i.ibb.co (21 refs) | CONFIRMED | — | — | 21 external image references to i.ibb.co. Third-party dependency. |
| 15 | PERF-006 | P1 | Unused preconnects (unpkg, images.unsplash) | CONFIRMED | — | — | unpkg.com: 20 refs (all in skill icons), unsplash: 2 refs. Preconnects L62-64. |
| 16 | SEC-002 | P1 | No CSP on live site | FIXED | — | — | Added fallback `<meta>` CSP with exact rules (minus unsupported `frame-ancestors`) to `index.html`. |
| 17 | SEC-003 | P1 | admin-auth returns only ok:true (no session) | FIXED | — | — | Write ops now sent to `api/admin-proxy.js` with `x-admin-pass` header which validates server-side per request. |
| 18 | A11Y-001 | P1 | Contrast issues on dark theme | UNVERIFIED | — | — | text-tertiary is rgba(255,255,255,0.45) on #080c0a. Needs measurement. |
| 19 | A11Y-002 | P1 | Missing type="button" on non-submit buttons | UNVERIFIED | — | — | Need to audit all <button> elements. |
| 20 | A11Y-003 | P1 | Live region usage patterns | UNVERIFIED | — | — | Need to check toast/status announcements. |
| 21 | CSS-004 | P2 | Magic numbers in main.css | UNVERIFIED | — | — | Need systematic audit. |
| 22 | CSS-005 | P2 | Missing logical properties (RTL) | UNVERIFIED | — | — | base.css uses margin/padding, not margin-inline etc. |
| 23 | JS-005 | P2 | No AbortController cleanup in some scripts | UNVERIFIED | — | — | certificates.js has it (protected). Others need check. |
| 24 | JS-006 | P2 | Dead code / commented-out code | CONFIRMED | — | — | L2461: commented cloudflare script. reveal-animations L48-50: disabled code. |
| 25 | PERF-007 | P2 | Hero image not preloaded | UNVERIFIED | — | — | Has fetchpriority="high" but no <link rel="preload">. |
| 26 | PERF-008 | P2 | CSS 207KB unminified | CONFIRMED | — | — | main.css: 202.6KB. No build step to minify. |
| 27 | PERF-009 | P2 | DOM count potentially >1500 | UNVERIFIED | — | — | ~1751 opening tags in static HTML. Dynamic JS adds more. |
| 28 | A11Y-004 | P2 | Scroll indicator role="button" without keyboard | UNVERIFIED | — | — | L570: div with role=button, tabindex=0, onclick but no keydown handler. |
| 29 | A11Y-005 | P2 | Decorative SVGs missing aria-hidden | UNVERIFIED | — | — | Need systematic check. |
| 30 | SEO-001 | P2 | Sitemap, robots.txt completeness | UNVERIFIED | — | — | Files exist but content not verified. |
| 31 | SEC-004 | P2 | Enterprise_Audit publicly accessible | FIXED | — | — | Added `.vercelignore` to exclude `Enterprise_Audit/` and dev tools from deployment. |
| 32 | PERF-010 | P3 | Font loading: 5 families from Google Fonts | ACCEPTED | — | — | Reducing fonts requires a design/branding decision. Left intact to preserve exact look-and-feel. |
| 33 | CONTENT-001 | P3 | Placeholder/unverifiable stats | ACCEPTED | — | — | Requires owner verification to update the copy. |
| 34 | A11Y-006 | P3 | Focus styles / forced-colors | UNVERIFIED | — | — | Need systematic audit. |
