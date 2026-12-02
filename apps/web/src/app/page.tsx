import Link from "next/link";

export default function Home() {
  return (
    <main className="page-shell">
      <header className="site-header">
        <Link className="wordmark" href="/" aria-label="JK Handlooms home">
          JK <span>Handlooms</span>
        </Link>
        <span className="header-note">Crafted with care</span>
      </header>

      <section className="hero" aria-labelledby="welcome-heading">
        <p className="eyebrow">A new home for timeless craft</p>
        <h1 id="welcome-heading">
          Woven traditions,
          <br />
          <span>made for today.</span>
        </h1>
        <p className="intro">
          The JK Handlooms storefront is taking shape. This full-stack
          foundation is ready for its next chapter.
        </p>
        <div className="stack-note">
          <span className="status-dot" aria-hidden="true" />
          <span>Next.js frontend</span>
          <span className="separator" aria-hidden="true">
            /
          </span>
          <span>Express API</span>
          <span className="separator" aria-hidden="true">
            /
          </span>
          <span>MongoDB</span>
        </div>
      </section>

      <footer className="site-footer">
        <span>JK Handlooms</span>
        <span>Rooted in craft. Ready to grow.</span>
      </footer>
    </main>
  );
}
