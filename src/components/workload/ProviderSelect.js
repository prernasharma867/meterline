"use client";

import { PROVIDERS } from "@/data/modelCatalog";

export default function ProviderSelect({
  id = "provider-select",
  value,
  onChange,
  error = "",
  disabled = false,
}) {
  return (
    <div className="field-group">
      <label htmlFor={id} className="field-label">
        AI Provider <span className="required-star" aria-hidden="true">*</span>
      </label>
      <select
        id={id}
        name="provider"
        className={`field-control ${error ? "field-control-error" : ""}`}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        aria-required="true"
        aria-invalid={Boolean(error)}
      >
        <option value="">Select an AI provider</option>
        {PROVIDERS.map((provider) => (
          <option key={provider.id} value={provider.id}>
            {provider.label}
          </option>
        ))}
      </select>
      {error ? (
        <p className="field-error" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}