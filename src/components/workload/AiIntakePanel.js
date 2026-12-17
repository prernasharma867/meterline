"use client";

import { useState } from "react";
import {
  PROVIDERS,
  TASK_TYPES,
  QUALITY_REQUIREMENTS,
  getModelsByProvider,
} from "@/data/modelCatalog";

const EXAMPLE_PLACEHOLDER =
  'Example: "We run a customer support chatbot using GPT-4-class models. We receive around 40,000 chats per month with a long shared system prompt. We also run a nightly job that classifies 200,000 customer tickets."';

export default function AiIntakePanel({ onImportWorkloads }) {
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [drafts, setDrafts] = useState([]);

  async function handleGenerate() {
    const trimmed = description.trim();
    if (!trimmed) {
      setError("Please describe your AI workload before generating.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/extract-workloads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description: trimmed }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data?.error || "Could not extract workloads. Please try again.");
        return;
      }

      setDrafts(Array.isArray(data?.workloads) ? data.workloads : []);
    } catch {
      setError(
        "Network error while contacting the AI service. Your description is preserved — you can retry or use the manual form below."
      );
    } finally {
      setLoading(false);
    }
  }

  function updateDraft(tempId, field, value) {
    setDrafts((prev) =>
      prev.map((item) => {
        if (item.tempId !== tempId) return item;
        if (field === "providerId") {
          return { ...item, providerId: value, modelId: "" };
        }
        return { ...item, [field]: value };
      })
    );
  }

  function removeDraft(tempId) {
    setDrafts((prev) => prev.filter((item) => item.tempId !== tempId));
  }

  function handleConfirmImport() {
    if (drafts.length === 0) return;

    const toImport = drafts.map((d) => ({
      id: `wl-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: d.name.trim() || "Extracted Workload",
      providerId: d.providerId,
      modelId: d.modelId,
      requestsPerMonth: Number(d.requestsPerMonth) || 0,
      inputTokens: Number(d.inputTokens) || 0,
      outputTokens: Number(d.outputTokens) || 0,
      taskType: d.taskType,
      qualityRequirement: d.qualityRequirement,
      repeatedPrefixPct: Number(d.repeatedPrefixPct) || 0,
      batchEligiblePct: Number(d.batchEligiblePct) || 0,
    }));

    onImportWorkloads(toImport);
    setDrafts([]);
  }

  return (
    <section className="ai-intake-card" aria-label="AI-powered workload intake">
      <div className="ai-intake-header">
        <h2>Describe your AI workload</h2>
        <p className="ai-intake-subtitle">
          Write in plain English and Meterline will extract structured workload
          drafts for you to review and edit before calculating costs.
        </p>
      </div>

      <textarea
        className="ai-intake-textarea"
        rows={4}
        maxLength={2000}
        placeholder={EXAMPLE_PLACEHOLDER}
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        disabled={loading}
      />

      <div className="ai-intake-footer">
        <span className="ai-intake-privacy">
          Processed securely on the server to extract workload details. You can
          always edit values or use the manual form below. ({description.length}
          /2000)
        </span>
        <button
          type="button"
          className="ai-generate-btn"
          onClick={handleGenerate}
          disabled={loading}
        >
          {loading ? (
            <>
              <span className="ai-btn-spinner" aria-hidden="true" />
              <span>Analyzing...</span>
            </>
          ) : (
            <>
              <svg
                className="ai-btn-icon"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z" />
                <path d="M20 3v4" />
                <path d="M22 5h-4" />
              </svg>
              <span>Generate Workloads</span>
            </>
          )}
        </button>
      </div>

      {error && (
        <div className="ai-intake-error" role="alert">
          <p>{error}</p>
        </div>
      )}

      {drafts.length > 0 && (
        <div className="ai-review-panel">
          <div className="ai-review-header">
            <h3>Review &amp; Edit Extracted Workloads ({drafts.length})</h3>
            <p>
              Verify inferred fields and fill any missing token counts before
              adding them to your workload list.
            </p>
          </div>

          <div className="ai-draft-list">
            {drafts.map((draft) => {
              const availableModels = draft.providerId
                ? getModelsByProvider(draft.providerId)
                : [];

              return (
                <div key={draft.tempId} className="ai-draft-card">
                  <div className="ai-draft-top">
                    <input
                      type="text"
                      className="ai-draft-name-input"
                      value={draft.name}
                      onChange={(e) =>
                        updateDraft(draft.tempId, "name", e.target.value)
                      }
                      aria-label="Workload name"
                    />
                    <button
                      type="button"
                      className="btn-ghost-danger"
                      onClick={() => removeDraft(draft.tempId)}
                    >
                      Remove
                    </button>
                  </div>

                  {draft.inferredFields.length > 0 && (
                    <p className="ai-badge-note">
                      <strong>AI-inferred fields:</strong>{" "}
                      {draft.inferredFields.join(", ")}
                    </p>
                  )}

                  {draft.warnings.length > 0 && (
                    <ul className="ai-warning-list">
                      {draft.warnings.map((w, idx) => (
                        <li key={idx}>{w}</li>
                      ))}
                    </ul>
                  )}

                  {draft.notes && (
                    <p className="ai-draft-note">{draft.notes}</p>
                  )}

                  <div className="ai-draft-grid">
                    <label>
                      Provider
                      <select
                        value={draft.providerId}
                        onChange={(e) =>
                          updateDraft(draft.tempId, "providerId", e.target.value)
                        }
                      >
                        <option value="">Select provider</option>
                        {PROVIDERS.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name || p.id}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label>
                      Model
                      <select
                        value={draft.modelId}
                        disabled={!draft.providerId}
                        onChange={(e) =>
                          updateDraft(draft.tempId, "modelId", e.target.value)
                        }
                      >
                        <option value="">Select model</option>
                        {availableModels.map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.name || m.id}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label>
                      Requests / month
                      <input
                        type="number"
                        min="1"
                        value={draft.requestsPerMonth}
                        onChange={(e) =>
                          updateDraft(
                            draft.tempId,
                            "requestsPerMonth",
                            e.target.value
                          )
                        }
                        placeholder="e.g. 40000"
                      />
                    </label>

                    <label>
                      Avg input tokens
                      <input
                        type="number"
                        min="0"
                        value={draft.inputTokens}
                        onChange={(e) =>
                          updateDraft(draft.tempId, "inputTokens", e.target.value)
                        }
                        placeholder="e.g. 800"
                      />
                    </label>

                    <label>
                      Avg output tokens
                      <input
                        type="number"
                        min="0"
                        value={draft.outputTokens}
                        onChange={(e) =>
                          updateDraft(
                            draft.tempId,
                            "outputTokens",
                            e.target.value
                          )
                        }
                        placeholder="e.g. 250"
                      />
                    </label>

                    <label>
                      Task type
                      <select
                        value={draft.taskType}
                        onChange={(e) =>
                          updateDraft(draft.tempId, "taskType", e.target.value)
                        }
                      >
                        <option value="">Select task</option>
                        {TASK_TYPES.map((t) => {
                          const val = t.value || t;
                          const label = t.label || t;
                          return (
                            <option key={val} value={val}>
                              {label}
                            </option>
                          );
                        })}
                      </select>
                    </label>

                    <label>
                      Quality requirement
                      <select
                        value={draft.qualityRequirement}
                        onChange={(e) =>
                          updateDraft(
                            draft.tempId,
                            "qualityRequirement",
                            e.target.value
                          )
                        }
                      >
                        <option value="">Select quality</option>
                        {QUALITY_REQUIREMENTS.map((q) => {
                          const val = q.value || q;
                          const label = q.label || q;
                          return (
                            <option key={val} value={val}>
                              {label}
                            </option>
                          );
                        })}
                      </select>
                    </label>

                    <label>
                      Repeated prefix (%)
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={draft.repeatedPrefixPct}
                        onChange={(e) =>
                          updateDraft(
                            draft.tempId,
                            "repeatedPrefixPct",
                            e.target.value
                          )
                        }
                      />
                    </label>

                    <label>
                      Batch eligible (%)
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={draft.batchEligiblePct}
                        onChange={(e) =>
                          updateDraft(
                            draft.tempId,
                            "batchEligiblePct",
                            e.target.value
                          )
                        }
                      />
                    </label>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="ai-review-actions">
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setDrafts([])}
            >
              Discard Drafts
            </button>
            <button
              type="button"
              className="btn-primary"
              onClick={handleConfirmImport}
            >
              Use These Workloads
            </button>
          </div>
        </div>
      )}
    </section>
  );
}