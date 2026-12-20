"use client";

import { calculatePortfolioSummary } from "@/utils/calculateWorkloadCost";
import ShareReportButton from "@/components/ShareReportButton";

function formatUsd(amount) {
  if (amount === null || amount === undefined || !Number.isFinite(amount)) {
    return "Unavailable";
  }
  return `$${amount.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export default function CostComparisonPanel({ workloads }) {
  const summary = calculatePortfolioSummary(workloads);

  const reportWorkloads = summary.items.map((item, idx) => ({
    name: item.taskType ? `${item.taskType} #${idx + 1}` : `Workload ${idx + 1}`,
    provider: item.providerLabel || "unknown",
    model: item.recommendedModelLabel || item.currentModelLabel || "",
    monthlyCost: Number.isFinite(item.optimizedCost) ? item.optimizedCost : 0,
  }));

  return (
    <section
      className="cost-comparison-panel"
      aria-label="Cost optimization and comparison"
    >
      <div className="cost-panel-header">
        <h2 className="section-heading">Cost &amp; Optimization Comparison</h2>
        <p className="section-subtitle">
          Deterministic monthly and annual estimates from token volume, routing
          rules, caching/batch support, and an assumed 20% Meterline committed
          capacity discount (assignment assumption, not a verified provider offer).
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
          {summary.unavailableCount > 0 && (
            <div className="empty-state-box" role="status">
              <p className="empty-state-title">
                {summary.unavailableCount} workload(s) missing verified pricing
              </p>
              <p className="empty-state-copy">
                Excluded from totals rather than defaulting to zero or fabricated
                rates.
              </p>
            </div>
          )}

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

            <div className="summary-metric-card">
              <span className="summary-label">Est. Annual Savings</span>
              <strong className="summary-value summary-value-savings">
                {formatUsd(summary.totalAnnualSavings)}
              </strong>
            </div>
          </div>

          <div style={{ margin: "1rem 0 1.25rem" }}>
            <ShareReportButton
              baselineMonthly={summary.totalBaselineCost}
              optimizedMonthly={summary.totalOptimizedCost}
              workloads={reportWorkloads}
            />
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
              <div className="lever-chip">
                <span className="lever-title">Committed Capacity (20%*)</span>
                <strong className="lever-amount">
                  {formatUsd(summary.totalCommittedCapacitySavings)}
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
                      Workload #{index + 1} {"\u2022"} {item.taskType}
                    </span>
                    <h3 className="comparison-card-title">
                      {item.providerLabel}: {item.currentModelLabel}
                      {item.modelSwitched
                        ? ` \u2192 ${item.recommendedModelLabel}`
                        : " (Kept)"}
                    </h3>
                  </div>
                  <span className="savings-pill">
                    {item.pricingAvailable
                      ? `Save ${formatUsd(item.monthlySavings)}/mo`
                      : "Pricing Unavailable"}
                  </span>
                </div>

                <p className="comparison-reason">{item.recommendationReason}</p>

                {item.appliedStrategies?.length > 0 && (
                  <p className="comparison-reason">
                    Strategies: {item.appliedStrategies.join(" \u2022 ")}
                  </p>
                )}

                <dl className="comparison-metrics-row">
                  <div>
                    <dt>Monthly In / Out Tokens</dt>
                    <dd>
                      {item.monthlyInputTokens.toLocaleString("en-US")} /{" "}
                      {item.monthlyOutputTokens.toLocaleString("en-US")}
                    </dd>
                  </div>
                  <div>
                    <dt>Baseline Cost</dt>
                    <dd>{formatUsd(item.baselineCost)}</dd>
                  </div>
                  <div>
                    <dt>Optimized Cost</dt>
                    <dd>{formatUsd(item.optimizedCost)}</dd>
                  </div>
                  <div>
                    <dt>Annual Savings</dt>
                    <dd>{formatUsd(item.annualSavings)}</dd>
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