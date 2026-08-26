import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { AppShell } from "../../components/AppShell";
import { useAuth } from "../../hooks/useAuth";

export const Route = createFileRoute("/_authenticated/settings")({
  head: () => ({
    meta: [
      { title: "Settings — DevPilot AI" },
      {
        name: "description",
        content: "Manage your profile, theme, API keys, notifications, security and connected accounts.",
      },
      { property: "og:title", content: "Settings — DevPilot AI" },
      { property: "og:description", content: "Workspace and account settings for DevPilot AI." },
    ],
  }),
  component: SettingsPage,
});

const tabs = ["Profile", "API Keys", "Notifications", "Security", "Connected"] as const;

const profileSchema = z.object({
  full_name: z.string().trim().min(2, { message: "Enter your full name" }).max(100),
  job_title: z.string().trim().max(100),
});

function SettingsPage() {
  const [tab, setTab] = useState<(typeof tabs)[number]>("Profile");
  const { profile, user, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  async function handleSignOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    navigate({ to: "/login", replace: true });
  }

  async function saveProfile(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!user) return;
    setStatus(null);
    const form = new FormData(e.currentTarget);
    const parsed = profileSchema.safeParse({
      full_name: String(form.get("full_name") ?? ""),
      job_title: String(form.get("job_title") ?? ""),
    });
    if (!parsed.success) {
      setStatus(parsed.error.issues[0]?.message ?? "Please check your details");
      return;
    }
    setSaving(true);
    const { error } = await supabase
      .from("profiles")
      .update({ full_name: parsed.data.full_name, job_title: parsed.data.job_title })
      .eq("id", user.id);
    setSaving(false);
    if (error) {
      setStatus(error.message);
      return;
    }
    await refreshProfile();
    setStatus("Profile saved.");
  }

  return (
    <AppShell
      title="Settings"
      subtitle="Account, workspace and integration preferences."
      actions={
        <button className="dp-btn dp-btn-sm" onClick={handleSignOut}>
          Log out
        </button>
      }
    >
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
        {tabs.map((t) => (
          <button
            key={t}
            className={`dp-prompt${tab === t ? " dp-chip-accent" : ""}`}
            onClick={() => setTab(t)}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="dp-cols-2-1">
        <section className="dp-glass dp-panel">
          <div className="dp-panel-head">
            <h3>{tab}</h3>
          </div>

          {tab === "Profile" && (
            <form onSubmit={saveProfile} key={profile?.id ?? "loading"}>
              <div className="dp-field">
                <label className="dp-label" htmlFor="full_name">
                  Full name
                </label>
                <input id="full_name" name="full_name" className="dp-input" defaultValue={profile?.full_name ?? ""} />
              </div>
              <div className="dp-field">
                <label className="dp-label" htmlFor="settings-email">
                  Work email
                </label>
                <input id="settings-email" className="dp-input" type="email" value={user?.email ?? ""} readOnly />
              </div>
              <div className="dp-field">
                <label className="dp-label" htmlFor="job_title">
                  Role
                </label>
                <input id="job_title" name="job_title" className="dp-input" defaultValue={profile?.job_title ?? ""} />
              </div>
              {status ? (
                <p className="dp-faint" role="status" style={{ marginBottom: 12 }}>
                  {status}
                </p>
              ) : null}
              <button className="dp-btn dp-btn-primary" disabled={saving}>
                {saving ? "Saving…" : "Save changes"}
              </button>
            </form>
          )}


          {tab === "API Keys" && (
            <div className="dp-list">
              {[
                ["Production", "dp_live_••••••4f2a"],
                ["CI pipeline", "dp_ci_••••••9b71"],
              ].map(([n, k]) => (
                <div key={n} className="dp-row">
                  <div>
                    <div className="dp-row-title">{n}</div>
                    <div className="dp-row-sub dp-mono">{k}</div>
                  </div>
                  <button className="dp-btn dp-btn-sm">Rotate</button>
                </div>
              ))}
              <button className="dp-btn dp-btn-primary dp-btn-sm">Create key</button>
            </div>
          )}

          {tab === "Notifications" && (
            <div className="dp-list">
              {[
                "Repository import finished",
                "Analysis complete",
                "AI response ready",
                "Pull request review posted",
                "New bug detected",
                "Team collaboration events",
              ].map((n) => (
                <label key={n} className="dp-row" style={{ cursor: "pointer" }}>
                  <span className="dp-row-title" style={{ whiteSpace: "normal" }}>
                    {n}
                  </span>
                  <input type="checkbox" defaultChecked />
                </label>
              ))}
            </div>
          )}

          {tab === "Security" && (
            <div className="dp-list">
              <div className="dp-row">
                <div>
                  <div className="dp-row-title">Two-factor authentication</div>
                  <div className="dp-row-sub">Authenticator app</div>
                </div>
                <span className="dp-tag dp-tag-green">Enabled</span>
              </div>
              <div className="dp-row">
                <div>
                  <div className="dp-row-title">Active sessions</div>
                  <div className="dp-row-sub">3 devices</div>
                </div>
                <button className="dp-btn dp-btn-sm">Revoke all</button>
              </div>
              <div className="dp-row">
                <div>
                  <div className="dp-row-title">Password</div>
                  <div className="dp-row-sub">Changed 42 days ago</div>
                </div>
                <button className="dp-btn dp-btn-sm">Update</button>
              </div>
            </div>
          )}

          {tab === "Connected" && (
            <div className="dp-list">
              {[
                ["GitHub", "acme org · 12 repos"],
                ["Slack", "#eng-alerts"],
                ["Linear", "not connected"],
              ].map(([n, s]) => (
                <div key={n} className="dp-row">
                  <div>
                    <div className="dp-row-title">{n}</div>
                    <div className="dp-row-sub">{s}</div>
                  </div>
                  <button className="dp-btn dp-btn-sm">{s === "not connected" ? "Connect" : "Manage"}</button>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="dp-glass dp-panel">
          <div className="dp-panel-head">
            <h3>Usage this month</h3>
          </div>
          <div className="dp-list">
            {[
              ["Indexing credits", 62],
              ["AI messages", 48],
              ["Storage", 31],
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
          <p className="dp-faint">Theme is fixed to the DevPilot dark palette in this build.</p>
        </section>
      </div>
    </AppShell>
  );
}
