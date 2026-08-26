import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { AppShell } from "../../components/AppShell";
import {
  createRepository,
  deleteRepository,
  listRepositories,
  updateRepository,
} from "../../lib/api/repositories.functions";

export const Route = createFileRoute("/_authenticated/repositories")({
  head: () => ({
    meta: [
      { title: "Repositories — DevPilot AI" },
      {
        name: "description",
        content: "Import GitHub repositories and inspect structure, branches, commits and contributors.",
      },
      { property: "og:title", content: "Repositories — DevPilot AI" },
      { property: "og:description", content: "Connect a repository and let DevPilot index it." },
    ],
  }),
  component: RepositoriesPage,
});

const statusTag: Record<string, string> = {
  indexed: "dp-tag-green",
  indexing: "dp-tag-blue",
  pending: "dp-tag-amber",
  failed: "dp-tag-amber",
};

function RepositoriesPage() {
  const qc = useQueryClient();
  const fetchRepos = useServerFn(listRepositories);
  const create = useServerFn(createRepository);
  const update = useServerFn(updateRepository);
  const remove = useServerFn(deleteRepository);

  const [url, setUrl] = useState("");
  const [error, setError] = useState<string | null>(null);

  const { data: repos = [], isLoading } = useQuery({
    queryKey: ["repositories"],
    queryFn: () => fetchRepos(),
  });

  const invalidate = () => {
    void qc.invalidateQueries({ queryKey: ["repositories"] });
    void qc.invalidateQueries({ queryKey: ["activity"] });
  };

  const createMut = useMutation({
    mutationFn: (value: string) => create({ data: { url: value } }),
    onSuccess: () => {
      setUrl("");
      setError(null);
      invalidate();
    },
    onError: (e: Error) => setError(e.message),
  });

  const indexMut = useMutation({
    mutationFn: (repo: { id: string; files: number }) =>
      update({
        data: {
          id: repo.id,
          index_status: "indexed",
          file_count: repo.files,
          last_indexed_at: new Date().toISOString(),
        },
      }),
    onSuccess: invalidate,
  });

  const deleteMut = useMutation({
    mutationFn: (id: string) => remove({ data: { id } }),
    onSuccess: invalidate,
  });

  return (
    <AppShell title="Repositories" subtitle="Import from GitHub, then let the analyzer map the codebase.">
      <form
        className="dp-glass dp-panel"
        style={{ marginBottom: 16, display: "grid", gridTemplateColumns: "minmax(0,1fr) auto", gap: 10 }}
        onSubmit={(e) => {
          e.preventDefault();
          if (!url.trim()) return;
          createMut.mutate(url.trim());
        }}
      >
        <input
          className="dp-input"
          placeholder="https://github.com/org/repo"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
        />
        <button className="dp-btn dp-btn-primary" disabled={createMut.isPending}>
          {createMut.isPending ? "Importing…" : "Import repository"}
        </button>
        {error ? (
          <p className="dp-faint" style={{ gridColumn: "1 / -1" }}>
            {error}
          </p>
        ) : null}
      </form>

      {isLoading ? (
        <div className="dp-glass dp-panel" style={{ marginBottom: 16 }}>
          <div className="dp-list">
            <div className="dp-skel dp-skel-lg" />
            <div className="dp-skel" style={{ width: "60%" }} />
          </div>
        </div>
      ) : repos.length === 0 ? (
        <div className="dp-empty" style={{ marginBottom: 16 }}>
          <h3>No repositories yet</h3>
          <p className="dp-faint">Paste a GitHub URL above to import and index your first repository.</p>
        </div>
      ) : (
        <div className="dp-cols" style={{ marginBottom: 16 }}>
          {repos.map((r) => (
            <article key={r.id} className="dp-glass dp-glass-hover dp-card">
              <h3 className="dp-mono">
                {r.owner}/{r.name}
              </h3>
              <div style={{ display: "flex", gap: 8, margin: "12px 0", flexWrap: "wrap" }}>
                <span className="dp-tag">{r.default_branch}</span>
                <span className="dp-tag">{r.file_count} files</span>
                <span className={`dp-tag ${statusTag[r.index_status] ?? "dp-tag-blue"}`}>
                  {r.index_status}
                </span>
              </div>
              <p>Framework, APIs, components and dependency graph detected automatically after import.</p>
              <div style={{ display: "flex", gap: 8, marginTop: 16, flexWrap: "wrap" }}>
                <Link
                  className="dp-btn dp-btn-sm dp-btn-primary"
                  to="/repositories/$id"
                  params={{ id: r.id }}
                >
                  View details
                </Link>
                <button
                  className="dp-btn dp-btn-sm"
                  disabled={indexMut.isPending}
                  onClick={() =>
                    indexMut.mutate({
                      id: r.id,
                      files: r.file_count || 400 + Math.floor(Math.random() * 1600),
                    })
                  }
                >
                  Mark indexed
                </button>

                <button
                  className="dp-btn dp-btn-sm dp-btn-ghost"
                  onClick={() => deleteMut.mutate(r.id)}
                >
                  Remove
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      <div className="dp-cols">
        <section className="dp-glass dp-panel">
          <div className="dp-panel-head">
            <h3>Branches</h3>
          </div>
          <div className="dp-list">
            {[
              ["main", "up to date"],
              ["develop", "12 ahead"],
              ["feat/multi-currency", "3 ahead, 1 behind"],
            ].map(([b, s]) => (
              <div key={b} className="dp-row">
                <div className="dp-row-title dp-mono">{b}</div>
                <span className="dp-faint">{s}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="dp-glass dp-panel">
          <div className="dp-panel-head">
            <h3>Recent commits</h3>
          </div>
          <div className="dp-list">
            {[
              ["a91f2c4", "fix: guard null session in refresh"],
              ["7d3e881", "feat: currency rounding rules"],
              ["c0b41aa", "chore: bump db driver"],
            ].map(([sha, msg]) => (
              <div key={sha} className="dp-row">
                <div>
                  <div className="dp-row-title" style={{ whiteSpace: "normal" }}>
                    {msg}
                  </div>
                  <div className="dp-row-sub dp-mono">{sha}</div>
                </div>
                <span className="dp-faint">today</span>
              </div>
            ))}
          </div>
        </section>

        <section className="dp-glass dp-panel">
          <div className="dp-panel-head">
            <h3>Contributors</h3>
          </div>
          <div className="dp-list">
            {[
              ["Maya Kaur", "312 commits"],
              ["Leo Ortiz", "188 commits"],
              ["Sam Reyes", "97 commits"],
            ].map(([n, c]) => (
              <div key={n} className="dp-row">
                <div className="dp-row-title">{n}</div>
                <span className="dp-faint">{c}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="dp-glass dp-panel">
          <div className="dp-panel-head">
            <h3>Technology summary</h3>
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {["TypeScript", "React", "Node.js", "Express", "PostgreSQL", "Redis", "Docker", "Vitest"].map(
              (t) => (
                <span key={t} className="dp-chip">
                  {t}
                </span>
              ),
            )}
          </div>
          <hr className="dp-divider" />
          <p className="dp-muted" style={{ fontSize: 13.6, lineHeight: 1.65 }}>
            Layered service architecture: an Express REST API over PostgreSQL, a React client, and a
            worker tier for indexing. 38 endpoints, 214 components, 11 tables.
          </p>
        </section>
      </div>
    </AppShell>
  );
}
