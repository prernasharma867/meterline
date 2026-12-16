const FEATURES = [
  {
    code: "01",
    title: "Multi-Provider Workload Input",
    desc: "Model traffic across OpenAI, Anthropic, Google Gemini, Mistral, DeepSeek, and hosted open-weight models—with flagship, mid-tier, and smallest tiers.",
  },
  {
    code: "02",
    title: "Plain-English AI Intake",
    desc: "Describe your AI workload in natural language, validate structured output with Gemini, review every field, or fall back to manual input anytime.",
  },
  {
    code: "03",
    title: "Deterministic Cost Engine",
    desc: "Calculate exact monthly spend and savings across model routing, prompt caching, batch processing, and 20% Meterline committed capacity without double-counting.",
  },
  {
    code: "04",
    title: "Savings & Model Dashboard",
    desc: "Compare current spend, optimised spend, annual savings, per-workload breakdowns, and top three model options with clear, honest trade-offs.",
  },
  {
    code: "05",
    title: "Lead Capture & Email Summary",
    desc: "Save reports with optional company and spend context in Supabase, receive transactional emails via Resend, and stay protected by rate and daily cost limits.",
  },
  {
    code: "06",
    title: "Shareable Report Links",
    desc: "Generate unique public report URLs showing models, usage, and savings—while keeping private email and company details hidden and rendering dynamic share metadata.",
  },
];

const STEPS = [
  {
    step: "Step 1",
    title: "Enter Your AI Workload",
    desc: "Paste a plain-English workload description or fill in requests, input/output tokens, task type, quality bar, prefix caching share, and batch eligibility.",
  },
  {
    step: "Step 2",
    title: "Run Deterministic Cost Analysis",
    desc: "Our JavaScript cost engine evaluates cheaper models, caching, batching, routing, and committed capacity—avoiding overlapping savings.",
  },
  {
    step: "Step 3",
    title: "Review & Share Your Report",
    desc: "Inspect your savings breakdown and top model options, save your summary, and share a privacy-safe report link with your team.",
  },
];

export default function HomePage() {
  return (
    <>
      {/* Hero Section */}
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <span className="eyebrow">Meterline • LLM Cost Optimizer</span>
            <h1 className="hero-title">
              Cut AI API spend without sacrificing model quality.
            </h1>
            <p className="hero-subtitle">
              Meterline helps teams model real token usage, compare flagship,
              mid-tier, and small models across six providers, and uncover real
              savings from caching, batching, routing, and committed capacity.
            </p>
            <div className="hero-actions">
              <a href="#optimizer" className="btn btn-primary">
                Start Cost Analysis
              </a>
              <a href="#how-it-works" className="btn btn-secondary">
                See How It Works
              </a>
            </div>
            <p className="hero-trust">
              Free to use • Deterministic JavaScript math • Plain-English or
              manual input
            </p>
          </div>

          <aside className="preview-card" aria-label="Sample Savings Preview">
            <div className="preview-header">
              <span>Sample Workload Estimate</span>
              <span className="badge-savings">Save up to 42%</span>
            </div>

            <div className="preview-metric-row">
              <div className="metric-box">
                <div className="metric-label">Current Monthly</div>
                <div className="metric-value">$4,800</div>
              </div>
              <div className="metric-box">
                <div className="metric-label">Optimised Monthly</div>
                <div className="metric-value green">$2,784</div>
              </div>
            </div>

            <ul className="preview-list">
              <li>
                <span>Model Routing &amp; Tiering</span>
                <strong>Right-sized models</strong>
              </li>
              <li>
                <span>Prompt Caching &amp; Batch</span>
                <strong>Repeated &amp; async traffic</strong>
              </li>
              <li>
                <span>Meterline Committed Plan</span>
                <strong>20% dedicated discount</strong>
              </li>
            </ul>
          </aside>
        </div>
      </section>

      {/* Feature Overview */}
      <section id="features" className="section section-alt">
        <div className="container">
          <div className="section-header">
            <div className="section-kicker">Core Capabilities</div>
            <h2 className="section-title">
              Everything needed to audit and optimize LLM costs
            </h2>
            <p className="section-desc">
              Built around transparent calculations, structured AI workload
              extraction, honest trade-offs, and shareable cost reports.
            </p>
          </div>

          <div className="grid-3">
            {FEATURES.map((item) => (
              <article key={item.code} className="card">
                <div className="card-icon">{item.code}</div>
                <h3>{item.title}</h3>
                <p>{item.desc}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="section">
        <div className="container">
          <div className="section-header">
            <div className="section-kicker">Workflow</div>
            <h2 className="section-title">How Meterline works</h2>
            <p className="section-desc">
              Go from a rough workload description to actionable savings numbers
              in three clear steps.
            </p>
          </div>

          <div className="steps-grid">
            {STEPS.map((item) => (
              <div key={item.step} className="step-card">
                <span className="step-number">{item.step}</span>
                <h3>{item.title}</h3>
                <p>{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Optimizer Anchor / CTA Banner */}
      <section id="optimizer" className="section section-alt">
        <div className="container">
          <div className="cta-banner">
            <div>
              <h2>Ready to model your AI workloads?</h2>
              <p>
                Next up in our build: interactive workload input, plain-English
                AI extraction, deterministic cost calculations, and your live
                savings dashboard.
              </p>
            </div>
            <a href="#features" className="btn btn-primary">
              Explore Features
            </a>
          </div>
        </div>
      </section>
    </>
  );
}