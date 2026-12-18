// Central pricing configuration in USD per 1,000,000 tokens.
// Kept separate from calculation logic for easy auditing and updates.

export const COMMITTED_CAPACITY_DISCOUNT = 0.2; // 20% assignment assumption (not a real provider offer)

export const MODEL_PRICING = {
  // OpenAI
  "gpt-4o": {
    inputPer1M: 2.5,
    outputPer1M: 10.0,
    supportsCaching: true,
    cacheReadFactor: 0.5,
    supportsBatch: true,
    batchDiscount: 0.5,
    sourceUrl: "https://openai.com/api/pricing/",
    lastVerified: "2026-12-18",
    notes: "Standard API pricing; verify latest tier updates on official page.",
  },
  "gpt-4o-mini": {
    inputPer1M: 0.15,
    outputPer1M: 0.6,
    supportsCaching: true,
    cacheReadFactor: 0.5,
    supportsBatch: true,
    batchDiscount: 0.5,
    sourceUrl: "https://openai.com/api/pricing/",
    lastVerified: "2026-12-18",
    notes: "Standard API pricing; cached input & batch API supported.",
  },
  "gpt-4.1-nano": {
    inputPer1M: 0.1,
    outputPer1M: 0.4,
    supportsCaching: true,
    cacheReadFactor: 0.5,
    supportsBatch: true,
    batchDiscount: 0.5,
    sourceUrl: "https://openai.com/api/pricing/",
    lastVerified: "2026-12-18",
    notes: "Small/fast tier; verify cache & batch availability.",
  },

  // Anthropic
  "claude-sonnet-4-5": {
    inputPer1M: 3.0,
    outputPer1M: 15.0,
    supportsCaching: true,
    cacheReadFactor: 0.1,
    supportsBatch: true,
    batchDiscount: 0.5,
    sourceUrl: "https://www.anthropic.com/pricing",
    lastVerified: "2026-12-18",
    notes: "Prompt cache read ~10% of input; batch API 50% discount.",
  },
  "claude-haiku-3-5": {
    inputPer1M: 0.8,
    outputPer1M: 4.0,
    supportsCaching: true,
    cacheReadFactor: 0.1,
    supportsBatch: true,
    batchDiscount: 0.5,
    sourceUrl: "https://www.anthropic.com/pricing",
    lastVerified: "2026-12-18",
    notes: "Mid-tier Claude model; cache reads & batch supported.",
  },
  "claude-haiku-3": {
    inputPer1M: 0.25,
    outputPer1M: 1.25,
    supportsCaching: true,
    cacheReadFactor: 0.1,
    supportsBatch: true,
    batchDiscount: 0.5,
    sourceUrl: "https://www.anthropic.com/pricing",
    lastVerified: "2026-12-18",
    notes: "Compact Claude tier; cache reads & batch supported.",
  },

  // Google Gemini
  "gemini-2.5-pro": {
    inputPer1M: 1.25,
    outputPer1M: 10.0,
    supportsCaching: true,
    cacheReadFactor: 0.1,
    supportsBatch: true,
    batchDiscount: 0.5,
    sourceUrl: "https://ai.google.dev/gemini-api/docs/pricing",
    lastVerified: "2026-12-18",
    notes: "Standard tier <=200k context; context caching & batch supported.",
  },
  "gemini-2.5-flash": {
    inputPer1M: 0.3,
    outputPer1M: 2.5,
    supportsCaching: true,
    cacheReadFactor: 0.1,
    supportsBatch: true,
    batchDiscount: 0.5,
    sourceUrl: "https://ai.google.dev/gemini-api/docs/pricing",
    lastVerified: "2026-12-18",
    notes: "Mid-tier Gemini model; context caching & batch supported.",
  },
  "gemini-2.5-flash-lite": {
    inputPer1M: 0.1,
    outputPer1M: 0.4,
    supportsCaching: true,
    cacheReadFactor: 0.1,
    supportsBatch: true,
    batchDiscount: 0.5,
    sourceUrl: "https://ai.google.dev/gemini-api/docs/pricing",
    lastVerified: "2026-12-18",
    notes: "Lowest-cost Gemini tier; verify batch availability for your region.",
  },

  // Mistral
  "mistral-large-latest": {
    inputPer1M: 2.0,
    outputPer1M: 6.0,
    supportsCaching: false,
    cacheReadFactor: 1.0,
    supportsBatch: true,
    batchDiscount: 0.5,
    sourceUrl: "https://mistral.ai/technology/#pricing",
    lastVerified: "2026-12-18",
    notes: "Prompt caching marked unsupported conservatively; batch supported.",
  },
  "mistral-small-latest": {
    inputPer1M: 0.1,
    outputPer1M: 0.3,
    supportsCaching: false,
    cacheReadFactor: 1.0,
    supportsBatch: true,
    batchDiscount: 0.5,
    sourceUrl: "https://mistral.ai/technology/#pricing",
    lastVerified: "2026-12-18",
    notes: "Small/mid tier; prompt caching marked unsupported.",
  },
  "ministral-8b-latest": {
    inputPer1M: 0.1,
    outputPer1M: 0.1,
    supportsCaching: false,
    cacheReadFactor: 1.0,
    supportsBatch: false,
    batchDiscount: 0,
    sourceUrl: "https://mistral.ai/technology/#pricing",
    lastVerified: "2026-12-18",
    notes: "Edge/compact model; caching & batch marked unsupported.",
  },

  // DeepSeek
  "deepseek-reasoner": {
    inputPer1M: 0.55,
    outputPer1M: 2.19,
    supportsCaching: true,
    cacheReadFactor: 0.25,
    supportsBatch: false,
    batchDiscount: 0,
    sourceUrl: "https://api-docs.deepseek.com/quick_start/pricing",
    lastVerified: "2026-12-18",
    notes: "Off-peak/cache-hit pricing varies; batch API marked unsupported.",
  },
  "deepseek-chat": {
    inputPer1M: 0.27,
    outputPer1M: 1.1,
    supportsCaching: true,
    cacheReadFactor: 0.25,
    supportsBatch: false,
    batchDiscount: 0,
    sourceUrl: "https://api-docs.deepseek.com/quick_start/pricing",
    lastVerified: "2026-12-18",
    notes: "Cache-hit discount supported; batch API marked unsupported.",
  },
  "deepseek-coder-v2-lite": {
    inputPer1M: 0.14,
    outputPer1M: 0.28,
    supportsCaching: false,
    cacheReadFactor: 1.0,
    supportsBatch: false,
    batchDiscount: 0,
    sourceUrl: "https://api-docs.deepseek.com/quick_start/pricing",
    lastVerified: "2026-12-18",
    notes: "Distill/lite tier; verify hosted pricing before production use.",
  },

  // Together AI (Hosted Open-Weight)
  "meta-llama/Llama-3.3-70B-Instruct-Turbo": {
    inputPer1M: 0.88,
    outputPer1M: 0.88,
    supportsCaching: false,
    cacheReadFactor: 1.0,
    supportsBatch: true,
    batchDiscount: 0.4,
    sourceUrl: "https://www.together.ai/pricing",
    lastVerified: "2026-12-18",
    notes: "Hosted open-weight pricing; caching marked unsupported.",
  },
  "Qwen/Qwen2.5-32B-Instruct": {
    inputPer1M: 0.8,
    outputPer1M: 0.8,
    supportsCaching: false,
    cacheReadFactor: 1.0,
    supportsBatch: true,
    batchDiscount: 0.4,
    sourceUrl: "https://www.together.ai/pricing",
    lastVerified: "2026-12-18",
    notes: "Hosted open-weight pricing; caching marked unsupported.",
  },
  "meta-llama/Meta-Llama-3.1-8B-Instruct-Turbo": {
    inputPer1M: 0.18,
    outputPer1M: 0.18,
    supportsCaching: false,
    cacheReadFactor: 1.0,
    supportsBatch: true,
    batchDiscount: 0.4,
    sourceUrl: "https://www.together.ai/pricing",
    lastVerified: "2026-12-18",
    notes: "Hosted open-weight small tier; caching marked unsupported.",
  },
};

/**
 * Returns pricing for a modelId, or null if unavailable.
 * Never returns a fabricated fallback or zero price.
 */
export function getModelPricing(modelId) {
  if (!modelId || typeof modelId !== "string") return null;
  return MODEL_PRICING[modelId] || null;
}