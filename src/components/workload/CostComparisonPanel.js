"use client";

import { calculatePortfolioSummary } from "@/utils/calculateWorkloadCost";

function formatUsd(amount) {
  const safe = Number.isFinite(amount) ? amount : 0;
  return `$${safe.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export default function CostComparisonPanel({ workloads }) {
  const summary = calculatePortfolioSummary(workloads);

  return (
    <section
      className="cost-comparison-panel"
      aria-label="Cost optimization and comparison"
    >
      <div className="cost-panel-header">
        <h2 className="section-heading">Cost &amp; Optimization Comparison</h2>
        <p className="section-subtitle">
          Deterministic monthly estimates based on token volume, quality bar,
          repeated prefix caching, and batch eligibility.
        </p>
      </div>

      {summary.workloadCount === 0 ? (
        <div className="empty-state-box">
          <p className="empty-state-title">No cost estimates yet</p>
          <p className="empty-state-copy">
            Add at least one workload to view baseline vs. optimized monthly
            costs and potential savings.
          </p>
        </div>
      ) : (
        <>
          <div className="cost-summary-grid">
            <div className="summary-metric-card">
              <span className="summary-label">Baseline / Month</span>
              <strong className="summary-value">
                {formatUsd(summary.totalBaselineCost)}
              </strong>
            </div>

            <div className="summary-metric-card">
              <span className="summary-label">Optimized / Month</span>
              <strong className="summary-value summary-value-accent">
                {formatUsd(summary.totalOptimizedCost)}
              </strong>
            </div>

            <div className="summary-metric-card">
              <span className="summary-label">Est. Monthly Savings</span>
              <strong className="summary-value summary-value-savings">
                {formatUsd(summary.totalMonthlySavings)} (
                {summary.totalSavingsPct.toFixed(1)}%)
              </strong>
            </div>
          </div>

          <div className="savings-levers-box" aria-label="Savings breakdown by lever">
            <p className="levers-heading">Savings Breakdown by Lever</p>
            <div className="savings-levers-grid">
              <div className="lever-chip">
                <span className="lever-title">Model Routing</span>
                <strong className="lever-amount">
                  {formatUsd(summary.totalModelRoutingSavings)}
                </strong>
              </div>
              <div className="lever-chip">
                <span className="lever-title">Prefix Cache</span>
                <strong className="lever-amount">
                  {formatUsd(summary.totalPrefixSavings)}
                </strong>
              </div>
              <div className="lever-chip">
                <span className="lever-title">Batch Processing</span>
                <strong className="lever-amount">
                  {formatUsd(summary.totalBatchSavings)}
                </strong>
              </div>
            </div>
          </div>

          <ul className="comparison-items-list">
            {summary.items.map((item, index) => (
              <li key={item.workloadId} className="comparison-card">
                <div className="comparison-card-top">
                  <div>
                    <span className="workload-index-badge">
                      Workload #{index + 1} • {item.taskType}
                    </span>
                    <h3 className="comparison-card-title">
                      {item.providerLabel}: {item.currentModelLabel}
                      {item.modelSwitched
                        ? ` → ${item.recommendedModelLabel}`
                        : " (Kept)"}
                    </h3>
                  </div>
                  <span className="savings-pill">
                    Save {formatUsd(item.monthlySavings)}/mo
                  </span>
                </div>

                <p className="comparison-reason">{item.recommendationReason}</p>

                <dl className="comparison-metrics-row">
                  <div>
                    <dt>Baseline Cost</dt>
                    <dd>{formatUsd(item.baselineCost)}</dd>
                  </div>
                  <div>
                    <dt>Optimized Cost</dt>
                    <dd>{formatUsd(item.optimizedCost)}</dd>
                  </div>
                  <div>
                    <dt>Prefix Cache Savings</dt>
                    <dd>{formatUsd(item.prefixSavings)}</dd>
                  </div>
                  <div>
                    <dt>Batch Savings</dt>
                    <dd>{formatUsd(item.batchSavings)}</dd>
                  </div>
                </dl>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}