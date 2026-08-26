import { createFileRoute, Link } from "@tanstack/react-router";
import { useAuth } from "../hooks/useAuth";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "DevPilot AI — Your Autonomous AI Software Engineer" },
      {
        name: "description",
        content:
          "DevPilot AI understands your codebase, generates code, detects bugs, reviews pull requests and documents architecture — an autonomous AI software engineer for your team.",
      },
      { property: "og:title", content: "DevPilot AI — Your Autonomous AI Software Engineer" },
      {
        property: "og:description",
        content:
          "Import a repository and get instant architecture insight, bug detection, AI code review, tests and docs.",
      },
    ],
  }),
  component: Landing,
});

const features = [
  {
    icon: "◍",
    title: "Codebase intelligence",
    text: "Import a repo and DevPilot indexes every file, infers the framework, maps APIs and builds a dependency graph.",
  },
  {
    icon: "✦",
    title: "Semantic search",
    text: "Search by meaning, not filename. Ask for “authentication” and get every file that participates in it.",
  },
  {
    icon: "⚠",
    title: "Bug detection",
    text: "Null dereferences, injection, XSS, leaks, race conditions and dead code, ranked by real severity.",
  },
  {
    icon: "⌥",
    title: "AI code review",
    text: "Pull request reviews covering readability, performance, security, naming and architectural fit.",
  },
  {
    icon: "⌗",
    title: "Feature generator",
    text: "Describe a feature and get the files, components, endpoints, migrations and docs it needs.",
  },
  {
    icon: "◫",
    title: "Living documentation",
    text: "README, install guide, API reference, schema and deployment docs regenerated as the code changes.",
  },
];

function Landing() {
  const { user } = useAuth();

  return (
    <div className="dp-page">
      <div className="dp-container">
        <nav className="dp-nav">
          <span className="dp-logo">
            <span className="dp-logo-mark">◆</span> DevPilot AI
          </span>
          <div className="dp-nav-links">
            <a href="#capabilities">Capabilities</a>
            <a href="#workflow">Workflow</a>
            {user ? <Link to="/dashboard">Workspace</Link> : <Link to="/login">Sign in</Link>}
          </div>
          {user ? (
            <Link to="/dashboard" className="dp-btn dp-btn-primary dp-btn-sm">
              Open workspace
            </Link>
          ) : (
            <Link to="/register" className="dp-btn dp-btn-primary dp-btn-sm">
              Start free
            </Link>
          )}
        </nav>


        <section className="dp-hero">
          <span className="dp-chip dp-chip-accent">Now indexing 1.4M files a day</span>
          <h1>
            Your Autonomous <span className="dp-grad-text">AI Software Engineer</span>
          </h1>
          <p>
            DevPilot AI reads your whole repository, explains the architecture, writes the code, finds
            the bugs and reviews the pull request — like a senior engineer who never sleeps.
          </p>
          <div className="dp-hero-actions">
            <Link to="/register" className="dp-btn dp-btn-primary">
              Import your first repo
            </Link>
            <Link to="/dashboard" className="dp-btn dp-btn-ghost">
              Explore the workspace →
            </Link>
          </div>

          <div className="dp-glass dp-hero-shot dp-float">
            <div className="dp-shot-bar">
              <span className="dp-dot" />
              <span className="dp-dot" />
              <span className="dp-dot" />
              <span className="dp-mono dp-faint" style={{ marginLeft: 8 }}>
                acme/atlas-payments — indexed
              </span>
            </div>
            <div className="dp-shot-grid">
              <div className="dp-shot-panel">
                <div className="dp-faint">Repository</div>
                <div className="dp-mono" style={{ marginTop: 10, lineHeight: 2 }}>
                  src/api
                  <br />
                  src/services
                  <br />
                  src/views
                  <br />
                  migrations
                </div>
              </div>
              <div className="dp-shot-panel">
                <div className="dp-msg dp-msg-user">
                  <div className="dp-bubble">Explain how authentication works here.</div>
                </div>
                <div className="dp-msg" style={{ marginTop: 12 }}>
                  <div className="dp-bubble">
                    Sessions start in <span className="dp-mono">src/api/auth.ts</span>: credentials are
                    verified with bcrypt, a 15-minute JWT is signed, and refresh rotation happens in
                    <span className="dp-mono"> session.ts</span>. Three routes bypass the guard — one of
                    them looks unintentional.
                  </div>
                </div>
                <div className="dp-prompts" style={{ marginTop: 14 }}>
                  <span className="dp-prompt">Find security issues</span>
                  <span className="dp-prompt">Generate tests</span>
                  <span className="dp-prompt">Explain architecture</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="dp-section" id="capabilities">
          <div className="dp-section-head">
            <h2>Not a chatbot. An engineer.</h2>
            <p>
              Every capability works against the indexed repository, so answers cite real files, real
              dependencies and real risk.
            </p>
          </div>
          <div className="dp-grid">
            {features.map((f) => (
              <article key={f.title} className="dp-glass dp-glass-hover dp-card">
                <div className="dp-card-icon">{f.icon}</div>
                <h3>{f.title}</h3>
                <p>{f.text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="dp-section" id="workflow">
          <div className="dp-section-head">
            <h2>From import to insight in minutes</h2>
            <p>Connect a repository, let the index build, then work with your codebase in plain language.</p>
          </div>
          <div className="dp-grid">
            {[
              ["01", "Import", "Connect GitHub and pick a repository and branch."],
              ["02", "Analyse", "Files, frameworks, APIs and dependencies are mapped automatically."],
              ["03", "Ship", "Chat, generate, review, test and document — all in one workspace."],
            ].map(([n, t, d]) => (
              <article key={n} className="dp-glass dp-glass-hover dp-card">
                <div className="dp-mono dp-grad-text" style={{ fontSize: 22 }}>
                  {n}
                </div>
                <h3 style={{ marginTop: 10 }}>{t}</h3>
                <p>{d}</p>
              </article>
            ))}
          </div>
        </section>

        <footer className="dp-footer">
          <span className="dp-logo">
            <span className="dp-logo-mark">◆</span> DevPilot AI
          </span>
          <span>© 2026 DevPilot AI — Your Autonomous AI Software Engineer</span>
        </footer>
      </div>
    </div>
  );
}
