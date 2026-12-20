"use client";

import { useState } from "react";

export default function ShareReportButton({
  baselineMonthly = 0,
  optimizedMonthly = 0,
  workloads = [],
}) {
  const [status, setStatus] = useState("idle"); // idle | loading | copied | error
  const [shareUrl, setShareUrl] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  async function handleShare() {
    setStatus("loading");
    setErrorMsg("");

    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          baselineMonthly: Number(baselineMonthly) || 0,
          optimizedMonthly: Number(optimizedMonthly) || 0,
          workloads: Array.isArray(workloads) ? workloads : [],
        }),
      });

      const data = await res.json();
      if (!res.ok || !data?.url) {
        throw new Error(data?.error || "Could not create shareable report.");
      }

      const fullUrl = `${window.location.origin}${data.url}`;
      setShareUrl(fullUrl);

      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(fullUrl);
      }
      setStatus("copied");
    } catch (err) {
      setErrorMsg(err?.message || "Something went wrong.");
      setStatus("error");
    }
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
      <button
        type="button"
        onClick={handleShare}
        disabled={status === "loading"}
        className="lead-capture-secondary-btn"
      >
        {status === "loading"
          ? "Creating link..."
          : status === "copied"
            ? "Link copied!"
            : "Share report"}
      </button>

      {shareUrl ? (
        <a
          href={shareUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="lead-capture-meta"
          style={{ textDecoration: "underline", wordBreak: "break-all" }}
        >
          {shareUrl}
        </a>
      ) : null}

      {status === "error" && errorMsg ? (
        <span className="lead-capture-meta" role="alert">
          {errorMsg}
        </span>
      ) : null}
    </div>
  );
}