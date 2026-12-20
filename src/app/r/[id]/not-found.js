import Link from "next/link";

export default function ReportNotFound() {
  return (
    <main className="main-content">
      <section className="lead-capture-card">
        <h1 className="lead-capture-title">Report not found</h1>
        <p className="lead-capture-copy">
          This shareable cost report link is invalid or no longer exists.
        </p>
        <div className="lead-capture-actions">
          <Link href="/" className="lead-capture-secondary-btn">
            Back to Meterline
          </Link>
        </div>
      </section>
    </main>
  );
}