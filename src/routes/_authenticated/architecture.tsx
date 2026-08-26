import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "../../components/AppShell";

export const Route = createFileRoute("/_authenticated/architecture")({
  head: () => ({
    meta: [
      { title: "Architecture — DevPilot AI" },
      {
        name: "description",
        content: "Visualise frontend, backend, database, APIs, services and dependencies of your codebase.",
      },
      { property: "og:title", content: "Architecture — DevPilot AI" },
      { property: "og:description", content: "An interactive map of how your system fits together." },
    ],
  }),
  component: ArchitecturePage,
});

const layers = [
  {
    name: "Frontend",
    nodes: [
      ["React Client", "214 components"],
      ["Router", "31 routes"],
      ["State", "12 stores"],
    ],
  },
  {
    name: "Backend",
    nodes: [
      ["Express API", "38 endpoints"],
      ["Auth Service", "JWT + RBAC"],
      ["Indexer Worker", "queue driven"],
    ],
  },
  {
    name: "Data",
    nodes: [
      ["PostgreSQL", "11 tables"],
      ["Embeddings", "1.2M vectors"],
      ["Redis", "cache + queue"],
    ],
  },
];

function ArchitecturePage() {
  return (
    <AppShell title="Architecture" subtitle="Derived from imports, calls and runtime configuration.">
      {layers.map((layer) => (
        <section key={layer.name} className="dp-glass dp-panel" style={{ marginBottom: 16 }}>
          <div className="dp-panel-head">
            <h3>{layer.name}</h3>
            <span className="dp-chip">{layer.nodes.length} nodes</span>
          </div>
          <div className="dp-graph">
            {layer.nodes.map(([n, meta]) => (
              <div key={n} className="dp-node">
                {n}
                <small>{meta}</small>
              </div>
            ))}
          </div>
        </section>
      ))}

      <section className="dp-glass dp-panel">
        <div className="dp-panel-head">
          <h3>Dependency flow</h3>
        </div>
        <pre className="dp-code">{`React Client ──► Express API ──► Auth Service ──► PostgreSQL
      │                │                            ▲
      │                └──► Indexer Worker ──► Embeddings
      └──► Realtime channel ◄── Redis pub/sub ───────┘`}</pre>
      </section>
    </AppShell>
  );
}
