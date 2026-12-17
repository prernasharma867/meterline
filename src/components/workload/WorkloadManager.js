"use client";
import AiIntakePanel from "./AiIntakePanel";
import { useEffect, useState } from "react";
import {
  createEmptyWorkloadDraft,
  validateWorkloadDraft,
} from "@/utils/validateWorkload";
import { createPresetWorkloadItems } from "@/data/sampleWorkloads";
import ProviderSelect from "@/components/workload/ProviderSelect";
import ModelSelect from "@/components/workload/ModelSelect";
import WorkloadMetricsFields from "@/components/workload/WorkloadMetricsFields";
import WorkloadList from "@/components/workload/WorkloadList";
import CostComparisonPanel from "@/components/workload/CostComparisonPanel";

const STORAGE_KEY = "meterline_workloads_v1";

function loadSavedWorkloads() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.warn("Could not parse saved workloads from localStorage:", error);
    return [];
  }
}

export default function WorkloadManager() {
  const [draft, setDraft] = useState(() => createEmptyWorkloadDraft());
  const [errors, setErrors] = useState({});
  const [workloads, setWorkloads] = useState([]);
  const [hasHydrated, setHasHydrated] = useState(false);

  useEffect(() => {
    const initialWorkloads = loadSavedWorkloads();
    setWorkloads(initialWorkloads);
    setHasHydrated(true);
  }, []);

  useEffect(() => {
    if (!hasHydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(workloads));
    } catch (error) {
      console.warn("Could not save workloads to localStorage:", error);
    }
  }, [workloads, hasHydrated]);

  function handleImportAiWorkloads(newWorkloads) {
  setWorkloads((prev) => [...prev, ...newWorkloads]);
}

  function handleProviderChange(nextProviderId) {
    setDraft((prev) => ({
      ...prev,
      providerId: nextProviderId,
      modelId: "",
    }));
    setErrors((prev) => {
      const nextErrors = { ...prev };
      delete nextErrors.providerId;
      delete nextErrors.modelId;
      return nextErrors;
    });
  }

  function handleModelChange(nextModelId) {
    setDraft((prev) => ({
      ...prev,
      modelId: nextModelId,
    }));
    setErrors((prev) => {
      const nextErrors = { ...prev };
      delete nextErrors.modelId;
      return nextErrors;
    });
  }

  function handleFieldChange(fieldName, nextValue) {
    setDraft((prev) => ({
      ...prev,
      [fieldName]: nextValue,
    }));
    setErrors((prev) => {
      const nextErrors = { ...prev };
      delete nextErrors[fieldName];
      return nextErrors;
    });
  }

  function handleSubmit(event) {
    event.preventDefault();
    const validationErrors = validateWorkloadDraft(draft);

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const newWorkload = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      providerId: draft.providerId,
      modelId: draft.modelId,
      requestsPerMonth: Number(draft.requestsPerMonth),
      inputTokens: Number(draft.inputTokens),
      outputTokens: Number(draft.outputTokens),
      taskType: draft.taskType,
      qualityRequirement: draft.qualityRequirement,
      repeatedPrefixPct: Number(draft.repeatedPrefixPct),
      batchEligiblePct: Number(draft.batchEligiblePct),
    };

    setWorkloads((prev) => [...prev, newWorkload]);
    setDraft(createEmptyWorkloadDraft());
    setErrors({});
  }

  function handleLoadSampleWorkloads() {
    const presetItems = createPresetWorkloadItems();
    setWorkloads((prev) => [...prev, ...presetItems]);
  }

  function handleResetDraft() {
    setDraft(createEmptyWorkloadDraft());
    setErrors({});
  }

  function handleRemoveWorkload(targetId) {
    setWorkloads((prev) => prev.filter((item) => item.id !== targetId));
  }

  function handleClearAll() {
    setWorkloads([]);
  }

  return (
    <div className="workload-workspace">
      <div className="workspace-left-column">
        <AiIntakePanel onImportWorkloads={handleImportAiWorkloads} />

        <form
          className="workload-form-card"
          onSubmit={handleSubmit}
          noValidate
          aria-label="Add LLM Workload Form"
        >
          <div className="workload-form-header">
            <h2 className="section-heading">Configure Workload</h2>
            <p className="section-subtitle">
              Choose a provider and model, enter monthly traffic and token
              counts, and set task, quality, caching, and batching parameters.
            </p>
          </div>

          <div className="provider-model-row">
            <ProviderSelect
              value={draft.providerId}
              onChange={handleProviderChange}
              error={errors.providerId || ""}
            />
            <ModelSelect
              providerId={draft.providerId}
              value={draft.modelId}
              onChange={handleModelChange}
              error={errors.modelId || ""}
            />
          </div>

          <WorkloadMetricsFields
            values={draft}
            errors={errors}
            onFieldChange={handleFieldChange}
          />

          <div className="workload-form-actions">
            <button type="submit" className="btn-primary-action">
              Add Workload
            </button>
            <button
              type="button"
              className="btn-secondary-outline"
              onClick={handleLoadSampleWorkloads}
            >
              Load Sample Workloads
            </button>
            <button
              type="button"
              className="btn-secondary-outline"
              onClick={handleResetDraft}
            >
              Reset Form
            </button>
          </div>
        </form>

        <WorkloadList
          workloads={workloads}
          onRemoveWorkload={handleRemoveWorkload}
          onClearAll={handleClearAll}
        />
      </div>

      <div className="workspace-right-column">
        <CostComparisonPanel workloads={workloads} />
      </div>
    </div>
  );
}