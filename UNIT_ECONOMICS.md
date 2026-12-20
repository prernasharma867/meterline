# Meterline — Unit Economics (UNIT_ECONOMICS.md)

> **Note:** Actual infrastructure caps and verified costs are separated from estimates/assumptions below.

## Actual / Configured Guardrails
- **Gemini Daily Spending Cap:** Enforced server-side at **$5.00/day UTC** (`src/utils/geminiGuard.js`) with usage logged in Supabase `api_usage_logs`.
- **Current Stage Infrastructure:** Built on free/hobby tiers during MVP validation (Vercel, Supabase, Resend sandbox).

## Variable Cost Assumptions (Estimates per Active User)
- **Gemini Workload Extraction:** Estimated fraction of a cent per natural-language intake request depending on prompt and response token lengths (bounded by the $5.00/day global cap).
- **Supabase Storage & Reads:** Negligible per lead or shareable report JSON payload during early MVP traffic.
- **Resend Email Notifications:** 1 transactional email per lead submission; low marginal cost on standard transactional tiers.

## Potential Revenue Model (Assumptions — Not Yet Live)
- **Free Tier:** Self-serve workload calculator, deterministic cost engine, and limited shareable reports.
- **Pro / Team Tier (Assumed):** e.g., $29–$99/month for saved multi-environment dashboards, automated pricing updates, and team collaboration.
- **Consulting / Audit Lead Gen:** High-intent teams submitting the lead form can convert into custom LLM routing audits.

## Key Risks to Unit Economics
- Unbounded free-tier Gemini usage → mitigated by server-side daily cap and manual workload fallback.
- Stale provider pricing → mitigated by explicit `PRICING_SOURCES.md` documentation and missing-pricing handling in the cost engine.