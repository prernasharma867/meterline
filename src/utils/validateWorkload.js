import {
  getModelsByProvider,
  QUALITY_REQUIREMENTS,
  TASK_TYPES,
} from "@/data/modelCatalog";

export function createEmptyWorkloadDraft() {
  return {
    providerId: "",
    modelId: "",
    requestsPerMonth: "",
    inputTokens: "",
    outputTokens: "",
    taskType: "",
    qualityRequirement: "",
    repeatedPrefixPct: "0",
    batchEligiblePct: "0",
  };
}

function parseFiniteNumber(rawValue) {
  if (rawValue === "" || rawValue === null || rawValue === undefined) {
    return NaN;
  }
  const num = Number(rawValue);
  return Number.isFinite(num) ? num : NaN;
}

export function validateWorkloadDraft(values) {
  const errors = {};

  if (!values.providerId) {
    errors.providerId = "Please select an AI provider.";
  }

  const validModels = getModelsByProvider(values.providerId);
  const isValidModelForProvider = validModels.some(
    (model) => model.id === values.modelId
  );

  if (!values.providerId) {
    errors.modelId = "Select a provider first before choosing a model.";
  } else if (!values.modelId || !isValidModelForProvider) {
    errors.modelId = "Please select a valid model for the chosen provider.";
  }

  const requests = parseFiniteNumber(values.requestsPerMonth);
  if (Number.isNaN(requests) || requests <= 0) {
    errors.requestsPerMonth = "Requests per month must be greater than 0.";
  }

  const inputTokens = parseFiniteNumber(values.inputTokens);
  if (Number.isNaN(inputTokens) || inputTokens < 0) {
    errors.inputTokens = "Input tokens per request must be 0 or greater.";
  }

  const outputTokens = parseFiniteNumber(values.outputTokens);
  if (Number.isNaN(outputTokens) || outputTokens < 0) {
    errors.outputTokens = "Output tokens per request must be 0 or greater.";
  }

  if (!values.taskType || !TASK_TYPES.includes(values.taskType)) {
    errors.taskType = "Please select a task type.";
  }

  if (
    !values.qualityRequirement ||
    !QUALITY_REQUIREMENTS.includes(values.qualityRequirement)
  ) {
    errors.qualityRequirement = "Please select a quality requirement.";
  }

  const repeatedPrefixPct = parseFiniteNumber(values.repeatedPrefixPct);
  if (
    Number.isNaN(repeatedPrefixPct) ||
    repeatedPrefixPct < 0 ||
    repeatedPrefixPct > 100
  ) {
    errors.repeatedPrefixPct =
      "Repeated input prefix % must be between 0 and 100.";
  }

  const batchEligiblePct = parseFiniteNumber(values.batchEligiblePct);
  if (
    Number.isNaN(batchEligiblePct) ||
    batchEligiblePct < 0 ||
    batchEligiblePct > 100
  ) {
    errors.batchEligiblePct =
      "Batch eligibility % must be between 0 and 100.";
  }

  return errors;
}
