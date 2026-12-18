import { getModelLabel, getModelsByProvider, getProviderLabel } from "../data/modelCatalog.js";
import { COMMITTED_CAPACITY_DISCOUNT, getModelPricing } from "../data/pricingConfig.js";

function clampPct(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return 0;
  return Math.min(100, Math.max(0, num));
}

function sanitizeNonNegative(value) {
  const num = Number(value);
  if (!Number.isFinite(num) || num < 0) return 0;
  return num;
}

export function calculateBaseTokenCost(monthlyInputTokens, monthlyOutputTokens, pricing) {
  if (!pricing || !Number.isFinite(pricing.inputPer1M) || !Number.isFinite(pricing.outputPer1M)) {
    return null;
  }
  const inputCost = (sanitizeNonNegative(monthlyInputTokens) / 1_000_000) * pricing.inputPer1M;
  const outputCost = (sanitizeNonNegative(monthlyOutputTokens) / 1_000_000) * pricing.outputPer1M;
  return {
    inputCost,
    outputCost,
    totalCost: inputCost + outputCost,
  };
}

export function recommendModelForWorkload(workload) {
  const providerId = workload?.providerId;
  const currentModelId = workload?.modelId;
  const qualityRequirement = workload?.qualityRequirement;

  const providerModels = getModelsByProvider(providerId);
  const currentModel = providerModels.find((m) => m.id === currentModelId);
  const currentPricing = getModelPricing(currentModelId);

  if (!currentModel || providerModels.length === 0 || !currentPricing) {
    return {
      modelId: currentModelId || "",
      modelLabel: getModelLabel(currentModelId) || currentModelId || "Unknown Model",
      tier: currentModel?.tier || null,
      switched: false,
      reason: "Pricing or model catalog metadata unavailable; keeping current selection.",
    };
  }

  const currentScore = currentPricing.inputPer1M + currentPricing.outputPer1M;

  if (qualityRequirement === "Must stay frontier") {
    return {
      modelId: currentModel.id,
      modelLabel: currentModel.label,
      tier: currentModel.tier,
      switched: false,
      reason: "Preserves frontier quality requirement; no automatic downgrade.",
    };
  }

  const eligibleCandidates = providerModels.filter((candidate) => {
    const pricing = getModelPricing(candidate.id);
    if (!pricing) return false;
    if (qualityRequirement === "Good enough is fine" && candidate.tier === "small") {
      return false;
    }
    return true;
  });

  if (qualityRequirement === "Cheapest that works") {
    const cheapest = eligibleCandidates.reduce((best, candidate) => {
      const bestPricing = getModelPricing(best.id);
      const candPricing = getModelPricing(candidate.id);
      const bestScore = bestPricing.inputPer1M + bestPricing.outputPer1M;
      const candScore = candPricing.inputPer1M + candPricing.outputPer1M;
      return candScore < bestScore ? candidate : best;
    }, currentModel);

    const cheapestPricing = getModelPricing(cheapest.id);
    const cheapestScore = cheapestPricing.inputPer1M + cheapestPricing.outputPer1M;
    if (cheapest.id !== currentModel.id && cheapestScore < currentScore) {
      return {
        modelId: cheapest.id,
        modelLabel: cheapest.label,
        tier: cheapest.tier,
        switched: true,
        reason: "Routes to lowest-cost priced model within the same provider.",
      };
    }
  }

  if (qualityRequirement === "Good enough is fine") {
    const midCandidate = eligibleCandidates.find((m) => m.tier === "mid");
    if (midCandidate) {
      const midPricing = getModelPricing(midCandidate.id);
      const midScore = midPricing.inputPer1M + midPricing.outputPer1M;
      if (midCandidate.id !== currentModel.id && midScore < currentScore) {
        return {
          modelId: midCandidate.id,
          modelLabel: midCandidate.label,
          tier: midCandidate.tier,
          switched: true,
          reason: "Downgrades to mid-tier model while avoiding small-tier quality risk.",
        };
      }
    }
  }

  return {
    modelId: currentModel.id,
    modelLabel: currentModel.label,
    tier: currentModel.tier,
    switched: false,
    reason: "Current model already matches quality and cost balance.",
  };
}

function applySequentialOptimizations({
  monthlyInputTokens,
  monthlyOutputTokens,
  prefixPct,
  batchPct,
  pricing,
  includeCommittedCapacity = true,
}) {
  const prefixRatio = clampPct(prefixPct) / 100;
  const batchRatio = clampPct(batchPct) / 100;

  // Step A: Prompt caching (only if supported)
  const canCache = Boolean(pricing.supportsCaching) && prefixRatio > 0;
  const cachedInputTokens = canCache ? monthlyInputTokens * prefixRatio : 0;
  const remainingInputTokens = monthlyInputTokens - cachedInputTokens;
  const cachedInputCost = canCache
    ? (cachedInputTokens / 1_000_000) * pricing.inputPer1M * pricing.cacheReadFactor
    : 0;

  // Step B: Batch processing on remaining eligible tokens (prevents double-counting cached tokens)
  const canBatch = Boolean(pricing.supportsBatch) && batchRatio > 0;
  const batchInputTokens = canBatch ? remainingInputTokens * batchRatio : 0;
  const standardInputTokens = remainingInputTokens - batchInputTokens;

  const batchOutputTokens = canBatch ? monthlyOutputTokens * batchRatio : 0;
  const standardOutputTokens = monthlyOutputTokens - batchOutputTokens;

  const batchDiscount = canBatch ? clampPct((pricing.batchDiscount || 0) * 100) / 100 : 0;

  const standardInputCost = (standardInputTokens / 1_000_000) * pricing.inputPer1M;
  const batchInputCost =
    (batchInputTokens / 1_000_000) * pricing.inputPer1M * (1 - batchDiscount);

  const standardOutputCost = (standardOutputTokens / 1_000_000) * pricing.outputPer1M;
  const batchOutputCost =
    (batchOutputTokens / 1_000_000) * pricing.outputPer1M * (1 - batchDiscount);

  const postCachingInputCost = cachedInputCost + standardInputCost + batchInputCost;
  const postBatchCost = postCachingInputCost + standardOutputCost + batchOutputCost;

  // Step C: Meterline committed capacity (20% assignment assumption on remaining cost)
  const committedCapacitySavings = includeCommittedCapacity
    ? postBatchCost * COMMITTED_CAPACITY_DISCOUNT
    : 0;
  const finalCost = Math.max(0, postBatchCost - committedCapacitySavings);

  const baseBreakdown = calculateBaseTokenCost(monthlyInputTokens, monthlyOutputTokens, pricing);
  const baseTotal = baseBreakdown ? baseBreakdown.totalCost : 0;

  const prefixSavings = canCache
    ? Math.max(0, (cachedInputTokens / 1_000_000) * pricing.inputPer1M - cachedInputCost)
    : 0;
  const batchSavings = canBatch
    ? Math.max(
        0,
        ((batchInputTokens / 1_000_000) * pricing.inputPer1M +
          (batchOutputTokens / 1_000_000) * pricing.outputPer1M) *
          batchDiscount
      )
    : 0;

  return {
    baseCost: baseTotal,
    optimizedCost: Math.min(baseTotal, finalCost),
    prefixSavings,
    batchSavings,
    committedCapacitySavings,
    cachingApplied: canCache,
    batchApplied: canBatch,
    committedCapacityApplied: includeCommittedCapacity && committedCapacitySavings > 0,
  };
}

export function calculateWorkloadCost(workload, options = {}) {
  const includeCommittedCapacity = options.includeCommittedCapacity ?? true;

  const requests = sanitizeNonNegative(workload?.requestsPerMonth);
  const inputTokensPerReq = sanitizeNonNegative(workload?.inputTokens);
  const outputTokensPerReq = sanitizeNonNegative(workload?.outputTokens);

  const monthlyInputTokens = requests * inputTokensPerReq;
  const monthlyOutputTokens = requests * outputTokensPerReq;

  const currentPricing = getModelPricing(workload?.modelId);
  const baseCurrent = calculateBaseTokenCost(monthlyInputTokens, monthlyOutputTokens, currentPricing);

  const recommendation = recommendModelForWorkload(workload);
  const targetPricing = getModelPricing(recommendation.modelId) || currentPricing;

  if (!baseCurrent || !targetPricing) {
    return {
      workloadId: workload?.id || "unknown",
      pricingAvailable: false,
      providerLabel: getProviderLabel(workload?.providerId) || workload?.providerId || "Unknown",
      currentModelLabel: getModelLabel(workload?.modelId) || workload?.modelId || "Unknown",
      recommendedModelId: recommendation.modelId,
      recommendedModelLabel: recommendation.recommendedModelLabel || recommendation.modelLabel,
      modelSwitched: false,
      recommendationReason: "Pricing data unavailable; calculation skipped honestly.",
      taskType: workload?.taskType || "Unspecified",
      qualityRequirement: workload?.qualityRequirement || "Unspecified",
      monthlyRequests: requests,
      monthlyInputTokens,
      monthlyOutputTokens,
      baselineCost: null,
      optimizedCost: null,
      monthlySavings: null,
      annualSavings: null,
      savingsPct: null,
      routingSavings: 0,
      prefixSavings: 0,
      batchSavings: 0,
      committedCapacitySavings: 0,
      appliedStrategies: [],
    };
  }

  const baselineCost = baseCurrent.totalCost;
  const targetBase = calculateBaseTokenCost(monthlyInputTokens, monthlyOutputTokens, targetPricing);
  const routingSavings = recommendation.switched
    ? Math.max(0, baselineCost - (targetBase?.totalCost ?? baselineCost))
    : 0;

  const opt = applySequentialOptimizations({
    monthlyInputTokens,
    monthlyOutputTokens,
    prefixPct: workload?.repeatedPrefixPct,
    batchPct: workload?.batchEligiblePct,
    pricing: targetPricing,
    includeCommittedCapacity,
  });

  const optimizedCost = Math.min(baselineCost, opt.optimizedCost);
  const monthlySavings = Math.max(0, baselineCost - optimizedCost);
  const annualSavings = monthlySavings * 12;
  const savingsPct = baselineCost > 0 ? (monthlySavings / baselineCost) * 100 : 0;

  const appliedStrategies = [];
  if (recommendation.switched && routingSavings > 0) appliedStrategies.push("Model Downgrade");
  if (opt.cachingApplied && opt.prefixSavings > 0) appliedStrategies.push("Prompt Caching");
  if (opt.batchApplied && opt.batchSavings > 0) appliedStrategies.push("Batch Processing");
  if (opt.committedCapacityApplied) {
    appliedStrategies.push("Committed Capacity (20% assumption)");
  }

  return {
    workloadId: workload?.id || "unknown",
    pricingAvailable: true,
    providerLabel: getProviderLabel(workload?.providerId) || workload?.providerId || "Unknown",
    currentModelLabel: getModelLabel(workload?.modelId) || workload?.modelId || "Unknown",
    recommendedModelId: recommendation.modelId,
    recommendedModelLabel: recommendation.modelLabel,
    modelSwitched: recommendation.switched,
    recommendationReason: recommendation.reason,
    taskType: workload?.taskType || "Unspecified",
    qualityRequirement: workload?.qualityRequirement || "Unspecified",
    monthlyRequests: requests,
    monthlyInputTokens,
    monthlyOutputTokens,
    baselineCost,
    optimizedCost,
    monthlySavings,
    annualSavings,
    savingsPct,
    routingSavings,
    prefixSavings: opt.prefixSavings,
    batchSavings: opt.batchSavings,
    committedCapacitySavings: opt.committedCapacitySavings,
    appliedStrategies,
  };
}

export function calculatePortfolioSummary(workloads, options = {}) {
  const list = Array.isArray(workloads) ? workloads : [];
  const items = list.map((w) => calculateWorkloadCost(w, options));

  const pricedItems = items.filter((i) => i.pricingAvailable);
  const unavailableCount = items.length - pricedItems.length;

  const totalBaselineCost = pricedItems.reduce((sum, i) => sum + i.baselineCost, 0);
  const totalOptimizedCost = pricedItems.reduce((sum, i) => sum + i.optimizedCost, 0);
  const totalMonthlySavings = Math.max(0, totalBaselineCost - totalOptimizedCost);
  const totalAnnualSavings = totalMonthlySavings * 12;
  const totalSavingsPct =
    totalBaselineCost > 0 ? (totalMonthlySavings / totalBaselineCost) * 100 : 0;

  const totalModelRoutingSavings = pricedItems.reduce((sum, i) => sum + i.routingSavings, 0);
  const totalPrefixSavings = pricedItems.reduce((sum, i) => sum + i.prefixSavings, 0);
  const totalBatchSavings = pricedItems.reduce((sum, i) => sum + i.batchSavings, 0);
  const totalCommittedCapacitySavings = pricedItems.reduce(
    (sum, i) => sum + i.committedCapacitySavings,
    0
  );

  return {
    workloadCount: items.length,
    pricedCount: pricedItems.length,
    unavailableCount,
    items,
    totalBaselineCost,
    totalOptimizedCost,
    totalMonthlySavings,
    totalAnnualSavings,
    totalSavingsPct,
    totalModelRoutingSavings,
    totalPrefixSavings,
    totalBatchSavings,
    totalCommittedCapacitySavings,
  };
}

// Backward-compatible alias for existing callers
export const calculateSingleWorkloadCost = calculateWorkloadCost;