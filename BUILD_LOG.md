# Meterline – Build Log

## Day 1 – December 16, 2026

### Session 1: Core Web & Next.js Fundamentals
- Reviewed frontend, backend, full-stack, React vs Next.js, JavaScript, Node.js, npm, and library vs framework concepts.
- Practiced foundational technical interview questions.

### Session 2: Environment & Project Setup
- Verified Node.js, npm, and Git on Windows PowerShell and configured execution policy.
- Initialized the `meterline` Next.js App Router project in JavaScript (`--js --app --no-tailwind --src-dir`) on Desktop.
- Started the local development server on `http://localhost:3000` and studied `layout.js` vs `page.js`.

### Session 3: Landing Page & JSX Basics
- Built the custom SaaS design system in `src/app/globals.css` without external CSS frameworks.
- Created reusable `Navbar` and `Footer` components under `src/components/`.
- Built the initial landing page in `src/app/page.js` (Hero section, sample savings preview, 6 feature cards, 3-step workflow, and CTA banner).
- Practiced JSX syntax fundamentals (`className`, `{}` expressions, and fragments).

### Session 4: Version Control & Build Documentation
- Created `BUILD_LOG.md` and prepared the first Git commit for the Day 1 Meterline foundation.

---

## Day 2 & Beyond: Workload Input, Persistence, Cost Engine & Optimization UI

### Workload Configuration, Validation & `localStorage` Persistence
- Built `src/data/modelCatalog.js` with 6 AI providers (3 tiers each), task types, quality requirements, and lookup helpers.
- Built dependent dropdowns (`ProviderSelect.js`, `ModelSelect.js`) that reset `modelId` automatically when the provider changes.
- Created `src/utils/validateWorkload.js` and `WorkloadMetricsFields.js` with validation for monthly requests, input/output tokens, task/quality selections, and `0–100%` prefix/batch ranges.
- Built `WorkloadManager.js` and `WorkloadList.js` with `localStorage` persistence (`meterline_workloads_v1`), single workload removal, form reset, and clear-all controls.
- Fixed duplicate header/footer rendering between layout and page, and tested form/persistence flows (`TC-01` to `TC-10`).

### Deterministic Cost Engine & Optimization Comparison UI
- Built `src/utils/calculateWorkloadCost.js` to calculate monthly baseline cost, optimized cost, prompt-caching savings, batch-processing savings, and quality-aware tier routing (`Must stay frontier`, `Good enough is fine`, `Cheapest that works`).
- Built `CostComparisonPanel.js`, wired it into `WorkloadManager.js`, and added **Savings Breakdown by Lever** (`Model Routing`, `Prefix Cache`, `Batch Processing`).
- Verified cost comparison test cases (`CT-01` to `CT-04`) and pushed commit `7fd4b98` to `origin/main`.

### Sample Workloads & Summary Label Polish
- Created `src/data/sampleWorkloads.js` and added the **Load Sample Workloads** button in `WorkloadManager.js` for one-click loading of realistic preset workloads.
- Adjusted top summary card label spacing in `src/app/globals.css` so labels like `Baseline / Month` and `Est. Monthly Savings` display cleanly without clipping.
- Updated `BUILD_LOG.md` to preserve Day 1 history alongside all newer milestones.

## Day 3 — AI-Powered Plain-English Workload Intake (Gemini API)
- **Server Route Handler (`src/app/api/extract-workloads/route.js`):** Built `POST /api/extract-workloads` using `@google/genai` and `gemini-3.5-flash-lite` with server-side `GEMINI_API_KEY`, input validation and `2000`-character limit, `15s` timeout, catalog-grounded system instructions, and structured JSON output.
- **Schema Validation & Normalization (`src/utils/validateAiWorkloads.js`):** Validated model output against `PROVIDERS`, `getModelsByProvider`, `TASK_TYPES`, and `QUALITY_REQUIREMENTS` from `src/data/modelCatalog.js`, tracking `inferredFields`, `warnings`, and `notes` without fabricating missing values.
- **Frontend Review UI (`src/components/workload/AiIntakePanel.js`, `WorkloadManager.js`, `globals.css`):** Added plain-English workload intake, modern generate button with loading/error states, editable draft cards, and safe appending into existing workloads and cost comparison.
- **Prompt Documentation (`PROMPTS.md`):** Documented model configuration, prompt design rules, schema fields, and per-request guardrails.

## Day 4 — Deterministic Cost Calculation Engine
- **Centralized Pricing Config (`src/data/pricingConfig.js`):** Separated pricing data from calculation logic across 6 providers (OpenAI, Anthropic, Google Gemini, Mistral, DeepSeek, Together AI) with 3 tiers each, per-1M input/output token rates, caching/batch support flags, official source URLs, verification date (`2026-12-18`), and explicit `null` handling for unavailable prices.
- **Deterministic Cost Engine (`src/utils/calculateWorkloadCost.js`):** Replaced inline pricing with pure JavaScript calculations (zero LLM arithmetic), adding `calculateBaseTokenCost()`, `recommendModelForWorkload()`, `calculateWorkloadCost()`, and `calculatePortfolioSummary()` with sequential optimization to prevent double counting:
  1. Model Routing / Downgrade (respects `qualityRequirement`)
  2. Prompt Caching (only when `supportsCaching` is `true`)
  3. Batch Processing (only on remaining non-cached eligible tokens when `supportsBatch` is `true`)
  4. Meterline Committed Capacity (20% assignment assumption applied to remaining cost)
  Includes non-negative guards, annual savings, and honest `pricingAvailable: false` states. Switched imports to relative paths so the engine runs natively in both Next.js and Node.js.
- **Cost Comparison UI (`src/components/workload/CostComparisonPanel.js`):** Added annual savings, committed-capacity (20% assumption) breakdown, applied strategy labels, unavailable pricing notices, and fixed UTF-8 separator characters (`•`, `→`).
- **Automated Unit Tests (`tests/costEngine.test.mjs`):** Added 9 zero-dependency unit tests via Node's built-in `node --test` runner (Node.js `v24.11.1`) covering input/output token math, monthly/annual totals, quality-gated routing, caching/batch eligibility, 20% committed capacity assumption, double-counting prevention, non-negative savings, and missing-pricing handling. Result: **9/9 passed, 0 failed**.
- **Documentation:** Added `PRICING_SOURCES.md`, `MODEL_TIERS.md`, `ARCHITECTURE.md`, and `TESTS.md`.
- **Verification & Git:** Production build compiled via `npm run build` (`next build`), and Day 4 changes were committed and pushed to `origin/main` (`feat: implement deterministic LLM cost optimization engine`).
## Day 5 - Supabase Persistence, Shareable Reports & Gemini Guard (686dc83)
- Added server-side Supabase client (`src/utils/supabaseServer.js`) and lead validation (`src/utils/validateLead.js`).
- Implemented lead capture (`POST /api/leads`, `src/components/LeadCaptureForm.js`) and verified end-to-end persistence in `leads`.
- Implemented shareable cost reports (`POST /api/reports`, `/r/[id]` with `<Suspense>` for Next.js Cache Components, and `ShareReportButton` wired into `CostComparisonPanel.js`).
- Added `src/utils/geminiGuard.js` enforcing a $5.00/day UTC spending cap and logging usage to `api_usage_logs` in `POST /api/extract-workloads`.
## Day 5 - Supabase Persistence, Shareable Reports, Resend & Gemini Guard (686dc83)
- Added server-side Supabase client (`src/utils/supabaseServer.js`) and lead validation (`src/utils/validateLead.js`).
- Implemented lead capture (`POST /api/leads`, `src/components/LeadCaptureForm.js`) and verified end-to-end persistence in Supabase `public.leads`.
- Configured Resend owner notifications in `POST /api/leads` using `RESEND_API_KEY` and `OWNER_NOTIFICATION_EMAIL` (verified live email delivery).
- Implemented shareable cost reports (`POST /api/reports`, `/r/[id]` wrapped in `<Suspense>` for Next.js 16 Cache Components, and `ShareReportButton` inside `CostComparisonPanel.js`).
- Added `src/utils/geminiGuard.js` enforcing a $5.00/day UTC spending cap and logging usage to `api_usage_logs` in `POST /api/extract-workloads`.