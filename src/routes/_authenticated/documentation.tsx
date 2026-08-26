import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "../../components/AppShell";
import { docs } from "../../lib/devpilot-data";

export const Route = createFileRoute("/_authenticated/documentation")({
  head: () => ({
    meta: [
      { title: "Documentation — DevPilot AI" },
      {
        name: "description",
        content: "Auto-generated README, installation, architecture, API reference, schema and deploy docs.",
      },
      { property: "og:title", content: "Documentation — DevPilot AI" },
      { property: "og:description", content: "Documentation that regenerates as the code changes." },
    ],
  }),
  component: DocumentationPage,
});

function DocumentationPage() {
  return (
    <AppShell
      title="Documentation"
      subtitle="Regenerated from the index, so it never drifts from the code."
      actions={<button className="dp-btn dp-btn-primary dp-btn-sm">Regenerate all</button>}
    >
      <div className="dp-grid" style={{ marginBottom: 16 }}>
        {docs.map((d) => (
          <article key={d.id} className="dp-glass dp-glass-hover dp-card">
            <div className="dp-card-icon">◫</div>
            <h3>{d.title}</h3>
            <p>{d.note}</p>
            <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
              <button className="dp-btn dp-btn-sm">Open</button>
              <button className="dp-btn dp-btn-sm dp-btn-ghost">Export</button>
            </div>
          </article>
        ))}
      </div>

      <section className="dp-glass dp-panel">
        <div className="dp-panel-head">
          <h3>Preview — README</h3>
          <span className="dp-chip dp-chip-accent">Markdown</span>
        </div>
        <pre className="dp-code">{`# Atlas Payments

Multi-currency payment orchestration service.

## Quick start
    pnpm install
    pnpm db:migrate
    pnpm dev

## Architecture
Express REST API over PostgreSQL, a React client and a worker tier
for indexing. 38 endpoints, 214 components, 11 tables.`}</pre>
      </section>
    </AppShell>
  );
}
