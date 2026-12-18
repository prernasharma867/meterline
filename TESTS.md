# Automated Tests

Executed via Node's built-in test runner (`node --test tests/costEngine.test.mjs`) on Node.js v24.11.1.

## Results (9/9 Passed, 0 Failed)
1. Input token cost calculation — **PASS**
2. Output token cost calculation — **PASS**
3. Combined monthly cost & annual savings — **PASS**
4. Model downgrade respects quality requirement — **PASS**
5. Prompt caching applies only when supported — **PASS**
6. Batch discount applies only when supported and `batchEligiblePct > 0` — **PASS**
7. Committed capacity applies 20% assignment assumption — **PASS**
8. Combined optimization prevents double counting & keeps savings non-negative — **PASS**
9. Missing or unknown pricing does not silently become zero — **PASS**