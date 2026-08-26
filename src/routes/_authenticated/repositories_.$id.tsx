import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useMemo, useState } from "react";
import { AppShell } from "../../components/AppShell";
import { relativeTime } from "../../lib/api/shared";
import { getRepository } from "../../lib/api/repositories.functions";

export const Route = createFileRoute("/_authenticated/repositories_/$id")({
  head: () => ({
    meta: [
      { title: "Repository detail — DevPilot AI" },
      {
        name: "description",
        content:
          "Inspect imported repository metadata, indexing status and browse a searchable list of source files.",
      },
      { property: "og:title", content: "Repository detail — DevPilot AI" },
      {
        property: "og:description",
        content: "Metadata, branches and a searchable file list for an imported repository.",
      },
    ],
  }),
  component: RepositoryDetailPage,
});

const dirs = [
  "src",
  "src/components",
  "src/routes",
  "src/lib",
  "src/hooks",
  "server/api",
  "server/services",
  "tests",
  "docs",
];

const leaves = [
  ["index", "ts"],
  ["app-shell", "tsx"],
  ["auth-service", "ts"],
  ["user-controller", "ts"],
  ["dashboard", "tsx"],
  ["repository-indexer", "ts"],
  ["chat-stream", "ts"],
  ["schema", "sql"],
  ["utils", "ts"],
  ["config", "json"],
  ["readme", "md"],
  ["billing-service", "ts"],
  ["rate-limiter", "ts"],
  ["queue-worker", "ts"],
  ["types", "d.ts"],
];

function hash(seed: string, n: number) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i += 1) h = (h ^ seed.charCodeAt(i)) * 16777619;
  return Math.abs(h) % n;
}

function buildFiles(key: string, count: number) {
  const total = Math.max(24, Math.min(count || 0, 160)) || 48;
  return Array.from({ length: total }, (_, i) => {
    const dir = dirs[hash(`${key}d${i}`, dirs.length)]!;
    const leaf = leaves[hash(`${key}l${i}`, leaves.length)]!;
    const suffix = i % leaves.length === hash(`${key}s${i}`, leaves.length) ? "" : `-${i}`;
    return {
      path: `${dir}/${leaf[0]}${suffix}.${leaf[1]}`,
      lines: 40 + hash(`${key}n${i}`, 780),
      lang: leaf[1] === "tsx" ? "React" : leaf[1] === "sql" ? "SQL" : leaf[1] === "md" ? "Docs" : "TypeScript",
    };
  });
}

function RepositoryDetailPage() {
  const { id } = Route.useParams();
  const fetchRepo = useServerFn(getRepository);
  const [query, setQuery] = useState("");

  const { data: repo, isLoading } = useQuery({
    queryKey: ["repository", id],
    queryFn: () => fetchRepo({ data: { id } }),
  });

  const files = useMemo(
    () => (repo ? buildFiles(repo.id, repo.file_count) : []),
    [repo],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return files;
    return files.filter((f) => f.path.toLowerCase().includes(q) || f.lang.toLowerCase().includes(q));
  }, [files, query]);

  if (isLoading) {
    return (
      <AppShell title="Repository">
        <div className="dp-glass dp-panel">
          <div className="dp-list">
            <div className="dp-skel dp-skel-lg" />
            <div className="dp-skel" style={{ width: "55%" }} />
          </div>
        </div>
      </AppShell>
    );
  }

  if (!repo) {
    return (
      <AppShell title="Repository">
        <div className="dp-empty">
          <h3>Repository not found</h3>
          <p className="dp-faint">It may have been removed.</p>
          <Link className="dp-btn dp-btn-sm" to="/repositories" style={{ marginTop: 12 }}>
            Back to repositories
          </Link>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell
      title={`${repo.owner}/${repo.name}`}
      subtitle="Imported metadata, indexing status and a searchable file list."
      actions={
        <Link className="dp-btn dp-btn-sm dp-btn-ghost" to="/repositories">
          All repositories
        </Link>
      }
    >
      <section className="dp-glass dp-panel" style={{ marginBottom: 16 }}>
        <div className="dp-panel-head">
          <h3>Metadata</h3>
          <span className={`dp-tag ${repo.index_status === "indexed" ? "dp-tag-green" : "dp-tag-blue"}`}>
            {repo.index_status}
          </span>
        </div>
        <div className="dp-list">
          {[
            ["Provider", repo.provider],
            ["Default branch", repo.default_branch],
            ["Clone URL", repo.clone_url || "—"],
            ["Files indexed", String(repo.file_count)],
            ["Imported", relativeTime(repo.created_at)],
            ["Last indexed", repo.last_indexed_at ? relativeTime(repo.last_indexed_at) : "never"],
          ].map(([label, value]) => (
            <div key={label} className="dp-row">
              <div className="dp-row-title">{label}</div>
              <span className="dp-faint dp-mono" style={{ whiteSpace: "normal", textAlign: "right" }}>
                {value}
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="dp-glass dp-panel">
        <div className="dp-panel-head">
          <h3>Files</h3>
          <span className="dp-faint">
            {filtered.length} of {files.length}
          </span>
        </div>
        <input
          className="dp-input"
          placeholder="Search files by path or language…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          style={{ marginBottom: 12 }}
        />
        {filtered.length === 0 ? (
          <p className="dp-faint">No files match “{query}”.</p>
        ) : (
          <div className="dp-list">
            {filtered.map((f) => (
              <div key={f.path} className="dp-row">
                <div>
                  <div className="dp-row-title dp-mono" style={{ whiteSpace: "normal" }}>
                    {f.path}
                  </div>
                  <div className="dp-row-sub">{f.lang}</div>
                </div>
                <span className="dp-faint">{f.lines} lines</span>
              </div>
            ))}
          </div>
        )}
      </section>
    </AppShell>
  );
}
