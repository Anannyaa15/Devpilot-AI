import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { AppShell } from "../../components/AppShell";
import { testSuites } from "../../lib/devpilot-data";

export const Route = createFileRoute("/_authenticated/tests")({
  head: () => ({
    meta: [
      { title: "Tests — DevPilot AI" },
      {
        name: "description",
        content: "Generate unit, integration and API tests with edge cases and a coverage report.",
      },
      { property: "og:title", content: "Tests — DevPilot AI" },
      { property: "og:description", content: "AI-generated test suites for your repository." },
    ],
  }),
  component: TestsPage,
});

function TestsPage() {
  const [target, setTarget] = useState("");
  const [busy, setBusy] = useState(false);

  return (
    <AppShell title="Tests" subtitle="Point at a file or service and get a suite with edge cases.">
      <form
        className="dp-glass dp-panel"
        style={{ marginBottom: 16, display: "grid", gridTemplateColumns: "minmax(0,1fr) auto", gap: 10 }}
        onSubmit={(e) => {
          e.preventDefault();
          setBusy(true);
          setTimeout(() => setBusy(false), 1600);
        }}
      >
        <input
          className="dp-input"
          placeholder="src/services/invoice.ts"
          value={target}
          onChange={(e) => setTarget(e.target.value)}
        />
        <button className="dp-btn dp-btn-primary" disabled={busy}>
          {busy ? "Generating…" : "Generate tests"}
        </button>
      </form>

      <div className="dp-cols-2-1">
        <section className="dp-glass dp-panel">
          <div className="dp-panel-head">
            <h3>Generated suites</h3>
          </div>
          <div className="dp-list">
            {busy
              ? [1, 2, 3].map((i) => <div key={i} className="dp-skel dp-skel-lg" />)
              : testSuites.map((t) => (
                  <div key={t.id} className="dp-row">
                    <div>
                      <div className="dp-row-title">{t.name}</div>
                      <div className="dp-row-sub">{t.cases} cases</div>
                    </div>
                    <span className={`dp-tag ${t.coverage > 80 ? "dp-tag-green" : "dp-tag-amber"}`}>
                      {t.coverage}% covered
                    </span>
                  </div>
                ))}
          </div>
        </section>

        <section className="dp-glass dp-panel">
          <div className="dp-panel-head">
            <h3>Coverage report</h3>
          </div>
          <div className="dp-list">
            {[
              ["Statements", 87],
              ["Branches", 72],
              ["Functions", 84],
              ["Lines", 88],
            ].map(([label, value]) => (
              <div key={label as string}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 6 }}>
                  <span className="dp-muted">{label}</span>
                  <span>{value}%</span>
                </div>
                <div className="dp-meter">
                  <span style={{ width: `${value}%` }} />
                </div>
              </div>
            ))}
          </div>
          <hr className="dp-divider" />
          <p className="dp-faint">Suites execute in disposable containers and are torn down after each run.</p>
        </section>
      </div>
    </AppShell>
  );
}
