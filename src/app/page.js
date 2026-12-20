import WorkloadManager from "@/components/workload/WorkloadManager";
import LeadCaptureForm from "@/components/LeadCaptureForm";

export default function HomePage() {
  return (
    <main className="main-content">
      <section className="page-hero-compact">
        <p className="eyebrow-tag">Meterline • LLM Cost Optimizer</p>
        <h1 className="page-title">Workload &amp; Model Configuration</h1>
        <p className="page-subtitle">
          Define your LLM workloads, select providers and models, validate
          inputs, and persist workloads locally in your browser.
        </p>
      </section>

      <WorkloadManager />

      <LeadCaptureForm sourceContext="calculator-results" />
    </main>
  );
}