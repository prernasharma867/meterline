const PRESET_TEMPLATES = [
  {
    providerId: "openai",
    modelId: "gpt-4o",
    requestsPerMonth: 120000,
    inputTokens: 1600,
    outputTokens: 350,
    taskType: "RAG / Q&A",
    qualityRequirement: "Good enough is fine",
    repeatedPrefixPct: 45,
    batchEligiblePct: 15,
  },
  {
    providerId: "anthropic",
    modelId: "claude-sonnet-4-5",
    requestsPerMonth: 80000,
    inputTokens: 2200,
    outputTokens: 600,
    taskType: "Summarization & Extraction",
    qualityRequirement: "Cheapest that works",
    repeatedPrefixPct: 30,
    batchEligiblePct: 70,
  },
  {
    providerId: "google-gemini",
    modelId: "gemini-2.5-pro",
    requestsPerMonth: 45000,
    inputTokens: 1800,
    outputTokens: 900,
    taskType: "Code & Reasoning",
    qualityRequirement: "Must stay frontier",
    repeatedPrefixPct: 25,
    batchEligiblePct: 10,
  },
];

export function createPresetWorkloadItems() {
  const baseStamp = Date.now();
  return PRESET_TEMPLATES.map((preset, idx) => ({
    ...preset,
    id: `preset-${baseStamp}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
  }));
}
