import Link from "next/link";

export default function Navbar() {
  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link href="/" className="brand" aria-label="Meterline Home">
          <span className="brand-mark" aria-hidden="true">
            M
          </span>
          <span>Meterline</span>
        </Link>

        <nav className="nav-links" aria-label="Primary Navigation">
          <a href="#features">Features</a>
          <a href="#how-it-works">How It Works</a>
          <a href="#optimizer">Cost Optimizer</a>
        </nav>

        <a href="#optimizer" className="btn btn-primary">
          Calculate Savings
        </a>
      </div>
    </header>
  );
}