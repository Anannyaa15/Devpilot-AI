import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { AppShell } from "../../components/AppShell";
import { files, sampleCode } from "../../lib/devpilot-data";

export const Route = createFileRoute("/_authenticated/editor")({
  head: () => ({
    meta: [
      { title: "Code Editor — DevPilot AI" },
      {
        name: "description",
        content: "Browse repository files with tabs, search and AI explanations of purpose, logic and flow.",
      },
      { property: "og:title", content: "Code Editor — DevPilot AI" },
      { property: "og:description", content: "Read, search and understand code with AI alongside." },
    ],
  }),
  component: EditorPage,
});

function EditorPage() {
  const [open, setOpen] = useState<string[]>([files[0]!.path, files[2]!.path]);
  const [active, setActive] = useState(files[0]!.path);


  const openFile = (path: string) => {
    setOpen((o) => (o.includes(path) ? o : [...o, path]));
    setActive(path);
  };

  return (
    <AppShell
      title="Code Editor"
      subtitle="Auto-saving, multi-tab, with live collaborators on the same file."
      actions={
        <div className="dp-presence">
          <span className="dp-avatar">MK</span>
          <span className="dp-avatar">LO</span>
        </div>
      }
    >
      <div className="dp-cols-2-1">
        <div className="dp-glass dp-editor">
          <div className="dp-tree">
            <div className="dp-side-group" style={{ margin: "0 0 8px" }}>
              Files
            </div>
            {files.map((f) => (
              <button key={f.path} data-active={active === f.path} onClick={() => openFile(f.path)}>
                {f.path.split("/").pop()}
              </button>
            ))}
          </div>
          <div style={{ minWidth: 0 }}>
            <div className="dp-tabs">
              {open.map((path) => (
                <button
                  key={path}
                  className="dp-tab"
                  data-active={active === path}
                  onClick={() => setActive(path)}
                >
                  {path.split("/").pop()}
                </button>
              ))}
              <span className="dp-tag dp-tag-green" style={{ marginLeft: "auto" }}>
                Saved
              </span>
            </div>
            <pre className="dp-code">{sampleCode}</pre>
          </div>
        </div>

        <div className="dp-list">
          <section className="dp-glass dp-panel">
            <div className="dp-panel-head">
              <h3>AI explanation</h3>
              <span className="dp-chip dp-chip-accent">{active.split("/").pop()}</span>
            </div>
            <div className="dp-list">
              {[
                ["Purpose", "Issues short-lived access tokens for verified credentials."],
                ["Logic", "Lookup user → constant-time hash compare → sign JWT with 15 min expiry."],
                ["Dependencies", "jsonwebtoken, bcryptjs, db/users, env config."],
                ["Flow", "POST /login → login() → session cookie set by controller."],
                ["Improvements", "Add failed-attempt throttling and log the subject, not the email."],
              ].map(([k, v]) => (
                <div key={k}>
                  <div className="dp-faint">{k}</div>
                  <p className="dp-muted" style={{ fontSize: 13.6, lineHeight: 1.6, marginTop: 4 }}>
                    {v}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section className="dp-glass dp-panel">
            <div className="dp-panel-head">
              <h3>Shared notes</h3>
              <span className="dp-typing">
                <i />
                <i />
                <i />
              </span>
            </div>
            <p className="dp-muted" style={{ fontSize: 13.6, lineHeight: 1.6 }}>
              Maya is typing… “we should move the expiry into config before the audit”.
            </p>
          </section>
        </div>
      </div>
    </AppShell>
  );
}
