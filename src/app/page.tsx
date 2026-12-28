import Link from "next/link";

export default function HomePage() {
  return (
    <main className="page-shell">
      <section className="hero-panel">
        <span className="eyebrow">FRONTEND SYSTEM DESIGN LAB</span>
        <h1 className="hero-title">Organize work. Learn architecture.</h1>
        <p className="hero-description">
          TaskSpace is a hands-on project management app built to explore
          frontend architecture, state management, data modeling, and reliable user experiences.
        </p>
        <div className="hero-actions">
          <Link href="/projects" className="button-primary">Explore projects <span aria-hidden="true">→</span></Link>
          <a href="#how-it-works" className="button-secondary">How it works</a>
        </div>
      </section>
      <section id="how-it-works" className="section-stack">
        <div className="section-heading">
          <div><span className="eyebrow">THE WORKFLOW</span><h2>Everything in one place</h2></div>
          <p>Simple tools with a clear architecture behind them.</p>
        </div>
        <div className="feature-grid">
          <article className="feature-card"><span className="feature-number">01</span><h3>Organize projects</h3><p>Create projects and keep related work together.</p></article>
          <article className="feature-card"><span className="feature-number">02</span><h3>Manage tasks</h3><p>Add tasks, update their status, and follow progress.</p></article>
          <article className="feature-card"><span className="feature-number">03</span><h3>Stay focused</h3><p>Search, filter, and customize the task view.</p></article>
        </div>
      </section>
    </main>
  );
}
