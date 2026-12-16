import {
  getModelLabel,
  getModelsByProvider,
  getProviderLabel,
} from "@/data/modelCatalog";

// Rates in USD per 1,000,000 tokens
// cacheReadFactor: fraction of normal input price paid on repeated cached prefix tokens
// batchDiscount: discount fraction (e.g., 0.5 = 50% off) on batch-eligible tokens
export const MODEL_PRICING_PER_1M = {
  // OpenAI
  "gpt-4o": { input: 2.5, output: 10.0, cacheReadFactor: 0.5, batchDiscount: 0.5 },
  "gpt-4o-mini": { input: 0.15, output: 0.6, cacheReadFactor: 0.5, batchDiscount: 0.5 },
  "gpt-4.1-nano": { input: 0.1, output: 0.4, cacheReadFactor: 0.5, batchDiscount: 0.5 },

  // Anthropic
  "claude-sonnet-4-5": { input: 3.0, output: 15.0, cacheReadFactor: 0.1, batchDiscount: 0.5 },
  "claude-haiku-3-5": { input: 0.8, output: 4.0, cacheReadFactor: 0.1, batchDiscount: 0.5 },
  "claude-haiku-3": { input: 0.25, output: 1.25, cacheReadFactor: 0.1, batchDiscount: 0.5 },

  // Google Gemini
  "gemini-2.5-pro": { input: 1.25, output: 10.0, cacheReadFactor: 0.1, batchDiscount: 0.5 },
  "gemini-2.5-flash": { input: 0.3, output: 2.5, cacheReadFactor: 0.1, batchDiscount: 0.5 },
  "gemini-2.5-flash-lite": { input: 0.1, output: 0.4, cacheReadFactor: 0.1, batchDiscount: 0.5 },

  // Mistral
  "mistral-large-latest": { input: 2.0, output: 6.0, cacheReadFactor: 0.25, batchDiscount: 0.5 },
  "mistral-small-latest": { input: 0.1, output: 0.3, cacheReadFactor: 0.25, batchDiscount: 0.5 },
  "ministral-8b-latest": { input: 0.1, output: 0.1, cacheReadFactor: 0.25, batchDiscount: 0.5 },

  // DeepSeek
  "deepseek-reasoner": { input: 0.55, output: 2.19, cacheReadFactor: 0.25, batchDiscount: 0.5 },
  "deepseek-chat": { input: 0.27, output: 1.1, cacheReadFactor: 0.25, batchDiscount: 0.5 },
  "deepseek-coder-v2-lite": { input: 0.14, output: 0.28, cacheReadFactor: 0.25, batchDiscount: 0.5 },

  // Together AI (Hosted Open-Weight)
  "meta-llama/Llama-3.3-70B-Instruct-Turbo": {
    input: 0.88,
    output: 0.88,
    cacheReadFactor: 0.5,
    batchDiscount: 0.4,
  },
  "Qwen/Qwen2.5-32B-Instruct": {
    input: 0.8,
    output: 0.8,
    cacheReadFactor: 0.5,
    batchDiscount: 0.4,
  },
  "meta-llama/Meta-Llama-3.1-8B-Instruct-Turbo": {
    input: 0.18,
    output: 0.18,
    cacheReadFactor: 0.5,
    batchDiscount: 0.4,
  },
};

const DEFAULT_PRICING = {
  input: 1.0,
  output: 3.0,
  cacheReadFactor: 0.25,
  batchDiscount: 0.5,
};

function clampPct(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return 0;
  return Math.min(100, Math.max(0, num));
}

function getEffectiveModelForQuality(providerId, currentModelId, qualityRequirement) {
  const providerModels = getModelsByProvider(providerId);
  const currentModel = providerModels.find((m) => m.id === currentModelId);
  const currentPricing = MODEL_PRICING_PER_1M[currentModelId] || DEFAULT_PRICING;
  const currentUnitScore = currentPricing.input + currentPricing.output;

  if (!currentModel || providerModels.length === 0) {
    return {
      modelId: currentModelId,
      modelLabel: getModelLabel(currentModelId) || currentModelId,
      tier: currentModel?.tier || "mid",
      switched: false,
      reason: "Using selected model configuration.",
    };
  }

  if (qualityRequirement === "Must stay frontier") {
    const flagship = providerModels.find((m) => m.tier === "flagship") || currentModel;
    const flagshipPricing = MODEL_PRICING_PER_1M[flagship.id] || DEFAULT_PRICING;
    const flagshipScore = flagshipPricing.input + flagshipPricing.output;

    if (flagship.id !== currentModel.id && flagshipScore >= currentUnitScore) {
      return {
        modelId: flagship.id,
        modelLabel: flagship.label,
        tier: flagship.tier,
        switched: true,
        reason: "Preserves frontier quality bar for strict task requirements.",
      };
    }

    return {
      modelId: currentModel.id,
      modelLabel: currentModel.label,
      tier: currentModel.tier,
      switched: false,
      reason: "Keeps frontier quality requirement intact.",
    };
  }

  if (qualityRequirement === "Cheapest that works") {
    const cheapest = providerModels.reduce((best, candidate) => {
      const bestPricing = MODEL_PRICING_PER_1M[best.id] || DEFAULT_PRICING;
      const candPricing = MODEL_PRICING_PER_1M[candidate.id] || DEFAULT_PRICING;
      const bestScore = bestPricing.input + bestPricing.output;
      const candScore = candPricing.input + candPricing.output;
      return candScore < bestScore ? candidate : best;
    }, currentModel);

    const cheapestPricing = MODEL_PRICING_PER_1M[cheapest.id] || DEFAULT_PRICING;
    const cheapestScore = cheapestPricing.input + cheapestPricing.output;

    if (cheapest.id !== currentModel.id && cheapestScore < currentUnitScore) {
      return {
        modelId: cheapest.id,
        modelLabel: cheapest.label,
        tier: cheapest.tier,
        switched: true,
        reason: "Routes to lowest-cost model in provider tier list.",
      };
    }
  }

  if (qualityRequirement === "Good enough is fine") {
    const midOrSmall =
      providerModels.find((m) => m.tier === "mid") ||
      providerModels.find((m) => m.tier === "small") ||
      currentModel;
    const targetPricing = MODEL_PRICING_PER_1M[midOrSmall.id] || DEFAULT_PRICING;
    const targetScore = targetPricing.input + targetPricing.output;

    if (midOrSmall.id !== currentModel.id && targetScore < currentUnitScore) {
      return {
        modelId: midOrSmall.id,
        modelLabel: midOrSmall.label,
        tier: midOrSmall.tier,
        switched: true,
        reason: "Right-sizes from higher cost to mid/efficient tier.",
      };
    }
  }

  return {
    modelId: currentModel.id,
    modelLabel: currentModel.label,
    tier: currentModel.tier,
    switched: false,
    reason: "Current model already matches quality & cost balance.",
  };
}

function computeCostForTokens({
  monthlyInputTokens,
  monthlyOutputTokens,
  prefixPct,
  batchPct,
  pricing,
}) {
  const prefixRatio = clampPct(prefixPct) / 100;
  const batchRatio = clampPct(batchPct) / 100;

  // Avoid double-counting overlapping prefix cache and batch discount on input tokens:
  // Apply prefix caching to prefixRatio of input tokens, batch discount to non-cached batch share
  const cachedInputTokens = monthlyInputTokens * prefixRatio;
  const nonCachedInputTokens = monthlyInputTokens - cachedInputTokens;
  const effectiveBatchInputRatio = Math.min(batchRatio, 1 - prefixRatio);

  const batchInputTokens = nonCachedInputTokens * effectiveBatchInputRatio;
  const standardInputTokens = nonCachedInputTokens - batchInputTokens;

  const standardInputCost = (standardInputTokens / 1_000_000) * pricing.input;
  const cachedInputCost =
    (cachedInputTokens / 1_000_000) * pricing.input * pricing.cacheReadFactor;
  const batchInputCost =
    (batchInputTokens / 1_000_000) * pricing.input * (1 - pricing.batchDiscount);

  const batchOutputTokens = monthlyOutputTokens * batchRatio;
  const standardOutputTokens = monthlyOutputTokens - batchOutputTokens;

  const standardOutputCost = (standardOutputTokens / 1_000_000) * pricing.output;
  const batchOutputCost =
    (batchOutputTokens / 1_000_000) *
    pricing.output *
    (1 - pricing.batchDiscount);

  const totalCost =
    standardInputCost +
    cachedInputCost +
    batchInputCost +
    standardOutputCost +
    batchOutputCost;

  return {
    totalCost,
    inputCost: standardInputCost + cachedInputCost + batchInputCost,
    outputCost: standardOutputCost + batchOutputCost,
    prefixSavings:
      (cachedInputTokens / 1_000_000) *
      pricing.input *
      (1 - pricing.cacheReadFactor),
    batchSavings:
      ((batchInputTokens / 1_000_000) * pricing.input +
        (batchOutputTokens / 1_000_000) * pricing.output) *
      pricing.batchDiscount,
  };
}

export function calculateSingleWorkloadCost(workload) {
  const requests = Math.max(0, Number(workload.requestsPerMonth) || 0);
  const inputTokensPerReq = Math.max(0, Number(workload.inputTokens) || 0);
  const outputTokensPerReq = Math.max(0, Number(workload.outputTokens) || 0);

  const monthlyInputTokens = requests * inputTokensPerReq;
  const monthlyOutputTokens = requests * outputTokensPerReq;

  const currentPricing =
    MODEL_PRICING_PER_1M[workload.modelId] || DEFAULT_PRICING;

  // Baseline = current model without prompt-caching or batching optimizations
  const baselineBreakdown = computeCostForTokens({
    monthlyInputTokens,
    monthlyOutputTokens,
    prefixPct: 0,
    batchPct: 0,
    pricing: currentPricing,
  });

  const recommendation = getEffectiveModelForQuality(
    workload.providerId,
    workload.modelId,
    workload.qualityRequirement
  );

  const targetPricing =
    MODEL_PRICING_PER_1M[recommendation.modelId] || currentPricing;

  const optimizedBreakdown = computeCostForTokens({
    monthlyInputTokens,
    monthlyOutputTokens,
    prefixPct: workload.repeatedPrefixPct,
    batchPct: workload.batchEligiblePct,
    pricing: targetPricing,
  });

  const baselineCost = baselineBreakdown.totalCost;
  const optimizedCost = Math.min(baselineCost, optimizedBreakdown.totalCost);
  const monthlySavings = Math.max(0, baselineCost - optimizedCost);
  const savingsPct =
    baselineCost > 0 ? (monthlySavings / baselineCost) * 100 : 0;

  return {
    workloadId: workload.id,
    providerLabel: getProviderLabel(workload.providerId) || workload.providerId,
    currentModelLabel: getModelLabel(workload.modelId) || workload.modelId,
    recommendedModelId: recommendation.modelId,
    recommendedModelLabel: recommendation.modelLabel,
    modelSwitched: recommendation.switched,
    recommendationReason: recommendation.reason,
    taskType: workload.taskType,
    qualityRequirement: workload.qualityRequirement,
    monthlyInputTokens,
    monthlyOutputTokens,
    baselineCost,
    optimizedCost,
    monthlySavings,
    savingsPct,
    prefixSavings: optimizedBreakdown.prefixSavings,
    batchSavings: optimizedBreakdown.batchSavings,
  };
}

export function calculatePortfolioSummary(workloads) {
  const list = Array.isArray(workloads) ? workloads : [];
  const items = list.map(calculateSingleWorkloadCost);

  const totalBaselineCost = items.reduce((sum, item) => sum + item.baselineCost, 0);
  const totalOptimizedCost = items.reduce((sum, item) => sum + item.optimizedCost, 0);
  const totalMonthlySavings = Math.max(0, totalBaselineCost - totalOptimizedCost);
  const totalSavingsPct =
    totalBaselineCost > 0 ? (totalMonthlySavings / totalBaselineCost) * 100 : 0;

  const totalPrefixSavings = items.reduce((sum, item) => sum + item.prefixSavings, 0);
  const totalBatchSavings = items.reduce((sum, item) => sum + item.batchSavings, 0);
  const totalModelRoutingSavings = Math.max(
    0,
    totalMonthlySavings - totalPrefixSavings - totalBatchSavings
  );

  return {
    workloadCount: items.length,
    items,
    totalBaselineCost,
    totalOptimizedCost,
    totalMonthlySavings,
    totalSavingsPct,
    totalPrefixSavings,
    totalBatchSavings,
    totalModelRoutingSavings,
  };
}