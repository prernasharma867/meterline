
import { describe, test } from "node:test";
import assert from "node:assert/strict";

import {
  validateAiExtractionResponse,
} from "../src/utils/validateAiWorkloads.js";

import {
  PROVIDERS,
  TASK_TYPES,
  QUALITY_REQUIREMENTS,
  getModelsByProvider,
} from "../src/data/modelCatalog.js";

const getValue = (item) => item?.value || item;

const validProvider = PROVIDERS.find(
  (provider) => getModelsByProvider(provider.id).length > 0
);

assert.ok(validProvider, "Model catalog must contain a provider with models");

const validModel = getModelsByProvider(validProvider.id)[0];

const validTaskType = getValue(TASK_TYPES[0]);
const validQuality = getValue(QUALITY_REQUIREMENTS[0]);

describe("Gemini AI Workload Validation", () => {
  test("1. Accepts and normalizes a valid Gemini workload response", () => {
    const geminiResponse = {
      workloads: [
        {
          name: " Customer Support AI ",
          providerId: validProvider.id,
          modelId: validModel.id,
          requestsPerMonth: 10000,
          inputTokens: 1200,
          outputTokens: 500,
          taskType: validTaskType,
          qualityRequirement: validQuality,
          repeatedPrefixPct: 80,
          batchEligiblePct: 50,
          inferredFields: ["inputTokens", "outputTokens"],
          notes: "  Customer support workload  ",
        },
      ],
    };

    const result = validateAiExtractionResponse(geminiResponse);

    assert.equal(result.ok, true);
    assert.equal(result.error, null);
    assert.equal(result.workloads.length, 1);

    const workload = result.workloads[0];

    assert.equal(workload.name, "Customer Support AI");
    assert.equal(workload.providerId, validProvider.id);
    assert.equal(workload.modelId, validModel.id);
    assert.equal(workload.requestsPerMonth, 10000);
    assert.equal(workload.inputTokens, 1200);
    assert.equal(workload.outputTokens, 500);
    assert.equal(workload.repeatedPrefixPct, 80);
    assert.equal(workload.batchEligiblePct, 50);
    assert.equal(workload.notes, "Customer support workload");

    assert.ok(workload.tempId.startsWith("ai-"));
    assert.deepEqual(workload.inferredFields, [
      "inputTokens",
      "outputTokens",
    ]);
  });

  test("2. Rejects malformed responses and safely handles unsupported fields", () => {
    const malformedResult = validateAiExtractionResponse({
      invalid: "response",
    });

    assert.equal(malformedResult.ok, false);
    assert.equal(malformedResult.workloads.length, 0);
    assert.equal(
      malformedResult.error,
      "AI response must contain a 'workloads' array."
    );

    const unsafeGeminiResponse = {
      workloads: [
        {
          name: "Unknown Provider Workload",
          providerId: "fake-provider",
          modelId: "fake-model",
          requestsPerMonth: -100,
          inputTokens: -500,
          outputTokens: "not-a-number",
          taskType: "invalid-task",
          qualityRequirement: "invalid-quality",
          repeatedPrefixPct: 150,
          batchEligiblePct: -20,
          inferredFields: ["inputTokens", 123],
        },
      ],
    };

    const safeResult = validateAiExtractionResponse(unsafeGeminiResponse);

    assert.equal(safeResult.ok, true);

    const workload = safeResult.workloads[0];

    assert.equal(workload.providerId, "");
    assert.equal(workload.modelId, "");
    assert.equal(workload.requestsPerMonth, "");
    assert.equal(workload.inputTokens, "");
    assert.equal(workload.outputTokens, "");
    assert.equal(workload.taskType, "");
    assert.equal(workload.qualityRequirement, "");
    assert.equal(workload.repeatedPrefixPct, 0);
    assert.equal(workload.batchEligiblePct, 0);

    assert.ok(workload.warnings.length > 0);
    assert.deepEqual(workload.inferredFields, ["inputTokens"]);
  });
});
