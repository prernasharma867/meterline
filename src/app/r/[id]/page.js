import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getSupabaseServerClient } from "@/utils/supabaseServer";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function formatUsd(value) {
  const num = Number(value) || 0;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(num);
}

async function ReportContent({ params }) {
  const { id } = await params;

  if (!id || !UUID_REGEX.test(id)) {
    notFound();
  }

  const supabase = getSupabaseServerClient();
  if (!supabase) {
    notFound();
  }

  const { data: report, error } = await supabase
    .from("reports")
    .select(
      "id, workloads, total_baseline_cost, total_optimized_cost, monthly_savings, annual_savings, created_at"
    )
    .eq("id", id)
    .single();

  if (error || !report) {
    notFound();
  }

  const workloads = Array.isArray(report.workloads) ? report.workloads : [];

  return (
    <section className="lead-capture-card">
      <div className="lead-capture-header">
        <p className="lead-capture-meta">Shared Cost Report - Read-only</p>
        <h1 className="lead-capture-title">Meterline LLM Cost Report</h1>
        <p className="lead-capture-copy">
          Generated{" "}
          {report.created_at
            ? new Date(report.created_at).toLocaleDateString("en-US", {
                year: "numeric",
                month: "short",
                day: "numeric",
              })
            : "recently"}
          . No contact or account details are included.
        </p>
      </div>

      <div className="lead-capture-grid">
        <div className="lead-field">
          <span className="lead-label">Baseline Monthly Spend</span>
          <strong className="lead-capture-title">
            {formatUsd(report.total_baseline_cost)}
          </strong>
        </div>
        <div className="lead-field">
          <span className="lead-label">Optimized Monthly Spend</span>
          <strong className="lead-capture-title">
            {formatUsd(report.total_optimized_cost)}
          </strong>
        </div>
        <div className="lead-field">
          <span className="lead-label">Estimated Monthly Savings</span>
          <strong className="lead-capture-title">
            {formatUsd(report.monthly_savings)}
          </strong>
        </div>
        <div className="lead-field">
          <span className="lead-label">Estimated Annual Savings</span>
          <strong className="lead-capture-title">
            {formatUsd(report.annual_savings)}
          </strong>
        </div>
      </div>

      {workloads.length > 0 ? (
        <div style={{ marginTop: "1.5rem" }}>
          <h2 className="lead-label" style={{ marginBottom: "0.5rem" }}>
            Workloads Included
          </h2>
          <ul style={{ margin: 0, paddingLeft: "1.2rem" }}>
            {workloads.map((w, idx) => (
              <li key={`${w.name}-${idx}`} style={{ marginBottom: "0.35rem" }}>
                <strong>{w.name}</strong> ({w.provider}
                {w.model ? ` / ${w.model}` : ""}) -{" "}
                {formatUsd(w.monthlyCost)}/mo
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="lead-capture-actions">
        <Link href="/" className="lead-capture-secondary-btn">
          Open Meterline Optimizer
        </Link>
      </div>
    </section>
  );
}

function ReportFallback() {
  return (
    <section className="lead-capture-card">
      <div className="lead-capture-header">
        <p className="lead-capture-meta">Shared Cost Report - Read-only</p>
        <h1 className="lead-capture-title">Loading report...</h1>
        <p className="lead-capture-copy">
          Fetching saved cost breakdown from Meterline.
        </p>
      </div>
    </section>
  );
}

export default function SharedReportPage({ params }) {
  return (
    <main className="main-content">
      <Suspense fallback={<ReportFallback />}>
        <ReportContent params={params} />
      </Suspense>
    </main>
  );
}