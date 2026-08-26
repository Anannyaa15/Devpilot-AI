import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "../../components/AppShell";
import { bugs } from "../../lib/devpilot-data";

export const Route = createFileRoute("/_authenticated/bugs")({
  head: () => ({
    meta: [
      { title: "Bug Analysis — DevPilot AI" },
      {
        name: "description",
        content: "Detect null references, injection, XSS, memory leaks, race conditions and dead code.",
      },
      { property: "og:title", content: "Bug Analysis — DevPilot AI" },
      { property: "og:description", content: "Severity-ranked findings across the whole repository." },
    ],
  }),
  component: BugsPage,
});

const tone: Record<string, string> = {
  critical: "dp-tag-red",
  high: "dp-tag-red",
  medium: "dp-tag-amber",
  low: "dp-tag-blue",
};

function BugsPage() {
  return (
    <AppShell
      title="Bug Analysis"
      subtitle="Static and semantic analysis over 1,284 indexed files."
      actions={<button className="dp-btn dp-btn-primary dp-btn-sm">Re-run scan</button>}
    >
      <div className="dp-grid" style={{ marginBottom: 16 }}>
        {[
          ["Critical", "2"],
          ["High", "2"],
          ["Medium", "1"],
          ["Code smells", "34"],
        ].map(([label, value]) => (
          <div key={label} className="dp-glass dp-glass-hover dp-stat">
            <div className="dp-stat-label">{label}</div>
            <div className="dp-stat-value">{value}</div>
          </div>
        ))}
      </div>

      <div className="dp-cols-2-1">
        <section className="dp-glass dp-panel">
          <div className="dp-panel-head">
            <h3>Findings</h3>
            <span className="dp-chip">Atlas Payments</span>
          </div>
          <div className="dp-list">
            {bugs.map((b) => (
              <div key={b.id} className="dp-row">
                <div>
                  <div className="dp-row-title" style={{ whiteSpace: "normal" }}>
                    {b.title}
                  </div>
                  <div className="dp-row-sub dp-mono">{b.file}</div>
                </div>
                <span className={`dp-tag ${tone[b.severity]}`}>{b.severity}</span>
              </div>
            ))}
          </div>
        </section>

        <div className="dp-list">
          <section className="dp-glass dp-panel">
            <div className="dp-panel-head">
              <h3>Duplicate code</h3>
            </div>
            <p className="dp-muted" style={{ fontSize: 13.6, lineHeight: 1.6 }}>
              4 clones of the checkout validation block (≈62 lines each) across handlers.
            </p>
          </section>
          <section className="dp-glass dp-panel">
            <div className="dp-panel-head">
              <h3>Largest files</h3>
            </div>
            <div className="dp-list">
              {[
                ["src/services/invoice.ts", "341 LOC"],
                ["src/api/auth.ts", "214 LOC"],
                ["src/db/reports.ts", "188 LOC"],
              ].map(([f, l]) => (
                <div key={f} className="dp-row">
                  <div className="dp-row-title dp-mono">{f}</div>
                  <span className="dp-faint">{l}</span>
                </div>
              ))}
            </div>
          </section>
          <section className="dp-glass dp-panel">
            <div className="dp-panel-head">
              <h3>Unused dependencies</h3>
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {["moment", "lodash.merge", "request", "uuid"].map((d) => (
                <span key={d} className="dp-chip">
                  {d}
                </span>
              ))}
            </div>
          </section>
        </div>
      </div>
    </AppShell>
  );
}
