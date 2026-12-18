import test from "node:test";
import assert from "node:assert/strict";
import {
  calculateBaseTokenCost,
  calculatePortfolioSummary,
  calculateWorkloadCost,
  recommendModelForWorkload,
} from "../src/utils/calculateWorkloadCost.js";
import { getModelPricing } from "../src/data/pricingConfig.js";

test("1. Calculates input token cost accurately", () => {
  const pricing = getModelPricing("gpt-4o");
  const base = calculateBaseTokenCost(1_000_000, 0, pricing);
  assert.equal(base.inputCost, 2.5);
  assert.equal(base.outputCost, 0);
  assert.equal(base.totalCost, 2.5);
});

test("2. Calculates output token cost accurately", () => {
  const pricing = getModelPricing("gpt-4o");
  const base = calculateBaseTokenCost(0, 500_000, pricing);
  assert.equal(base.inputCost, 0);
  assert.equal(base.outputCost, 5.0);
  assert.equal(base.totalCost, 5.0);
});

test("3. Calculates combined monthly cost and annual savings", () => {
  const result = calculateWorkloadCost(
    {
      id: "w-1",
      providerId: "openai",
      modelId: "gpt-4o",
      requestsPerMonth: 100_000,
      inputTokens: 1_000,
      outputTokens: 500,
      taskType: "Chat",
      qualityRequirement: "Must stay frontier",
      repeatedPrefixPct: 0,
      batchEligiblePct: 0,
    },
    { includeCommittedCapacity: false }
  );

  // 100M input * $2.5/1M = $250; 50M output * $10/1M = $500 => $750
  assert.equal(result.pricingAvailable, true);
  assert.equal(result.baselineCost, 750);
  assert.equal(result.optimizedCost, 750);
  assert.equal(result.monthlySavings, 0);
  assert.equal(result.annualSavings, 0);
});

test("4. Model downgrade respects quality requirement", () => {
  const frontierRec = recommendModelForWorkload({
    providerId: "openai",
    modelId: "gpt-4o",
    qualityRequirement: "Must stay frontier",
  });
  assert.equal(frontierRec.switched, false);
  assert.equal(frontierRec.modelId, "gpt-4o");

  const midRec = recommendModelForWorkload({
    providerId: "openai",
    modelId: "gpt-4o",
    qualityRequirement: "Good enough is fine",
  });
  assert.equal(midRec.switched, true);
  assert.equal(midRec.modelId, "gpt-4o-mini");
});

test("5. Prompt caching applies only when supported", () => {
  const supported = calculateWorkloadCost(
    {
      id: "cache-yes",
      providerId: "anthropic",
      modelId: "claude-sonnet-4-5",
      requestsPerMonth: 100_000,
      inputTokens: 10_000,
      outputTokens: 0,
      qualityRequirement: "Must stay frontier",
      repeatedPrefixPct: 50,
      batchEligiblePct: 0,
    },
    { includeCommittedCapacity: false }
  );
  assert.ok(supported.prefixSavings > 0);

  const unsupported = calculateWorkloadCost(
    {
      id: "cache-no",
      providerId: "together",
      modelId: "meta-llama/Llama-3.3-70B-Instruct-Turbo",
      requestsPerMonth: 100_000,
      inputTokens: 10_000,
      outputTokens: 0,
      qualityRequirement: "Must stay frontier",
      repeatedPrefixPct: 50,
      batchEligiblePct: 0,
    },
    { includeCommittedCapacity: false }
  );
  assert.equal(unsupported.prefixSavings, 0);
});

test("6. Batch discount applies only when model supports batch and pct > 0", () => {
  const noBatch = calculateWorkloadCost(
    {
      id: "batch-0",
      providerId: "openai",
      modelId: "gpt-4o",
      requestsPerMonth: 100_000,
      inputTokens: 1_000,
      outputTokens: 1_000,
      qualityRequirement: "Must stay frontier",
      repeatedPrefixPct: 0,
      batchEligiblePct: 0,
    },
    { includeCommittedCapacity: false }
  );
  assert.equal(noBatch.batchSavings, 0);

  const deepseekNoBatchApi = calculateWorkloadCost(
    {
      id: "ds-batch",
      providerId: "deepseek",
      modelId: "deepseek-chat",
      requestsPerMonth: 100_000,
      inputTokens: 1_000,
      outputTokens: 1_000,
      qualityRequirement: "Must stay frontier",
      repeatedPrefixPct: 0,
      batchEligiblePct: 100,
    },
    { includeCommittedCapacity: false }
  );
  assert.equal(deepseekNoBatchApi.batchSavings, 0);
});

test("7. Committed capacity applies 20% assignment assumption", () => {
  const res = calculateWorkloadCost(
    {
      id: "cap-20",
      providerId: "openai",
      modelId: "gpt-4o",
      requestsPerMonth: 100_000,
      inputTokens: 1_000,
      outputTokens: 0,
      qualityRequirement: "Must stay frontier",
      repeatedPrefixPct: 0,
      batchEligiblePct: 0,
    },
    { includeCommittedCapacity: true }
  );

  // Base = $250; 20% committed capacity = $50 => $200
  assert.equal(res.baselineCost, 250);
  assert.equal(res.committedCapacitySavings, 50);
  assert.equal(res.optimizedCost, 200);
  assert.equal(res.annualSavings, 600);
});

test("8. Combined optimization prevents double counting and keeps savings non-negative", () => {
  const res = calculateWorkloadCost(
    {
      id: "combo",
      providerId: "anthropic",
      modelId: "claude-sonnet-4-5",
      requestsPerMonth: 100_000,
      inputTokens: 5_000,
      outputTokens: 1_000,
      qualityRequirement: "Good enough is fine",
      repeatedPrefixPct: 80,
      batchEligiblePct: 80,
    },
    { includeCommittedCapacity: true }
  );

  assert.ok(res.optimizedCost >= 0);
  assert.ok(res.optimizedCost <= res.baselineCost);
  assert.ok(res.monthlySavings >= 0);
  assert.ok(res.annualSavings >= 0);
});

test("9. Missing or unknown pricing does not silently become zero", () => {
  const summary = calculatePortfolioSummary([
    {
      id: "missing-model",
      providerId: "openai",
      modelId: "non-existent-model-id",
      requestsPerMonth: 100_000,
      inputTokens: 1_000,
      outputTokens: 500,
      qualityRequirement: "Must stay frontier",
    },
  ]);

  assert.equal(summary.unavailableCount, 1);
  assert.equal(summary.items[0].pricingAvailable, false);
  assert.equal(summary.items[0].baselineCost, null);
  assert.equal(summary.totalBaselineCost, 0);
});