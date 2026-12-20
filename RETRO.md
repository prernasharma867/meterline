# Meterline — Retrospective (RETRO.md)

## What Went Well
- Clean incremental delivery across foundation, workload management, Gemini intake, deterministic cost engine, Supabase persistence, Resend notifications, and CI/CD.
- Deterministic JavaScript cost engine kept pricing math auditable and testable (11/11 unit tests passing with Node's native test runner).
- Secret hygiene maintained throughout (`.env.local` excluded from Git, server-only API keys isolated in Next.js App Router API routes).
- Fast production builds on Next.js 16.5.1 (Turbopack) with custom CSS and zero unnecessary UI framework overhead.

## What Failed / Technical Challenges
- **Next.js 16 Cache Components & dynamic `/r/[id]` route:** Resolved by wrapping dynamic server-fetched content in `<Suspense>` so prerendering and streaming work cleanly.
- **Resend sandbox recipient restriction:** Using `onboarding@resend.dev` initially rejected placeholder `@example.com` addresses. Updating `OWNER_NOTIFICATION_EMAIL` to the verified Resend/GitHub account email resolved delivery.
- **YAML indentation in PowerShell:** Copying heredoc text caused lost leading spaces in `.github/workflows/ci.yml`; fixed using explicit line arrays and UTF-8 writing.

## What Changed Along the Way
- Added `src/utils/geminiGuard.js` with a `$5.00/day` UTC spending cap and `api_usage_logs` tracking to protect against runaway LLM API costs.
- Standardized testing on `node --test` rather than running multiple test runners.

## What I Would Improve Next
- Add integration tests mocking Supabase, Gemini, and Resend failure paths.
- Verify a custom sending domain in Resend so lead notifications can be routed to any team inbox.
- Expand live benchmark-backed routing recommendations and automated pricing-source refresh checks.