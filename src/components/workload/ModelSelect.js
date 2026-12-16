"use client";

import { getModelsByProvider } from "@/data/modelCatalog";

const TIER_LABELS = {
  flagship: "Flagship",
  mid: "Mid-Tier",
  small: "Smallest / Low-Cost",
};

export default function ModelSelect({
  id = "model-select",
  providerId,
  value,
  onChange,
  error = "",
  disabled = false,
}) {
  const availableModels = getModelsByProvider(providerId);
  const isProviderMissing = !providerId;
  const isDisabled = disabled || isProviderMissing;

  return (
    <div className="field-group">
      <label htmlFor={id} className="field-label">
        Model <span className="required-star" aria-hidden="true">*</span>
      </label>
      <select
        id={id}
        name="model"
        className={`field-control ${error ? "field-control-error" : ""}`}
        value={isProviderMissing ? "" : value}
        onChange={(e) => onChange(e.target.value)}
        disabled={isDisabled}
        aria-required="true"
        aria-invalid={Boolean(error)}
      >
        <option value="">
          {isProviderMissing
            ? "Select a provider first"
            : "Choose a model for this provider"}
        </option>
        {availableModels.map((model) => {
          const tierText = TIER_LABELS[model.tier] || model.tier;
          return (
            <option key={model.id} value={model.id}>
              {model.label} ({tierText})
            </option>
          );
        })}
      </select>
      {error ? (
        <p className="field-error" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}