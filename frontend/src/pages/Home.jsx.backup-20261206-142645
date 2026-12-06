import { Link } from "react-router-dom";
import { useTheme } from "../context/ThemeContext.jsx";
import "./home.css";

function SunIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M20.2 15.4A8.5 8.5 0 0 1 8.6 3.8 8.5 8.5 0 1 0 20.2 15.4Z" />
    </svg>
  );
}

const features = [
  {
    icon: "◈",
    title: "Project Management",
    description: "Organize projects, track progress and keep your work structured in one place."
  },
  {
    icon: "✎",
    title: "Smart Notes",
    description: "Create and manage project notes with a simple, focused workspace."
  },
  {
    icon: "▤",
    title: "File Management",
    description: "Keep important project files accessible and organized for your team."
  },
  {
    icon: "✧",
    title: "AI-Powered Tools",
    description: "Use Gemini AI to explain, improve and document your code and projects."
  }
];

export default function Home() {
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="home-page">
      <header className="home-navbar">
        <Link to="/" className="home-brand">
          <span className="home-brand-mark">C</span>
          <span>Collab<span>Sphere</span></span>
        </Link>

        <nav className="home-nav-links" aria-label="Main navigation">
          <a href="#features">Features</a>
          <a href="#about">About</a>
        </nav>

        <div className="home-nav-actions">
          <button
            className="theme-toggle"
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
          >
            {theme === "dark" ? <SunIcon /> : <MoonIcon />}
          </button>
          <Link className="home-login-link" to="/login">Log in</Link>
          <Link className="home-signup-button" to="/register">Get Started</Link>
        </div>
      </header>

      <main>
        <section className="home-hero" id="about">
          <div className="home-hero-content">
            <span className="home-eyebrow">
              <span className="home-eyebrow-dot" />
              YOUR TEAM'S CREATIVE WORKSPACE
            </span>

            <h1>
              Great ideas deserve
              <span> great collaboration.</span>
            </h1>

            <p>
              Bring your projects, notes, files and AI-powered development
              tools together. Plan better, build smarter and collaborate
              effortlessly with CollabSphere.
            </p>

            <div className="home-hero-actions">
              <Link className="home-primary-button" to="/register">
                Explore Your Workspace <span>→</span>
              </Link>
              <Link className="home-secondary-button" to="/login">
                Sign in
              </Link>
            </div>

            <div className="home-trust-line">
              <span>✦</span> One workspace. Everything connected.
            </div>
          </div>

          <div className="home-hero-visual" aria-label="CollabSphere workspace preview">
            <div className="preview-glow" />
            <div className="preview-window">
              <div className="preview-topbar">
                <div className="preview-dots"><i /><i /><i /></div>
                <span>CollabSphere / Workspace</span>
                <span className="preview-status">● Live</span>
              </div>

              <div className="preview-body">
                <aside className="preview-sidebar">
                  <div className="preview-logo">C</div>
                  <div className="preview-side-active">▦</div>
                  <div>◈</div>
                  <div>✎</div>
                  <div>▤</div>
                </aside>

                <div className="preview-content">
                  <div className="preview-welcome">
                    <span>YOUR WORKSPACE</span>
                    <strong>Build something amazing.</strong>
                  </div>

                  <div className="preview-stats">
                    <div><span>Projects</span><strong>08</strong><small>↗ Active work</small></div>
                    <div><span>Team notes</span><strong>24</strong><small>✦ Organized</small></div>
                  </div>

                  <div className="preview-project-heading">
                    <strong>Recent projects</strong>
                    <span>View all →</span>
                  </div>

                  <div className="preview-project">
                    <span className="preview-project-icon purple">◈</span>
                    <div><strong>AI Workspace</strong><small>React · Node.js</small></div>
                    <span className="preview-tag">Active</span>
                  </div>
                  <div className="preview-project">
                    <span className="preview-project-icon blue">✧</span>
                    <div><strong>Developer Portfolio</strong><small>Frontend · Design</small></div>
                    <span className="preview-tag">In progress</span>
                  </div>
                  <div className="preview-ai-card">
                    <span>✦ AI ASSISTANT</span>
                    <strong>Your ideas, powered by AI.</strong>
                    <small>Explain · Improve · Document</small>
                  </div>
                </div>
              </div>
            </div>

            <div className="home-floating-card">
              <span>✦</span>
              <div><strong>Work smarter</strong><small>Everything in sync</small></div>
            </div>
          </div>
        </section>

        <section className="home-features" id="features">
          <div className="home-section-heading">
            <span className="home-eyebrow">WHAT YOU CAN DO</span>
            <h2>Everything your workflow needs.</h2>
            <p>One connected space to turn ideas into completed work.</p>
          </div>

          <div className="home-feature-grid">
            {features.map((feature) => (
              <article className="home-feature-card" key={feature.title}>
                <div className="home-feature-icon">{feature.icon}</div>
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="home-cta">
          <div>
            <span className="home-eyebrow">READY TO GET STARTED?</span>
            <h2>Your next great project starts here.</h2>
            <p>Create your workspace and bring your ideas to life.</p>
          </div>
          <Link className="home-primary-button" to="/register">
            Create Your Workspace <span>→</span>
          </Link>
        </section>
      </main>

      <footer className="home-footer">
        <Link to="/" className="home-brand">
          <span className="home-brand-mark">C</span>
          <span>Collab<span>Sphere</span></span>
        </Link>
        <p>© {new Date().getFullYear()} CollabSphere. Build better, together.</p>
      </footer>
    </div>
  );
}
