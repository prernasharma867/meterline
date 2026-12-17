# Meterline — AI Workload Extraction Prompts (`PROMPTS.md`)

## Model Used
- **Model:** `gemini-3.5-flash-lite` (via official `@google/genai` SDK on the server)
- **Output Mode:** `responseMimeType: "application/json"`
- **Max Output Tokens:** `1024`
- **Input Limit:** `2000` characters
- **Timeout:** `15,000 ms`

## System Prompt Design Goals
1. **Strict Catalog Grounding:** Injects exact `providerId`, `modelId`, `taskType`, and `qualityRequirement` values from `src/data/modelCatalog.js`.
2. **No Hallucinations:** Instructs the model to return `null` instead of inventing missing token counts, volumes, or exact models.
3. **Ambiguity Tracking:** Tracks inferred/ambiguous fields inside `inferredFields` and explains assumptions in `notes`.
4. **Prompt Injection Safety:** Explicitly treats user descriptions as untrusted data and forbids cost/price calculations.
5. **Code-Level Validation:** All responses are validated by `src/utils/validateAiWorkloads.js` before reaching the frontend.

## Output Schema
Each item in `workloads` contains:
- `name`, `providerId`, `modelId`, `requestsPerMonth`, `inputTokens`, `outputTokens`, `taskType`, `qualityRequirement`, `repeatedPrefixPct`, `batchEligiblePct`, `inferredFields`, `notes`.

## Example Inputs
- **Successful:** "We run a customer support chatbot using GPT-4-class models with 40,000 chats per month and a long shared system prompt. We also run a nightly job classifying 200,000 tickets."
- **Edge/Failure:** Empty input (`400`), >2000 chars (`400`), non-workload text (`422` when `workloads` is empty).

## Note on Spending Cap ($5/day requirement)
- Currently enforced per-request guards: input length cap (`2000` chars), `maxOutputTokens: 1024`, and `15s` timeout.
- A persistent daily spending/rate cap across serverless instances requires a durable store (planned with Supabase).