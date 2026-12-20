"use client";

import { useState } from "react";
import { ALLOWED_SPEND_BANDS } from "@/utils/validateLead";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function LeadCaptureForm({
  defaultSpendBand = "",
  sourceContext = "cost-results",
  onSuccess,
}) {
  const [email, setEmail] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [jobRole, setJobRole] = useState("");
  const [monthlySpendBand, setMonthlySpendBand] = useState(
    ALLOWED_SPEND_BANDS.includes(defaultSpendBand) ? defaultSpendBand : ""
  );

  const [status, setStatus] = useState("idle"); // "idle" | "submitting" | "success" | "error"
  const [errorMessage, setErrorMessage] = useState("");
  const [submittedId, setSubmittedId] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    if (status === "submitting") return;

    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail) {
      setStatus("error");
      setErrorMessage("Please enter your work email address.");
      return;
    }

    if (!EMAIL_REGEX.test(normalizedEmail)) {
      setStatus("error");
      setErrorMessage("Please enter a valid email address.");
      return;
    }

    setStatus("submitting");
    setErrorMessage("");

    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: normalizedEmail,
          companyName: companyName.trim(),
          jobRole: jobRole.trim(),
          monthlySpendBand,
          sourceContext,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok || !data.ok) {
        setStatus("error");
        setErrorMessage(
          data.error || "Could not submit your request. Please try again."
        );
        return;
      }

      setStatus("success");
      setSubmittedId(data.id || "");
      if (typeof onSuccess === "function") {
        onSuccess(data);
      }
    } catch {
      setStatus("error");
      setErrorMessage("Network error while submitting. Please try again.");
    }
  }

  function handleReset() {
    setStatus("idle");
    setErrorMessage("");
    setSubmittedId("");
    setEmail("");
    setCompanyName("");
    setJobRole("");
  }

  if (status === "success") {
    return (
      <section className="lead-capture-card" aria-live="polite">
        <div className="lead-capture-success">
          <h3 className="lead-capture-title">Request received</h3>
          <p className="lead-capture-copy">
            We saved your details for <strong>{email}</strong>. Our team can
            follow up with tailored LLM routing notes.
          </p>
          {submittedId ? (
            <p className="lead-capture-meta">Reference ID: {submittedId}</p>
          ) : null}
          <button
            type="button"
            className="lead-capture-secondary-btn"
            onClick={handleReset}
          >
            Submit another email
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="lead-capture-card" aria-labelledby="lead-capture-heading">
      <div className="lead-capture-header">
        <h3 id="lead-capture-heading" className="lead-capture-title">
          Get a tailored optimization walkthrough
        </h3>
        <p className="lead-capture-copy">
          Share your work email and approximate spend band so we can send
          workload-specific savings notes.
        </p>
      </div>

      <form className="lead-capture-form" onSubmit={handleSubmit} noValidate>
        <div className="lead-capture-grid">
          <div className="lead-field">
            <label htmlFor="lead-email" className="lead-label">
              Work email <span aria-hidden="true">*</span>
            </label>
            <input
              id="lead-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              placeholder="you@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={status === "submitting"}
              className="lead-input"
            />
          </div>

          <div className="lead-field">
            <label htmlFor="lead-company" className="lead-label">
              Company
            </label>
            <input
              id="lead-company"
              name="companyName"
              type="text"
              autoComplete="organization"
              placeholder="Acme AI"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              disabled={status === "submitting"}
              className="lead-input"
            />
          </div>

          <div className="lead-field">
            <label htmlFor="lead-role" className="lead-label">
              Role
            </label>
            <input
              id="lead-role"
              name="jobRole"
              type="text"
              autoComplete="organization-title"
              placeholder="Engineering Manager / CTO"
              value={jobRole}
              onChange={(e) => setJobRole(e.target.value)}
              disabled={status === "submitting"}
              className="lead-input"
            />
          </div>

          <div className="lead-field">
            <label htmlFor="lead-spend-band" className="lead-label">
              Monthly LLM spend
            </label>
            <select
              id="lead-spend-band"
              name="monthlySpendBand"
              value={monthlySpendBand}
              onChange={(e) => setMonthlySpendBand(e.target.value)}
              disabled={status === "submitting"}
              className="lead-input"
            >
              <option value="">Select a range (optional)</option>
              {ALLOWED_SPEND_BANDS.map((band) => (
                <option key={band} value={band}>
                  {band}
                </option>
              ))}
            </select>
          </div>
        </div>

        {status === "error" && errorMessage ? (
          <p className="lead-capture-error" role="alert">
            {errorMessage}
          </p>
        ) : null}

        <div className="lead-capture-actions">
          <button
            type="submit"
            disabled={status === "submitting"}
            className="lead-capture-submit-btn"
          >
            {status === "submitting" ? "Saving..." : "Request walkthrough"}
          </button>
        </div>
      </form>
    </section>
  );
}