"use client";

import { QUALITY_REQUIREMENTS, TASK_TYPES } from "@/data/modelCatalog";

function renderFieldError(errorText) {
  if (!errorText) return null;
  return (
    <p className="field-error" role="alert">
      {errorText}
    </p>
  );
}

export default function WorkloadMetricsFields({
  values,
  errors,
  onFieldChange,
}) {
  return (
    <div className="workload-fields-grid">
      <div className="field-group">
        <label htmlFor="requests-per-month" className="field-label">
          Requests / Month{" "}
          <span className="required-star" aria-hidden="true">*</span>
        </label>
        <input
          id="requests-per-month"
          name="requestsPerMonth"
          type="number"
          min="1"
          step="1"
          className={`field-control ${
            errors.requestsPerMonth ? "field-control-error" : ""
          }`}
          value={values.requestsPerMonth}
          onChange={(e) => onFieldChange("requestsPerMonth", e.target.value)}
          placeholder="e.g., 50000"
          aria-required="true"
          aria-invalid={Boolean(errors.requestsPerMonth)}
        />
        <span className="field-hint">Must be greater than 0.</span>
        {renderFieldError(errors.requestsPerMonth)}
      </div>

      <div className="field-group">
        <label htmlFor="input-tokens" className="field-label">
          Input Tokens / Request{" "}
          <span className="required-star" aria-hidden="true">*</span>
        </label>
        <input
          id="input-tokens"
          name="inputTokens"
          type="number"
          min="0"
          step="1"
          className={`field-control ${
            errors.inputTokens ? "field-control-error" : ""
          }`}
          value={values.inputTokens}
          onChange={(e) => onFieldChange("inputTokens", e.target.value)}
          placeholder="e.g., 1200"
          aria-required="true"
          aria-invalid={Boolean(errors.inputTokens)}
        />
        <span className="field-hint">0 or greater.</span>
        {renderFieldError(errors.inputTokens)}
      </div>

      <div className="field-group">
        <label htmlFor="output-tokens" className="field-label">
          Output Tokens / Request{" "}
          <span className="required-star" aria-hidden="true">*</span>
        </label>
        <input
          id="output-tokens"
          name="outputTokens"
          type="number"
          min="0"
          step="1"
          className={`field-control ${
            errors.outputTokens ? "field-control-error" : ""
          }`}
          value={values.outputTokens}
          onChange={(e) => onFieldChange("outputTokens", e.target.value)}
          placeholder="e.g., 400"
          aria-required="true"
          aria-invalid={Boolean(errors.outputTokens)}
        />
        <span className="field-hint">0 or greater.</span>
        {renderFieldError(errors.outputTokens)}
      </div>

      <div className="field-group">
        <label htmlFor="task-type" className="field-label">
          Task Type <span className="required-star" aria-hidden="true">*</span>
        </label>
        <select
          id="task-type"
          name="taskType"
          className={`field-control ${errors.taskType ? "field-control-error" : ""}`}
          value={values.taskType}
          onChange={(e) => onFieldChange("taskType", e.target.value)}
          aria-required="true"
          aria-invalid={Boolean(errors.taskType)}
        >
          <option value="">Select a task type</option>
          {TASK_TYPES.map((task) => (
            <option key={task} value={task}>
              {task}
            </option>
          ))}
        </select>
        {renderFieldError(errors.taskType)}
      </div>

      <div className="field-group">
        <label htmlFor="quality-requirement" className="field-label">
          Quality Requirement{" "}
          <span className="required-star" aria-hidden="true">*</span>
        </label>
        <select
          id="quality-requirement"
          name="qualityRequirement"
          className={`field-control ${
            errors.qualityRequirement ? "field-control-error" : ""
          }`}
          value={values.qualityRequirement}
          onChange={(e) => onFieldChange("qualityRequirement", e.target.value)}
          aria-required="true"
          aria-invalid={Boolean(errors.qualityRequirement)}
        >
          <option value="">Select quality requirement</option>
          {QUALITY_REQUIREMENTS.map((quality) => (
            <option key={quality} value={quality}>
              {quality}
            </option>
          ))}
        </select>
        {renderFieldError(errors.qualityRequirement)}
      </div>

      <div className="field-group">
        <label htmlFor="repeated-prefix-pct" className="field-label">
          Repeated Input Prefix (%){" "}
          <span className="required-star" aria-hidden="true">*</span>
        </label>
        <input
          id="repeated-prefix-pct"
          name="repeatedPrefixPct"
          type="number"
          min="0"
          max="100"
          step="1"
          className={`field-control ${
            errors.repeatedPrefixPct ? "field-control-error" : ""
          }`}
          value={values.repeatedPrefixPct}
          onChange={(e) => onFieldChange("repeatedPrefixPct", e.target.value)}
          placeholder="0 to 100"
          aria-required="true"
          aria-invalid={Boolean(errors.repeatedPrefixPct)}
        />
        <span className="field-hint">Range: 0 to 100%.</span>
        {renderFieldError(errors.repeatedPrefixPct)}
      </div>

      <div className="field-group">
        <label htmlFor="batch-eligible-pct" className="field-label">
          Batch Eligibility (%){" "}
          <span className="required-star" aria-hidden="true">*</span>
        </label>
        <input
          id="batch-eligible-pct"
          name="batchEligiblePct"
          type="number"
          min="0"
          max="100"
          step="1"
          className={`field-control ${
            errors.batchEligiblePct ? "field-control-error" : ""
          }`}
          value={values.batchEligiblePct}
          onChange={(e) => onFieldChange("batchEligiblePct", e.target.value)}
          placeholder="0 to 100"
          aria-required="true"
          aria-invalid={Boolean(errors.batchEligiblePct)}
        />
        <span className="field-hint">Range: 0 to 100%.</span>
        {renderFieldError(errors.batchEligiblePct)}
      </div>
    </div>
  );
}