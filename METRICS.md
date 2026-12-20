# Meterline — Key Metrics (METRICS.md)

## Product Activation Metrics
- **Workload Intake Completion Rate:** % of landing page visitors who add at least one workload (manual or Gemini-assisted).
- **Gemini Extraction Success Rate:** % of `/api/extract-workloads` calls that pass structured validation vs. falling back to manual entry.
- **Cost Comparison Engagement:** % of sessions that evaluate optimization strategies (downgrade, caching, batch, committed capacity).

## Growth & Conversion Metrics
- **Shareable Report Creation Rate:** Number of unique `/r/[id]` reports generated via `POST /api/reports`.
- **Lead Capture Conversion Rate:** % of active sessions submitting `POST /api/leads`.

## Reliability & Cost Guardrails
- **Daily Gemini Spend:** Tracked in Supabase `api_usage_logs` against the `$5.00/day` UTC cap.
- **Automated Test & Build Health:** GitHub Actions CI (`npm ci`, `npm test`, `npm run build`) status on `main`.
- **Notification Delivery:** Resend owner notification success/failure logs on lead submissions.