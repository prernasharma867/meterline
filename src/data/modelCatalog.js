export const PROVIDERS = [
  { id: "openai", label: "OpenAI" },
  { id: "anthropic", label: "Anthropic" },
  { id: "google", label: "Google Gemini" },
  { id: "mistral", label: "Mistral" },
  { id: "deepseek", label: "DeepSeek" },
  { id: "together", label: "Together AI (Hosted Open-Weight)" },
];

export const MODEL_CATALOG = [
  // OpenAI
  { id: "gpt-4o", label: "GPT-4o", providerId: "openai", tier: "flagship" },
  { id: "gpt-4o-mini", label: "GPT-4o mini", providerId: "openai", tier: "mid" },
  { id: "gpt-4.1-nano", label: "GPT-4.1 nano", providerId: "openai", tier: "small" },

  // Anthropic
  { id: "claude-sonnet-4-5", label: "Claude Sonnet 4.5", providerId: "anthropic", tier: "flagship" },
  { id: "claude-haiku-3-5", label: "Claude 3.5 Haiku", providerId: "anthropic", tier: "mid" },
  { id: "claude-haiku-3", label: "Claude 3 Haiku", providerId: "anthropic", tier: "small" },

  // Google Gemini
  { id: "gemini-2.5-pro", label: "Gemini 2.5 Pro", providerId: "google", tier: "flagship" },
  { id: "gemini-2.5-flash", label: "Gemini 2.5 Flash", providerId: "google", tier: "mid" },
  { id: "gemini-2.5-flash-lite", label: "Gemini 2.5 Flash-Lite", providerId: "google", tier: "small" },

  // Mistral
  { id: "mistral-large-latest", label: "Mistral Large", providerId: "mistral", tier: "flagship" },
  { id: "mistral-small-latest", label: "Mistral Small", providerId: "mistral", tier: "mid" },
  { id: "ministral-8b-latest", label: "Ministral 8B", providerId: "mistral", tier: "small" },

  // DeepSeek
  { id: "deepseek-reasoner", label: "DeepSeek R1 (Reasoner)", providerId: "deepseek", tier: "flagship" },
  { id: "deepseek-chat", label: "DeepSeek V3 (Chat)", providerId: "deepseek", tier: "mid" },
  { id: "deepseek-coder-v2-lite", label: "DeepSeek Distill / Lite", providerId: "deepseek", tier: "small" },

  // Together AI (Hosted Open-Weight)
  { id: "meta-llama/Llama-3.3-70B-Instruct-Turbo", label: "Llama 3.3 70B Instruct Turbo", providerId: "together", tier: "flagship" },
  { id: "Qwen/Qwen2.5-32B-Instruct", label: "Qwen 2.5 32B Instruct", providerId: "together", tier: "mid" },
  { id: "meta-llama/Meta-Llama-3.1-8B-Instruct-Turbo", label: "Llama 3.1 8B Instruct Turbo", providerId: "together", tier: "small" },
];

export const TASK_TYPES = [
  "Chat",
  "Classification / Extraction",
  "Summarisation",
  "Code Generation",
  "RAG / Q&A",
  "Agentic / Multi-step",
];

export const QUALITY_REQUIREMENTS = [
  "Must stay frontier",
  "Good enough is fine",
  "Cheapest that works",
];

export function getModelsByProvider(providerId) {
  if (!providerId) return [];
  return MODEL_CATALOG.filter((model) => model.providerId === providerId);
}

export function getProviderLabel(providerId) {
  const match = PROVIDERS.find((p) => p.id === providerId);
  return match ? match.label : "";
}

export function getModelLabel(modelId) {
  const match = MODEL_CATALOG.find((m) => m.id === modelId);
  return match ? match.label : "";
}