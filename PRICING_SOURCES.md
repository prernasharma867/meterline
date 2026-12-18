# Pricing Sources & Verification

All rates are in **USD per 1,000,000 tokens** and stored separately from calculation logic in `src/data/pricingConfig.js`.

- **OpenAI** (`gpt-4o`, `gpt-4o-mini`, `gpt-4.1-nano`) — Source: https://openai.com/api/pricing/ (Last verified: 2026-12-18)
- **Anthropic** (`claude-sonnet-4-5`, `claude-haiku-3-5`, `claude-haiku-3`) — Source: https://www.anthropic.com/pricing (Last verified: 2026-12-18)
- **Google Gemini** (`gemini-2.5-pro`, `gemini-2.5-flash`, `gemini-2.5-flash-lite`) — Source: https://ai.google.dev/gemini-api/docs/pricing (Last verified: 2026-12-18)
- **Mistral** (`mistral-large-latest`, `mistral-small-latest`, `ministral-8b-latest`) — Source: https://mistral.ai/technology/#pricing (Last verified: 2026-12-18)
- **DeepSeek** (`deepseek-reasoner`, `deepseek-chat`, `deepseek-coder-v2-lite`) — Source: https://api-docs.deepseek.com/quick_start/pricing (Last verified: 2026-12-18)
- **Together AI (Hosted Open-Weight)** (`Llama-3.3-70B-Instruct-Turbo`, `Qwen2.5-32B-Instruct`, `Meta-Llama-3.1-8B-Instruct-Turbo`) — Source: https://www.together.ai/pricing (Last verified: 2026-12-18)

## Assumptions & Limitations
- **Committed Capacity (20%):** Defined as `COMMITTED_CAPACITY_DISCOUNT = 0.2` in `src/data/pricingConfig.js`. This is an **assignment assumption**, not a verified provider offer.
- **Unsupported Features:** Prompt caching and batch processing are only applied when explicitly enabled (`supportsCaching` / `supportsBatch`) in `src/data/pricingConfig.js`.
- **Missing Pricing:** Unknown or unpriced models return `null` from `getModelPricing()` and are marked `Pricing Unavailable` instead of defaulting to zero.