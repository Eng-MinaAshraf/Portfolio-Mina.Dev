# HUMAN INPUTS REGISTER

> Items only the owner can supply. Each blocks one or more findings.

| # | Input needed | Blocks | Status |
|---|-------------|--------|--------|
| H1 | **Supabase RLS status.** Run Appendix C3 SQL or grant read-only dashboard access. Does the anon key have INSERT/UPDATE/DELETE on `projects`, `certificates`, `experience`, `skills`, `portfolio_stats`? | SEC-001, SEC-003 | OPEN |
| H2 | **Deployment status.** Is vercel.json deployed? Which branch is live? When was the last deployment? Why are security headers missing from the live response? | SEC-002, all header-dependent findings | OPEN |
| H3 | **Splash timing decision.** Choose approach: (a) show content behind splash, (b) shorten to ~2s, (c) skip on repeat visits, (d) keep current ~7s timing. | PERF-001 (P0 — LCP) | OPEN |
| H4 | **Content verification.** Confirm or correct: 840+ training hours, 8 projects built, 3 teams contributed, Mega Team role/dates/impact. | CONTENT-001 | OPEN |
| H5 | **Real project screenshots.** Are the i.ibb.co images the canonical project screenshots, or do you have originals? Should they be self-hosted? | PERF-005 | OPEN |
| H6 | **CV PDF.** The "Download CV" links to Google Drive. Is that intentional, or should the PDF be self-hosted? | — | OPEN |
| H7 | **og-cover.png.** The file exists (62KB, png). Is this the intended OG image? Recommend converting to 1200×630 optimized format. | — | OPEN |
| H8 | **Non-production Supabase project.** Do you have a development/staging Supabase project for safe write testing? | Testing safety | OPEN |
| H9 | **Logo source file.** Needed only if logo SVG changes are required. Current inline SVGs appear consistent. | — | OPEN |
| H10 | **Enterprise_Audit exposure.** The `Enterprise_Audit/` directory with `PROJECT_EXPLANATION.md` is in the deployed tree. Should it be removed or gitignored? | SEC-004 | OPEN |
