# Cost Engine Architecture

- **Data Separation:** `src/data/modelCatalog.js` defines providers/models/tiers; `src/data/pricingConfig.js` defines per-1M token rates, feature flags, source URLs, and verification dates.
- **Deterministic Engine (`src/utils/calculateWorkloadCost.js`):** Pure JavaScript with no React or LLM dependencies.
- **Sequential Optimization Order (Prevents Double Counting):**
  1. Model Routing / Downgrade (based on `qualityRequirement`).
  2. Prompt Caching (only on repeated prefix share when `supportsCaching` is `true`).
  3. Batch Processing (only on remaining non-cached eligible tokens when `supportsBatch` is `true`).
  4. Meterline Committed Capacity (20% assignment assumption applied to remaining cost).
- **Non-Negative Guard:** Final optimized cost is clamped to `[0, baselineCost]`, and missing pricing returns `pricingAvailable: false` (`null` costs).