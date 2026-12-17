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