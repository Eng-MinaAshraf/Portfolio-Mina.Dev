# Portfolio Dev Tools Runbook

This directory contains the testing harness and dev tooling for the portfolio remediation. It is intentionally isolated with its own `package.json` so that the production Vercel build remains completely unaffected (Vercel builds from the root directory).

## Setup
```bash
cd tools
npm install
npx playwright install --with-deps
```

## Available Commands

### 1. Local Server (with Security Headers)
Starts a local static server on `http://localhost:3000` that reads `vercel.json` and applies the identical security headers you expect in production (CSP, COOP, HSTS, etc.).
```bash
npm run serve
```

### 2. Playwright Baseline Tests
Runs the test harness across Chromium, Firefox, WebKit, and Mobile emulators. Includes the "Console Gate" (zero errors), "No-Leak" global check, and visual/computed-style baselines.
```bash
npm run test
# For UI mode:
npm run test:ui
```

### 3. File Size Reporter
Analyzes the `styles/` and `js/` directories, outputting Raw, Gzip, and Brotli sizes to help track optimization progress.
```bash
npm run size
```

### 4. ESLint
Lints the JS files using the flat config rules (`no-undef`, `no-implicit-globals`, etc.).
```bash
npm run lint
```

## Continuous Verification Protocol
Before ending any sprint:
1. Run `npm run lint` and fix issues.
2. Run `npm run size` and log the diff.
3. Run `npm run test` to verify no regressions in styling, globals, or console errors.
