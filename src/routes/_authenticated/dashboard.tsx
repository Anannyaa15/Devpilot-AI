import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { AppShell } from "../../components/AppShell";
import { scores, suggestions } from "../../lib/devpilot-data";
import { listProjects } from "../../lib/api/projects.functions";
import { createRepository, listRepositories } from "../../lib/api/repositories.functions";
import { listChats } from "../../lib/api/chats.functions";
import { listActivity } from "../../lib/api/activity.functions";
import { relativeTime } from "../../lib/api/shared";


export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — DevPilot AI" },
      {
        name: "description",
        content: "Projects, AI conversations, repository imports, usage analytics and suggestions at a glance.",
      },
      { property: "og:title", content: "Dashboard — DevPilot AI" },
      { property: "og:description", content: "Your AI engineering workspace overview." },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const fetchProjects = useServerFn(listProjects);
  const fetchRepos = useServerFn(listRepositories);
  const fetchChats = useServerFn(listChats);
  const fetchActivity = useServerFn(listActivity);

  const { data: projects = [] } = useQuery({ queryKey: ["projects"], queryFn: () => fetchProjects() });
  const { data: repos = [] } = useQuery({ queryKey: ["repositories"], queryFn: () => fetchRepos() });
  const { data: chats = [] } = useQuery({ queryKey: ["chats"], queryFn: () => fetchChats() });
  const { data: activity = [] } = useQuery({ queryKey: ["activity"], queryFn: () => fetchActivity() });

  const qc = useQueryClient();
  const importRepo = useServerFn(createRepository);
  const [repoUrl, setRepoUrl] = useState("");
  const [importError, setImportError] = useState<string | null>(null);

  const importMut = useMutation({
    mutationFn: (url: string) => importRepo({ data: { url } }),
    onSuccess: () => {
      setRepoUrl("");
      setImportError(null);
      void qc.invalidateQueries({ queryKey: ["repositories"] });
      void qc.invalidateQueries({ queryKey: ["activity"] });
    },
    onError: (e: Error) => setImportError(e.message),
  });



  const indexedFiles = repos.reduce((sum, r) => sum + (r.file_count ?? 0), 0);

  return (
    <AppShell
      title="Dashboard"
      subtitle="Everything DevPilot has learned about your codebases."
      actions={
        <>
          <Link to="/repositories" className="dp-btn dp-btn-sm">
            Import repository
          </Link>
          <Link to="/chat" className="dp-btn dp-btn-primary dp-btn-sm">
            New AI chat
          </Link>
        </>
      }
    >
      <div className="dp-grid" style={{ marginBottom: 16 }}>
        {[
          ["Indexed files", indexedFiles.toLocaleString(), `${repos.length} repositories`],
          ["Projects", String(projects.length), `${projects.filter((p) => p.favorite).length} favourites`],
          ["AI conversations", String(chats.length), "stored in your workspace"],
          ["Activity events", String(activity.length), "last 25 shown"],

        ].map(([label, value, delta]) => (
          <div key={label} className="dp-glass dp-glass-hover dp-stat">
            <div className="dp-stat-label">{label}</div>
            <div className="dp-stat-value">{value}</div>
            <div className="dp-stat-delta">{delta}</div>
          </div>
        ))}
      </div>

      <div className="dp-cols-2-1" style={{ marginBottom: 16 }}>
        <section className="dp-glass dp-panel">
          <div className="dp-panel-head">
            <h3>Projects</h3>
            <Link to="/projects" className="dp-faint">
              View all →
            </Link>
          </div>
          <div className="dp-list">
            {projects.slice(0, 3).map((p) => (
              <div key={p.id} className="dp-row">
                <div>
                  <div className="dp-row-title">
                    {p.favorite ? "★ " : ""}
                    {p.name}
                  </div>
                  <div className="dp-row-sub">
                    {p.slug} · {p.language || "—"} · updated {relativeTime(p.updated_at)}
                  </div>
                </div>
                <span className={`dp-tag ${p.health_score > 80 ? "dp-tag-green" : "dp-tag-amber"}`}>
                  {p.health_score} health
                </span>

              </div>
            ))}
          </div>
        </section>

        <section className="dp-glass dp-panel">
          <div className="dp-panel-head">
            <h3>Project insights</h3>
            <span className="dp-chip">Atlas Payments</span>
          </div>
          <div className="dp-list">
            {scores.map((s) => (
              <div key={s.label}>
                <div
                  style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 6 }}
                >
                  <span className="dp-muted">{s.label}</span>
                  <span>{s.value}</span>
                </div>
                <div className="dp-meter">
                  <span style={{ width: `${s.value}%` }} />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      <div className="dp-cols">
        <section className="dp-glass dp-panel">
          <div className="dp-panel-head">
            <h3>Recent AI conversations</h3>
            <Link to="/chat" className="dp-faint">
              Open chat →
            </Link>
          </div>
          <div className="dp-list">
            {chats.length === 0 ? (
              <p className="dp-faint">No conversations yet.</p>
            ) : (
              chats.slice(0, 4).map((c) => (
                <div key={c.id} className="dp-row">
                  <div>
                    <div className="dp-row-title">{c.title}</div>
                    <div className="dp-row-sub">{c.projects?.name ?? "No project"}</div>
                  </div>
                  <span className="dp-faint">{relativeTime(c.updated_at)}</span>
                </div>
              ))
            )}

          </div>
        </section>

        <section className="dp-glass dp-panel">
          <div className="dp-panel-head">
            <h3>Recent repository imports</h3>
          </div>
          <form
            style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) auto", gap: 8, marginBottom: 12 }}
            onSubmit={(e) => {
              e.preventDefault();
              if (!repoUrl.trim()) return;
              importMut.mutate(repoUrl.trim());
            }}
          >
            <input
              className="dp-input"
              placeholder="https://github.com/org/repo"
              value={repoUrl}
              onChange={(e) => setRepoUrl(e.target.value)}
            />
            <button className="dp-btn dp-btn-primary dp-btn-sm" disabled={importMut.isPending}>
              {importMut.isPending ? "Importing…" : "Import"}
            </button>
            {importError ? (
              <p className="dp-faint" style={{ gridColumn: "1 / -1" }}>
                {importError}
              </p>
            ) : null}
          </form>
          <div className="dp-list">

            {repos.length === 0 ? (
              <p className="dp-faint">No repositories imported yet.</p>
            ) : (
              repos.slice(0, 4).map((i) => (
                <div key={i.id} className="dp-row">
                  <div>
                    <div className="dp-row-title dp-mono">
                      {i.owner}/{i.name}
                    </div>
                    <div className="dp-row-sub">
                      {i.default_branch} · {i.file_count} files
                    </div>
                  </div>
                  <span className={`dp-tag ${i.index_status === "indexed" ? "dp-tag-green" : "dp-tag-blue"}`}>
                    {i.index_status}
                  </span>
                </div>
              ))
            )}

          </div>
        </section>

        <section className="dp-glass dp-panel">
          <div className="dp-panel-head">
            <h3>AI suggestions</h3>
          </div>
          <div className="dp-list">
            {suggestions.map((s) => (
              <div key={s.id} className="dp-row">
                <div>
                  <div className="dp-row-title" style={{ whiteSpace: "normal" }}>
                    {s.text}
                  </div>
                  <div className="dp-row-sub">{s.impact}</div>
                </div>
                <button className="dp-btn dp-btn-sm">Apply</button>
              </div>
            ))}
          </div>
        </section>

        <section className="dp-glass dp-panel">
          <div className="dp-panel-head">
            <h3>Recent activity</h3>
          </div>
          <div className="dp-list">
            {activity.length === 0 ? (
              <p className="dp-faint">No activity recorded yet.</p>
            ) : (
              activity.map((a) => (
                <div key={a.id} className="dp-row">
                  <div className="dp-row-title" style={{ whiteSpace: "normal" }}>
                    {a.action}
                  </div>
                  <span className="dp-faint">{relativeTime(a.created_at)}</span>
                </div>
              ))
            )}

          </div>
        </section>
      </div>
    </AppShell>
  );
}
