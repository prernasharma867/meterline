import {
  PROVIDERS,
  TASK_TYPES,
  QUALITY_REQUIREMENTS,
  getModelsByProvider,
} from "@/data/modelCatalog";

const VALID_PROVIDER_IDS = new Set(PROVIDERS.map((p) => p.id));
const VALID_TASK_TYPES = new Set(TASK_TYPES.map((t) => t.value || t));
const VALID_QUALITY_LEVELS = new Set(
  QUALITY_REQUIREMENTS.map((q) => q.value || q)
);

function isNonNegativeNumber(val) {
  return typeof val === "number" && Number.isFinite(val) && val >= 0;
}

function isPercentage(val) {
  return isNonNegativeNumber(val) && val <= 100;
}

/**
 * Validates and normalizes raw Gemini output into safe draft objects
 * compatible with Day 2's WorkloadManager and CostComparisonPanel.
 */
export function validateAiExtractionResponse(rawData) {
  if (!rawData || typeof rawData !== "object") {
    return {
      ok: false,
      error: "AI response must be a JSON object.",
      workloads: [],
    };
  }

  if (!Array.isArray(rawData.workloads)) {
    return {
      ok: false,
      error: "AI response must contain a 'workloads' array.",
      workloads: [],
    };
  }

  if (rawData.workloads.length === 0) {
    return {
      ok: false,
      error: "No AI workloads could be identified from your description.",
      workloads: [],
    };
  }

  const normalized = [];

  for (const item of rawData.workloads) {
    if (!item || typeof item !== "object") continue;

    const warnings = [];
    const inferredFields = Array.isArray(item.inferredFields)
      ? item.inferredFields.filter((f) => typeof f === "string")
      : [];

    // Provider & Model check against existing modelCatalog.js
    const providerId = VALID_PROVIDER_IDS.has(item.providerId)
      ? item.providerId
      : "";
    if (!providerId) {
      warnings.push("Provider was unspecified or unsupported — please select one.");
    }

    let modelId = "";
    if (providerId) {
      const models = getModelsByProvider(providerId);
      const modelExists = models.some((m) => m.id === item.modelId);
      if (modelExists) {
        modelId = item.modelId;
      } else {
        warnings.push("Model was unspecified or unsupported — please select one.");
      }
    }

    // Numeric fields (never invent; keep empty string if missing/invalid)
    const requestsPerMonth =
      typeof item.requestsPerMonth === "number" &&
      Number.isFinite(item.requestsPerMonth) &&
      item.requestsPerMonth > 0
        ? Math.round(item.requestsPerMonth)
        : "";

    const inputTokens = isNonNegativeNumber(item.inputTokens)
      ? Math.round(item.inputTokens)
      : "";

    const outputTokens = isNonNegativeNumber(item.outputTokens)
      ? Math.round(item.outputTokens)
      : "";

    const taskType = VALID_TASK_TYPES.has(item.taskType) ? item.taskType : "";
    const qualityRequirement = VALID_QUALITY_LEVELS.has(item.qualityRequirement)
      ? item.qualityRequirement
      : "";

    const repeatedPrefixPct = isPercentage(item.repeatedPrefixPct)
      ? Math.round(item.repeatedPrefixPct)
      : 0;

    const batchEligiblePct = isPercentage(item.batchEligiblePct)
      ? Math.round(item.batchEligiblePct)
      : 0;

    normalized.push({
      tempId: `ai-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name:
        typeof item.name === "string" && item.name.trim()
          ? item.name.trim()
          : "Extracted Workload",
      providerId,
      modelId,
      requestsPerMonth,
      inputTokens,
      outputTokens,
      taskType,
      qualityRequirement,
      repeatedPrefixPct,
      batchEligiblePct,
      inferredFields,
      warnings,
      notes: typeof item.notes === "string" ? item.notes.trim() : "",
    });
  }

  if (normalized.length === 0) {
    return {
      ok: false,
      error: "AI returned malformed workload entries.",
      workloads: [],
    };
  }

  return { ok: true, error: null, workloads: normalized };
}
