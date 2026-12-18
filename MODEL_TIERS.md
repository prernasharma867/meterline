# Model Tiers & Routing Rationale

Meterline organizes models across 6 providers into 3 tiers (`flagship`, `mid`, `small`) in `src/data/modelCatalog.js`:

| Provider | Flagship | Mid-Tier | Small |
| :--- | :--- | :--- | :--- |
| OpenAI | `gpt-4o` | `gpt-4o-mini` | `gpt-4.1-nano` |
| Anthropic | `claude-sonnet-4-5` | `claude-haiku-3-5` | `claude-haiku-3` |
| Google Gemini | `gemini-2.5-pro` | `gemini-2.5-flash` | `gemini-2.5-flash-lite` |
| Mistral | `mistral-large-latest` | `mistral-small-latest` | `ministral-8b-latest` |
| DeepSeek | `deepseek-reasoner` | `deepseek-chat` | `deepseek-coder-v2-lite` |
| Together AI | `Llama-3.3-70B-Instruct-Turbo` | `Qwen2.5-32B-Instruct` | `Meta-Llama-3.1-8B-Instruct-Turbo` |

## Routing Policy
- **Must stay frontier:** Keeps the current model; no automatic downgrade.
- **Good enough is fine:** Downgrades to `mid` tier when cheaper, avoiding `small` tier quality risk.
- **Cheapest that works:** Routes to the lowest-cost priced model within the same provider.