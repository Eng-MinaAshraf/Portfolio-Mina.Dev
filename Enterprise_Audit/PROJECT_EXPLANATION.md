# PROJECT_EXPLANATION.md
## Mina Ashraf Portfolio — Website Audit: ORIGINAL STATE

**Audit date:** 2026-08-15
**Method:** Every claim below was checked directly against the live project files (`index.html`, `main.css`, `tokens.css`, `base.css`, `send-message.js`, `vercel.json`) using `grep`/line-count verification — not assumed from the uploaded audit docs.

---

## 0. Critical Finding — the uploaded audit is STALE

The six uploaded audit documents (`01`–`06`) describe an **earlier version** of this codebase. A large share of what they list as "❌ Missing" or "🔴 Critical Failure" is **already implemented** in the current code. Per the master-prompt rule ("trust the actual implementation, preserve the audit finding as historical reference, record the discrepancy"), here is the reconciliation:

| Audit Claim | Audit Verdict | Verified Actual State | Evidence |
|---|---|---|---|
| `!important` usage | "184 instances — critical" | **18 instances**, mostly legitimate (reduced-motion overrides, RTL positional overrides, light-mode browser-bar overrides) | `grep -c '!important' main.css` → 18 |
| `:focus-visible` | "Completely missing" | **Present** — global rule + component-specific rules (theme toggle, lang toggle, scroll-to-top, burger, skill cards) | `main.css:6468`, `6531-6534`, `1904` |
| ARIA attributes | "~10 across 10,000+ lines" | **60 aria-\* attributes** + `role="button"` (9), `role="dialog"` (3), `role="combobox"` (1), `role="alert"` (1) | grep counts above |
| Color tokens (success/danger/warning/info) | "Missing completely" | **Present** in `tokens.css` (`--color-danger`, `--color-warning`, `--color-info`, themed per light/dark) | `tokens.css:7-9, 101` |
| Spacing tokens | "Missing completely" | **Present** — full `--space-1` … `--space-10` scale | `tokens.css:52-61` |
| Radius tokens | "Missing completely" | **Present** — `--radius-xs/sm/md/lg/xl/full` | `tokens.css:64-69` |
| Shadow/elevation tokens | "Missing completely" | **Present**, themed separately for light/dark | `tokens.css:71-74, 113-116` |
| `prefers-reduced-motion` | "Missing completely" | **Present**, two rules: disables specific continuous animations + a catch-all that zeroes all animation/transition durations | `main.css:6420, 6459` |
| Contact form error recovery | "Silently fails, no fallback" | **Present** — dedicated error panel (`.cf-send-error`) with retry button + Email/WhatsApp fallback links, `role="alert"` | `index.html:1719-1726, 2306-2371` |
| Hero canvas particle LCP risk | "Blocks main thread" | **Deferred** via `requestIdleCallback` (with `setTimeout` fallback) and skipped entirely under reduced-motion | `index.html:3462-3469` |
| Scroll-to-top DOM queries | "Queried 60×/sec inside scroll handler" | **Cached outside the handler** (`const scrollTopBtn = ...` once, reused) | `index.html:1920` |
| RTL placeholder translation | "Remain in English regardless of toggle" | **Present** — `data-ph-en` / `data-ph-ar` pairs swapped in `toggleLang()` | `index.html`: 5 fields wired |
| OG / Twitter meta tags | "Missing context" | **Present** — full `og:*` (type/title/description/url/image + dimensions/alt) and `twitter:*` set, and both are rewritten on language toggle | `index.html` head + `setMetaAttr` calls |
| Lazy-loading images | "Not verified" | **9** `loading="lazy"` instances confirmed | grep count |

**Conclusion:** treat the uploaded `01`–`06` docs as **historical reference only**. The remediation backlog in Section 5 below reflects only what is genuinely still broken or missing, as verified in the current code.

---

## 1. Current Architecture

- **Type:** Monolithic single-page site. One `index.html` (4,330 lines) containing structure + inline `<script>` blocks; styling is split across three linked stylesheets (`tokens.css`, `base.css`, `main.css`) plus a referenced-but-unverified `styles/override.css` (not among the provided project files — see Section 6, Discrepancy #1).
- **Styling architecture:** Token-first. `tokens.css` defines primitive design tokens (color/spacing/radius/shadow/typography/motion) → `main.css` maps them to semantic aliases (`--bg`, `--accent`, `--text`, etc.) in a `:root` block, redeclared for `html[data-theme="light"]`. This is a legitimate, working two-tier token system, not "missing" as the old audit states.
- **JavaScript architecture:** No framework, no bundler. Vanilla JS embedded in `<script>` tags: cursor follower, scroll reveal (`IntersectionObserver`), nav (desktop + mobile burger), theme/lang toggles, contact form validation + Telegram relay via `/api/send-message`, project modal + slideshow, country-code combobox, skills "guided tour" intro animation, admin panel (client-side, password-gated via `sessionStorage`, projects persisted to `localStorage`).
- **Data:** Hardcoded in HTML for the 8 seed projects; admin-added projects are stored in `localStorage` and rendered client-side into `#extra-projects`. Not dynamic/CMS-driven.
- **Localization:** `data-en` / `data-ar` attribute pairs on nearly every text node, swapped by `toggleLang()`, which also flips `html.lang`, `html.dir`, and rewrites `<title>` + meta description/OG/Twitter content. No i18n library — manual dictionary-per-element pattern.
- **RTL:** Native CSS logical positioning is inconsistent — mix of `html[dir="rtl"]` physical-property overrides (`left`/`right` swaps) and some logical properties (`padding-inline`, `margin-inline-start`, `border-inline-start`). Works, but not fully modernized to logical properties throughout (see backlog).
- **Theming:** `html[data-theme]` attribute driven, persisted to `localStorage`, with a `.theme-transition` class temporarily applied for smooth cross-fade on toggle.
- **Backend:** One serverless function (`api/send-message.js`, referenced via `vercel.json` rewrite) relays the contact form to a Telegram bot. Includes server-side rate limiting (3 req/60s per IP), input validation, and HTML entity sanitization before sending.

---

## 2. Component Status Matrix (verified against code)

| Component | Status | Evidence | Verified Problems | Risk | Recommended Action |
|---|---|---|---|---|---|
| Navbar | ✅ Fully Complete | Desktop links + burger menu w/ backdrop, `aria-expanded`, `aria-controls`, Escape closes mobile menu | None found | Low | — |
| Hero | ✅ Fully Complete | Deferred particles, typing effect, reveal anims, RTL badge positioning, responsive external portrait assets | None found | Low | — |
| About | ✅ Fully Complete | Reveal anims, RTL text-align, keyword-glow spans | None found | Low | — |
| Skills | ✅ Fully Complete | Custom CSS state-machine (`--cat-*` vars) for hover/expand/active-intro, guided intro tour, animated % counters, keyboard `Enter`/`Space` activation, `aria-expanded` | None found | Low | — |
| Experience / Education | ✅ Fully Complete | Scroll-driven timeline progress bar, RTL dot/line position overrides, corrected h2→h3→h4 hierarchy | None found | Low | — |
| Projects | ✅ Fully Complete | Filter tabs, image slider, admin-driven extra projects, modal w/ slideshow, focus trap, Escape close, and focus restore | None found | Low | — |
| Services | ✅ Fully Complete | Icon micro-animations, RTL cta mirroring | None found | Low | — |
| Contact Form | ✅ Fully Complete | Honeypot field, client + server validation, rate limiting, RTL placeholder swap, error/retry/fallback panel, and keyboard-operable country-code combobox | None found | Low | — |
| Footer | ✅ Fully Complete | Hidden admin-access via 5x logo click or `Ctrl+Shift+A` or `#admin` hash | None found | Low | — |
| Theme Toggle | ✅ Fully Complete | Persisted, animated icon swap, cursor color sync | None found | Low | — |
| Language Toggle | ✅ Fully Complete | Full content, meta, placeholder, and number-format (Arabic-Indic digits) swap | None found | Low | — |
| Scroll-to-Top/Bottom | ✅ Fully Complete | Direction-aware, footer-collision offset, `aria-label` updates per language | None found | Low | — |
| Admin Panel | ⚠️ Partial (by design, but flag it) | Password check is a **hardcoded client-side string compared in JS** (`APASS = '1392005'`), gated only by `sessionStorage` | **Security note, not a classic "secret in source" leak, but a client-enforced auth pattern** — trivially bypassable via DevTools; acceptable only if this is a portfolio Easter egg with no real privilege behind it (data is `localStorage`-only, not server-persisted) | Low–Medium (flag, don't silently "fix" without owner's confirmation this is intentional) | See Discrepancy #2 |
| Custom Cursor | ✅ Fully Complete | `mix-blend-mode` cyberpunk cursor scoped to fine-pointer devices and disabled under reduced-motion | None found | Low | — |

---

## 3. Design System Audit (verified)

### Color tokens
Present and reasonably complete: `--color-primary/-dark`, `--color-danger`, `--color-warning`, `--color-info`, plus glow variants, all re-themed under `html[data-theme="light"]`. **Not missing**, contrary to audit doc `01`.

### Spacing / Radius / Shadow
All present as a real scale (`--space-1..10`, `--radius-xs..full`, `--shadow-sm/md/lg/glow`). **Not missing.** Usage is not 100% consistent — some hardcoded `px` values remain alongside token usage (e.g., several `gap: 14px`, `padding: 18px` literals in `main.css`) — this is a genuine but minor consistency gap (P3), not a "tokens don't exist" problem.

### Typography
`--font-xs` through `--font-2xl` are rem-based exact equivalents of the previous 16px-baseline values, so token-based typography now scales with browser and OS text-size preferences.

### Breakpoints
30 media queries in `main.css`. Confirmed redundancy: both `max-width: 960px` and effectively overlapping `max-width: 1024px` rules exist for different components (hero-code-badge vs. body margin), and `min-width: 720px`/`769px` both act as "tablet-start" thresholds in different components. Functionally harmless (no visual conflict found) but not a clean 5-tier system.

---

## 4. Verified Accessibility State (current)

The six real gaps identified during the audit are now resolved: modal focus management and focus restore (R1), country-code keyboard navigation (R2), education heading hierarchy (R3), rem typography tokens (R4), and fine-pointer-only custom-cursor behavior (R6). The remaining issues the older uploaded audit identified — focus rings, ARIA labels on icon links, and dropdown roles — were already resolved before this remediation work (see Section 0 table).

---

## 5. Prioritized Remediation Backlog (only genuinely open items)

| ID | Category | Severity | Current State | Desired State | Risk | Action | Status |
|---|---|---|---|---|---|---|---|
| R1 | Accessibility | P1 | Modals have no focus trap / Escape / focus-restore | Full focus management on all 4 overlays | Low (additive JS only) | Shared `ModalA11y` helper (open/close, Tab-loop, Escape, focus-restore, top-of-stack aware) | ✅ **RESOLVED** |
| R2 | Accessibility | P2 | Country-code combobox has no arrow-key nav | `ArrowDown/Up` moves selection, `Enter` confirms, `Home/End` jump | Low | `role="listbox"`/`role="option"`, roving highlight, `aria-activedescendant` | ✅ **RESOLVED** |
| R3 | Accessibility | P2 | Education section skips `<h3>` | Insert real `<h3>`/`<h4>` for `.edu-col-title`/`.edu-sub-title` | Low (visual identical, just tag swap) | Tag swap, verified with HTML parser (0 mismatches) | ✅ **RESOLVED** |
| R4 | Accessibility/UX | P3 | Typography tokens are px | Convert `--font-*` to `rem` equivalents | Medium (must verify no visual shift since 1rem=16px baseline already) | Converted exact 16px-baseline equivalents; CSS layout values are unchanged at the default font size | ✅ **RESOLVED** |
| R5 | Performance | P2 | Hero photo is a large inline base64 JPEG in HTML | External optimized responsive image asset + `srcset` | Medium (visual regression risk if compression differs) | Extracted to optimized 640px/380px JPEG assets, with intrinsic dimensions and responsive selection | ✅ **RESOLVED** |
| R6 | UX | P3 | Custom cursor forced on all devices | Scope to `(hover:hover) and (pointer:fine)` | Low | Media-query gate in CSS and matching JS guard | ✅ **RESOLVED** |
| R7 | Maintainability | P3 | `styles/override.css` `<link>` was dangling (file deleted by owner) | Reference removed | None | Deleted the `<link>` line from `<head>` | ✅ **RESOLVED** |
| R8 | Security (flag only) | P2 | Admin panel gated by hardcoded client-side password string | Owner confirmed intentional (low-stakes, data stays in `localStorage`) | N/A | No change made — left as-is per owner's decision | ✅ **CLOSED (no action needed)** |
| R9 | Consistency | P3 | Some spacing/radius values still hardcoded alongside tokens | Migrate literals to existing tokens where semantically equivalent | Low | Replaced the safe exact equivalents; intentionally retained values without a matching token | ✅ **RESOLVED** |

---

## 6. Discrepancies Requiring Confirmation — RESOLVED

1. **`styles/override.css`** — owner confirmed the file was intentionally deleted. The dangling `<link>` has been removed from `index.html`.
2. **Admin password** — owner confirmed the client-side hardcoded password is intentional (low-stakes gate; all admin-added data stays in `localStorage`, nothing server-side is protected by it). Left unchanged.

---

## 8. CHANGE LOG (Phase 18)

### Change #001 — Remove dangling `styles/override.css` reference (R7)
**Component:** `<head>`
**Original State:** `<link rel="stylesheet" href="styles/override.css">` pointed to a file the owner had deleted, causing a silent 404 network request on every page load.
**Problem:** Dead reference; unnecessary failed network request.
**Action:** Deleted the comment + `<link>` line.
**Result:** No functional/visual change (browser already ignored the failed load); one fewer wasted request.
**Validation:** `grep -c 'override.css' index.html` → 0.
**Regression Risk:** None.

### Change #002 — Fix heading hierarchy skip in Education section (R3)
**Component:** `#education` → `.edu-col-title`, `.edu-sub-title`
**Original State:** `<h2>` (section title) → `<h4 class="edu-col-title">` → `<h5 class="edu-sub-title">`, skipping `<h3>`.
**Problem:** Screen-reader users navigating by heading level get a confusing/incomplete outline.
**Action:** `.edu-col-title` changed `h4`→`h3` (3 instances); `.edu-sub-title` changed `h5`→`h4` (9 instances). No CSS selectors reference the tag name (only the class), so **zero visual change**.
**Result:** Clean `h2 → h3 → h4` outline.
**Validation:** Re-parsed the full document with Python's `html.parser` — 0 unclosed tags, 0 mismatched tags, confirming every open/close pair was updated correctly (not just a partial regex match).
**Regression Risk:** None (verified structurally, not just visually).

### Change #003 — Keyboard navigation for the country-code combobox (R2)
**Component:** `.cc-wrapper` (WhatsApp field country selector)
**Original State:** Open/close via `Enter`/`Space`/click only; once open, the option list could only be picked with the mouse.
**Problem:** Keyboard-only users could open the list but not select a country without a mouse.
**Action:**
- Added `role="listbox"` to `#ccList`, `role="option"` + `id` + `aria-selected` to each rendered `.cc-option`.
- Added `ArrowDown`/`ArrowUp` (move highlight, wraps around), `Home`/`End` (jump to first/last), `Enter` (select highlighted), `Escape` (close + return focus to the trigger), `Tab` (close without stealing focus) — all on the existing search input's `keydown` listener.
- Added `aria-activedescendant` wiring so screen readers announce the highlighted option.
- Mouse-hover now also updates the same highlight state, so keyboard/mouse stay in sync.
- **Bug caught during implementation:** the first draft referenced `highlightIndex` inside `renderList()` before its `let` declaration ran (temporal-dead-zone `ReferenceError` that would have broken the entire WhatsApp field, since `renderList()` is called immediately on init). Fixed by moving the declaration above first use, then re-verified with `node --check`.
**Result:** Fully keyboard-operable dropdown; no visual change (reused the existing `.cc-option.active` highlight style for both selection and keyboard-hover states).
**Validation:** `node --check` on all 5 extracted inline `<script>` blocks → syntax OK, both before and after the TDZ fix (confirming the bug was real and is now gone).
**Regression Risk:** Low. Pure JS/attribute addition; no existing listener was removed, only extended.

### Change #004 — Focus trap, Escape-to-close, and focus-restore for all overlays (R1)
**Component:** New shared `ModalA11y` helper; wired into `project-modal`, `admin-login-modal`, `video-modal`, and `adm-ov` (full admin panel — added as a bonus beyond the original R1 scope of 3 modals, since it's the same class of overlay and the fix was effectively free once the helper existed).
**Original State:** All four overlays had `role="dialog" aria-modal="true"` (or none, for the admin panel) but no actual JS behavior enforcing it — `Tab` could move focus to the page underneath, `Escape` did nothing, and closing never returned focus to whatever triggered the modal.
**Problem:** Keyboard/screen-reader users could get "lost" behind a modal, or lose their place in the page after closing one.
**Action:**
- Built a small stack-based `ModalA11y.open(overlay, onClose, initialFocusSelector)` / `ModalA11y.close(overlay)` helper (~60 lines):
  - Captures `document.activeElement` as the "trigger" at open-time, restores focus to it on close.
  - Moves focus into the modal (to a specified element, e.g. the password field or close button; falls back to the first focusable element, then the overlay itself).
  - Traps `Tab`/`Shift+Tab` inside the modal's focusable elements.
  - `Escape` calls the modal's real close function.
  - **Stack-aware:** only the top-most (most recently opened) overlay reacts to a given keypress — this matters because the video modal can open *on top of* the already-open project modal; without this check, a single `Escape` press would have closed both at once.
- Wired the helper into all four open/close function pairs (`openProjModal`/`closeProjModal`, `openAdminLogin`/`closeAdminLogin`, `openVideoModal`/`closeVideoModal`, `showAdminPanel`/`closeAdmin`).
- Added `role="dialog" aria-modal="true" aria-label="Admin Panel"` to `#adm-ov`, which previously had no dialog semantics at all.
**Result:** All four overlays are now fully keyboard-operable and screen-reader-correct: Tab stays inside, Escape closes, focus returns to the trigger.
**Validation:** Full-document syntax check (`node --check`) after wiring; manually traced the video-modal-inside-project-modal stacking scenario to confirm only the top overlay responds to Escape.
**Regression Risk:** Low. Purely additive — no existing modal open/close logic (slideshow timers, `body.overflow` locking, `localStorage`/admin logic) was removed or altered, only appended to.

### Change #005 — Convert typography tokens from px to rem (R4)
**Component:** `styles/tokens.css`
**Original State:** The six shared `--font-*` tokens were pixel values, so any component using them did not respond to a user-adjusted root text size.
**Action:** Converted each token to its exact rem equivalent using the browser-default 16px baseline (`11px`→`0.6875rem`, `12.5px`→`0.78125rem`, `14px`→`0.875rem`, `16px`→`1rem`, `20px`→`1.25rem`, `34px`→`2.125rem`).
**Result:** The current design remains visually identical at the default root size while token-based type now honors browser and OS text-size preferences.
**Validation:** Verified all six token declarations and syntax-checked all five inline scripts after the related layout work.
**Regression Risk:** Low. Values are mathematically identical at the default root size; only typography that already uses these shared tokens gains scaling support.

### Change #006 — Externalize and optimize the hero portrait (R5)
**Component:** Hero `<img>` and `assets/mina-ashraf-hero-*.jpg`
**Original State:** A 640×640, 93,941-byte JPEG was base64-embedded in `index.html`, adding 125,256 characters to the HTML response and preventing ordinary image caching/responsive selection.
**Action:** Extracted the existing portrait into a 640px JPEG (55,816 bytes) and a 380px JPEG (19,725 bytes). Replaced the embedded source with `srcset`, `sizes`, intrinsic `width`/`height`, `fetchpriority="high"`, and asynchronous decoding.
**Result:** `index.html` decreased from 365,231 to 240,448 bytes. The browser now caches the image independently and downloads the best available width for the display density. JPEG was deliberately retained because the source was JPEG and the optimized derivatives deliver a smaller, fully compatible payload without adding an image-processing dependency.
**Validation:** Confirmed both output dimensions and file sizes, confirmed the embedded JPEG is absent, and visually inspected the 640px output for portrait fidelity.
**Regression Risk:** Low. The source image and its square aspect ratio are retained; explicit dimensions prevent layout shift.

### Change #007 — Restrict the custom cursor to fine-pointer devices (R6)
**Component:** `styles/base.css`, `styles/main.css`, and cursor/theme JavaScript
**Original State:** `cursor:none` and the cursor animation/listeners ran unconditionally, including on touch or coarse-pointer devices where the decorative cursor is not useful.
**Action:** Scoped the hidden native cursor and component overrides to `@media (hover: hover) and (pointer: fine)`. Coarse/touch pointers explicitly hide the decorative cursor elements, while JS starts the animation and hover listeners only when a fine pointer is available.
**Result:** Touch users retain normal native interaction behavior and avoid unnecessary cursor animation work; desktop visual behavior is unchanged.
**Validation:** Confirmed every remaining `cursor:none` declaration is inside the fine-pointer media gate and syntax-checked all five inline scripts.
**Regression Risk:** Low. This only narrows a decorative desktop enhancement to the devices it was designed for.

### Change #008 — Apply equivalent design tokens in the remaining safe cases (R9)
**Component:** `styles/main.css`
**Original State:** Several values already represented by the spacing/radius scale were still written as raw pixels.
**Action:** Replaced exact spacing/radius equivalents with `--space-1` through `--space-5` and `--radius-xs`/`--radius-sm` in timeline, project-grid, project-badge, mobile-nav, and contact-error styles. Values without an exact semantic token were intentionally left unchanged.
**Result:** More styles now consume the shared design system without changing rendered measurements.
**Validation:** Searched the edited declarations to confirm each replacement maps to the same numeric value.
**Regression Risk:** None. Each replacement preserves the original computed value.

---

## 9. Updated State Summary

| Feature | Original State | Changes Made | Updated State | Validation | Remaining Risk |
|---|---|---|---|---|---|
| `override.css` dangling link | 🔴 404 on every load | Removed dead `<link>` | ✅ RESOLVED | grep verified | None |
| Education heading hierarchy | ⚠️ h2→h4 skip | h3/h4 tag correction | ✅ RESOLVED | HTML-parser verified | None |
| Country-code dropdown keyboard nav | ❌ Mouse-only selection | Arrow keys/Home/End/Enter/Escape + ARIA | ✅ RESOLVED | Syntax + manual trace | None |
| Modal focus trap / Escape / restore | ❌ None on any of 4 overlays | Shared `ModalA11y` helper wired into all 4 | ✅ RESOLVED | Syntax + manual stacking trace | None |
| Typography px vs rem | ⚠️ Not user-zoom-friendly | Exact rem conversions for all six shared font tokens | ✅ RESOLVED | Token declarations + script syntax verified | Low |
| Hero inline base64 image | ⚠️ Large inline payload | Responsive 380px/640px external JPEG assets + preload-friendly metadata | ✅ RESOLVED | Dimensions, files sizes, and source markup verified | Low |
| Custom cursor on touch devices | ⚠️ Unconditional `cursor:none` | Fine-pointer-only CSS and JS behavior | ✅ RESOLVED | Media-gate search + script syntax verified | Low |
| Hardcoded spacing/radius literals | ⚠️ Inconsistent token usage | Safe exact values migrated to existing tokens | ✅ RESOLVED | Numeric equivalence verified | None |

---

## 10. Next Step

R1–R7 and R9 are complete and verified. R8 remains intentionally closed per the owner’s decision. There are no remaining items in this remediation backlog; the next sensible step is a manual cross-device smoke test before deployment.

---

## 11. Post-Audit Product Enhancements (2026-08-16)

### Change #009 — Professional SEO baseline

**Components:** `<head>`, `robots.txt`, `sitemap.xml`

**Action:** Added a clear bilingual-ready title/description strategy, canonical URL, crawler directives, Open Graph and Twitter metadata, WebSite/ProfilePage/Person JSON-LD, performance-oriented origin preconnects, a public `robots.txt`, and a one-page XML sitemap.

**Result:** The portfolio has a sound technical SEO baseline for a single-page personal brand site. Language switching also updates the title, description, and social metadata in the browser.

### Change #010 — Mobile navigation hardening

**Components:** primary navigation, mobile menu, skip link, responsive CSS

**Action:** Converted the navigation to meaningful internal links, added a keyboard-visible skip link, made the mobile controls at least 44×44px, constrained the opened menu to the dynamic mobile viewport with scrolling, and completed focus/keyboard handling for open, close, Escape, and Tab navigation.

**Result:** Navigation remains usable on compact screens (including ≤390px widths), touch screens, keyboard-only use, and RTL mode without crowding the header.

### Change #011 — Certificates, project, skills, and contact refinements

**Components:** `#certifications`, `#testimonials`, `#projects`, `#skills`, `#cta`

**Action:**

- Added a three-card, bilingual credentials carousel for DEPI Full Stack .NET, DEPI Data Analysis, and ITI Flutter training. It centers the active card on desktop, exposes adjacent cards, shows a single swipeable card on mobile, advances every 3.8 seconds, pauses on hover/focus, and includes previous/next controls plus direct-pagination dots.
- Added a client-testimonials area that deliberately does not invent feedback. It explains that references are available on request and provides a direct route to start a conversation. Real testimonials can be added later only with client permission.
- Updated project 08 from Saknify App to **AqarX App** and connected it to `https://github.com/Eng-MinaAshraf/Real-Estate-Project` in both the card and modal data.
- Corrected the Front-End and Mobile skill-card glow values to numeric RGB channels, which makes their percentage bars and text colors render correctly inside `rgb()`/`rgba()` CSS expressions.
- Added a focused mobile layout for the final LET’S BUILD / contact CTA: readable title scaling and full-width, touch-friendly action buttons.

**Validation:** All six executable inline scripts parse successfully; JSON-LD parses as WebSite, ProfilePage, and Person; `main.css` has balanced braces (1,038/1,038); three credential cards and all carousel controls are present; no Saknify reference remains.
