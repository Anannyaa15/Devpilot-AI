import { Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import { initialsFrom, useAuth } from "../hooks/useAuth";

const nav: { group: string; items: { to: string; label: string }[] }[] = [
  {
    group: "Workspace",
    items: [
      { to: "/dashboard", label: "Dashboard" },
      { to: "/projects", label: "Projects" },
      { to: "/repositories", label: "Repositories" },
    ],
  },
  {
    group: "Engineering",
    items: [
      { to: "/chat", label: "AI Chat" },
      { to: "/editor", label: "Code Editor" },
      { to: "/pull-requests", label: "Pull Requests" },
      { to: "/bugs", label: "Bug Analysis" },
      { to: "/tests", label: "Tests" },
    ],
  },
  {
    group: "Knowledge",
    items: [
      { to: "/documentation", label: "Documentation" },
      { to: "/architecture", label: "Architecture" },
      { to: "/settings", label: "Settings" },
    ],
  },
];

export function AppShell({
  title,
  subtitle,
  actions,
  children,
}: {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  const { profile, user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const displayName = profile?.full_name || user?.email || "";
  const initials = initialsFrom(profile?.full_name, user?.email);

  async function handleSignOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    navigate({ to: "/login", replace: true });
  }

  return (
    <div className="dp-shell">
      <aside className="dp-sidebar">
        <Link to="/" className="dp-logo" style={{ padding: "6px 8px 10px" }}>
          <span className="dp-logo-mark">◆</span>
          <span>DevPilot AI</span>
        </Link>
        {nav.map((section) => (
          <div key={section.group}>
            <div className="dp-side-group">{section.group}</div>
            {section.items.map((item) => (
              <Link key={item.to} to={item.to} className="dp-side-link">
                {item.label}
              </Link>
            ))}
          </div>
        ))}
        <div className="dp-side-foot">
          <div className="dp-glass" style={{ padding: 14 }}>
            <div className="dp-faint">Indexing credits</div>
            <div style={{ margin: "8px 0 10px", fontSize: 13.5 }}>6,240 / 10,000</div>
            <div className="dp-meter">
              <span style={{ width: "62%" }} />
            </div>
          </div>
        </div>
      </aside>

      <div className="dp-main">
        <header className="dp-topbar">
          <label className="dp-search">
            <span>⌕</span>
            <input placeholder="Search projects, files, chats, docs…" />
          </label>
          <div className="dp-topbar-actions">
            <div className="dp-presence" aria-label="Collaborators online">
              <span className="dp-avatar">MK</span>
              <span className="dp-avatar">LO</span>
              <span className="dp-avatar">SR</span>
            </div>
            <button className="dp-icon-btn" aria-label="Notifications">
              ☾<span className="dp-badge-dot" />
            </button>
            <Link to="/settings" className="dp-avatar" aria-label={`Profile: ${displayName}`} title={displayName}>
              {initials}
            </Link>
            <button className="dp-btn dp-btn-sm" onClick={handleSignOut}>
              Log out
            </button>
          </div>
        </header>

        <main className="dp-content">
          <div className="dp-page-head">
            <div>
              <h1>{title}</h1>
              {subtitle ? <p>{subtitle}</p> : null}
            </div>
            {actions ? <div className="dp-topbar-actions">{actions}</div> : null}
          </div>
          {children}
        </main>
      </div>
    </div>
  );
}
