import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { AppShell } from "../../components/AppShell";
import {
  createProject,
  deleteProject,
  listProjects,
  updateProject,
} from "../../lib/api/projects.functions";
import { relativeTime } from "../../lib/api/shared";

export const Route = createFileRoute("/_authenticated/projects")({
  head: () => ({
    meta: [
      { title: "Projects — DevPilot AI" },
      {
        name: "description",
        content: "Create, rename, favourite, archive and share AI-indexed engineering projects.",
      },
      { property: "og:title", content: "Projects — DevPilot AI" },
      { property: "og:description", content: "Manage your DevPilot AI projects and team access." },
    ],
  }),
  component: ProjectsPage,
});

function ProjectsPage() {
  const qc = useQueryClient();
  const fetchProjects = useServerFn(listProjects);
  const create = useServerFn(createProject);
  const update = useServerFn(updateProject);
  const remove = useServerFn(deleteProject);

  const [name, setName] = useState("");
  const [filter, setFilter] = useState<"all" | "favorite" | "archived">("all");

  const { data: items = [], isLoading } = useQuery({
    queryKey: ["projects"],
    queryFn: () => fetchProjects(),
  });

  const invalidate = () => {
    void qc.invalidateQueries({ queryKey: ["projects"] });
    void qc.invalidateQueries({ queryKey: ["activity"] });
  };

  const createMut = useMutation({
    mutationFn: (value: string) => create({ data: { name: value } }),
    onSuccess: () => {
      setName("");
      invalidate();
    },
  });
  const updateMut = useMutation({
    mutationFn: (patch: {
      id: string;
      name?: string;
      favorite?: boolean;
      status?: "active" | "archived";
    }) => update({ data: patch }),
    onSuccess: invalidate,
  });
  const deleteMut = useMutation({
    mutationFn: (id: string) => remove({ data: { id } }),
    onSuccess: invalidate,
  });

  const visible = items.filter((p) =>
    filter === "all" ? p.status !== "archived" : filter === "favorite" ? p.favorite : p.status === "archived",
  );

  return (
    <AppShell title="Projects" subtitle="Each project holds a repository index, chats and reports.">
      <form
        className="dp-glass dp-panel"
        style={{ marginBottom: 16, display: "grid", gridTemplateColumns: "minmax(0,1fr) auto", gap: 10 }}
        onSubmit={(e) => {
          e.preventDefault();
          if (!name.trim()) return;
          createMut.mutate(name.trim());
        }}
      >
        <input
          className="dp-input"
          placeholder="New project name…"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <button className="dp-btn dp-btn-primary" disabled={createMut.isPending}>
          {createMut.isPending ? "Creating…" : "Create project"}
        </button>
      </form>

      <div style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap" }}>
        {(["all", "favorite", "archived"] as const).map((f) => (
          <button
            key={f}
            className={`dp-prompt${filter === f ? " dp-chip-accent" : ""}`}
            onClick={() => setFilter(f)}
          >
            {f === "all" ? "Active" : f === "favorite" ? "Favorites" : "Archived"}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="dp-glass dp-panel">
          <div className="dp-list">
            <div className="dp-skel dp-skel-lg" />
            <div className="dp-skel" style={{ width: "60%" }} />
          </div>
        </div>
      ) : visible.length === 0 ? (
        <div className="dp-empty">
          <h3>Nothing here yet</h3>
          <p className="dp-faint">Create a project or import a repository to get started.</p>
        </div>
      ) : (
        <div className="dp-grid">
          {visible.map((p) => (
            <article key={p.id} className="dp-glass dp-glass-hover dp-card">
              <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
                <h3>{p.name}</h3>
                <button
                  className="dp-icon-btn"
                  aria-label="Favorite"
                  onClick={() => updateMut.mutate({ id: p.id, favorite: !p.favorite })}
                >
                  {p.favorite ? "★" : "☆"}
                </button>
              </div>
              <p className="dp-mono" style={{ marginTop: 6 }}>
                {p.slug}
              </p>
              <div style={{ display: "flex", gap: 8, margin: "14px 0", flexWrap: "wrap" }}>
                <span className="dp-tag">{p.language || "—"}</span>
                <span className={`dp-tag ${p.health_score > 80 ? "dp-tag-green" : "dp-tag-amber"}`}>
                  {p.health_score} health
                </span>
              </div>
              <div className="dp-meter">
                <span style={{ width: `${p.health_score}%` }} />
              </div>
              <div style={{ display: "flex", gap: 8, marginTop: 16, flexWrap: "wrap" }}>
                <button
                  className="dp-btn dp-btn-sm"
                  onClick={() => {
                    const next = window.prompt("Rename project", p.name);
                    if (next?.trim()) updateMut.mutate({ id: p.id, name: next.trim() });
                  }}
                >
                  Rename
                </button>
                <button
                  className="dp-btn dp-btn-sm"
                  onClick={() =>
                    updateMut.mutate({
                      id: p.id,
                      status: p.status === "archived" ? "active" : "archived",
                    })
                  }
                >
                  {p.status === "archived" ? "Restore" : "Archive"}
                </button>
                <button
                  className="dp-btn dp-btn-sm dp-btn-ghost"
                  onClick={() => deleteMut.mutate(p.id)}
                >
                  Delete
                </button>
              </div>
              <p className="dp-faint" style={{ marginTop: 12 }}>
                Updated {relativeTime(p.updated_at)}
              </p>
            </article>
          ))}
        </div>
      )}
    </AppShell>
  );
}
