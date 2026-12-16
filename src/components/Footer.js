import Link from "next/link";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div>
          <strong>Meterline</strong> — LLM Cost Optimizer for engineering and
          finance teams.
        </div>

        <div className="footer-links">
          <Link href="/">Home</Link>
          <a href="#features">Features</a>
          <a href="#how-it-works">How It Works</a>
          <a href="#optimizer">Start Free</a>
        </div>
      </div>
    </footer>
  );
}