import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Set a new password — DevPilot AI" },
      { name: "description", content: "Choose a new password for your DevPilot AI account." },
      { property: "og:title", content: "Set a new password — DevPilot AI" },
      { property: "og:description", content: "Complete your DevPilot AI password reset." },
    ],
  }),
  component: ResetPasswordPage,
});

const schema = z
  .object({
    password: z.string().min(8, { message: "Password must be at least 8 characters" }).max(128),
    confirm: z.string(),
  })
  .refine((v) => v.password === v.confirm, { message: "Passwords do not match" });

function ResetPasswordPage() {
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY" || event === "SIGNED_IN") setReady(true);
    });
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) setReady(true);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const form = new FormData(e.currentTarget);
    const parsed = schema.safeParse({
      password: String(form.get("password") ?? ""),
      confirm: String(form.get("confirm") ?? ""),
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Invalid password");
      return;
    }

    setLoading(true);
    const { error: updateError } = await supabase.auth.updateUser({ password: parsed.data.password });
    setLoading(false);
    if (updateError) {
      setError(updateError.message);
      return;
    }
    setDone(true);
    setTimeout(() => navigate({ to: "/dashboard", replace: true }), 1200);
  }

  return (
    <div className="dp-auth">
      <div className="dp-glass dp-auth-card">
        <Link to="/" className="dp-logo">
          <span className="dp-logo-mark">◆</span> DevPilot AI
        </Link>
        <h1 style={{ marginTop: 22 }}>Set a new password</h1>
        {done ? (
          <div className="dp-empty" style={{ marginTop: 22 }}>
            <h3>Password updated</h3>
            <p className="dp-faint">Taking you to your workspace…</p>
          </div>
        ) : !ready ? (
          <div className="dp-empty" style={{ marginTop: 22 }}>
            <h3>Verifying your reset link…</h3>
            <p className="dp-faint">
              If nothing happens, request a new link from the <Link to="/forgot-password">reset page</Link>.
            </p>
          </div>
        ) : (
          <form style={{ marginTop: 22 }} onSubmit={onSubmit}>
            <div className="dp-field">
              <label className="dp-label" htmlFor="password">
                New password
              </label>
              <input
                id="password"
                name="password"
                className="dp-input"
                type="password"
                required
                minLength={8}
                placeholder="At least 8 characters"
              />
            </div>
            <div className="dp-field">
              <label className="dp-label" htmlFor="confirm">
                Confirm password
              </label>
              <input id="confirm" name="confirm" className="dp-input" type="password" required placeholder="Repeat it" />
            </div>
            {error ? (
              <p className="dp-faint" role="alert" style={{ color: "#fca5a5", marginBottom: 12 }}>
                {error}
              </p>
            ) : null}
            <button className="dp-btn dp-btn-primary dp-btn-block" disabled={loading}>
              {loading ? "Updating…" : "Update password"}
            </button>
          </form>
        )}
        <div className="dp-auth-foot">
          <Link to="/login">Back to sign in</Link>
        </div>
      </div>
    </div>
  );
}
