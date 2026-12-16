"use client";

import { getModelLabel, getProviderLabel } from "@/data/modelCatalog";

export default function WorkloadList({
  workloads,
  onRemoveWorkload,
  onClearAll,
}) {
  return (
    <section className="workload-list-panel" aria-label="Added workloads">
      <div className="workload-list-header">
        <div>
          <h2 className="section-heading">Added Workloads ({workloads.length})</h2>
          <p className="section-subtitle">
            Saved in your browser storage so they stay available across refreshes.
          </p>
        </div>
        {workloads.length > 0 ? (
          <button
            type="button"
            className="btn-secondary-outline"
            onClick={onClearAll}
          >
            Clear All
          </button>
        ) : null}
      </div>

      {workloads.length === 0 ? (
        <div className="empty-state-box">
          <p className="empty-state-title">No workloads added yet</p>
          <p className="empty-state-copy">
            Fill out the form above and click &ldquo;Add Workload&rdquo; to
            start building your workload list.
          </p>
        </div>
      ) : (
        <ul className="workload-items-list">
          {workloads.map((item, index) => {
            const providerName =
              getProviderLabel(item.providerId) || item.providerId;
            const modelName = getModelLabel(item.modelId) || item.modelId;

            return (
              <li key={item.id} className="workload-card">
                <div className="workload-card-top">
                  <div>
                    <span className="workload-index-badge">
                      Workload #{index + 1}
                    </span>
                    <h3 className="workload-card-title">
                      {providerName} — {modelName}
                    </h3>
                  </div>
                  <button
                    type="button"
                    className="btn-danger-ghost"
                    onClick={() => onRemoveWorkload(item.id)}
                    aria-label={`Remove Workload ${index + 1}`}
                  >
                    Remove
                  </button>
                </div>

                <dl className="workload-meta-grid">
                  <div>
                    <dt>Requests / Month</dt>
                    <dd>{Number(item.requestsPerMonth).toLocaleString()}</dd>
                  </div>
                  <div>
                    <dt>Input / Output Tokens</dt>
                    <dd>
                      {Number(item.inputTokens).toLocaleString()} in /{" "}
                      {Number(item.outputTokens).toLocaleString()} out
                    </dd>
                  </div>
                  <div>
                    <dt>Task Type</dt>
                    <dd>{item.taskType}</dd>
                  </div>
                  <div>
                    <dt>Quality Requirement</dt>
                    <dd>{item.qualityRequirement}</dd>
                  </div>
                  <div>
                    <dt>Repeated Prefix %</dt>
                    <dd>{Number(item.repeatedPrefixPct)}%</dd>
                  </div>
                  <div>
                    <dt>Batch Eligible %</dt>
                    <dd>{Number(item.batchEligiblePct)}%</dd>
                  </div>
                </dl>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
