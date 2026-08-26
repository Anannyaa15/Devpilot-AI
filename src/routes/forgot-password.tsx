import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/forgot-password")({
  head: () => ({
    meta: [
      { title: "Reset your password — DevPilot AI" },
      { name: "description", content: "Request a password reset link for your DevPilot AI account." },
      { property: "og:title", content: "Reset your password — DevPilot AI" },
      { property: "og:description", content: "We'll email you a secure reset link." },
    ],
  }),
  component: ForgotPasswordPage,
});

const schema = z.string().trim().email({ message: "Enter a valid email address" }).max(255);

function ForgotPasswordPage() {
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const parsed = schema.safeParse(String(new FormData(e.currentTarget).get("email") ?? ""));
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Invalid email");
      return;
    }
    setLoading(true);
    await supabase.auth.resetPasswordForEmail(parsed.data, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setLoading(false);
    setSent(true);
  }

  return (
    <div className="dp-auth">
      <div className="dp-glass dp-auth-card">
        <Link to="/" className="dp-logo">
          <span className="dp-logo-mark">◆</span> DevPilot AI
        </Link>
        <h1 style={{ marginTop: 22 }}>Reset your password</h1>
        <p>Enter your email and we'll send a secure reset link.</p>
        {sent ? (
          <div className="dp-empty" style={{ marginTop: 22 }}>
            <h3>Check your inbox</h3>
            <p className="dp-faint">If an account exists for that email, a reset link is on its way.</p>
          </div>
        ) : (
          <form style={{ marginTop: 22 }} onSubmit={onSubmit}>
            <div className="dp-field">
              <label className="dp-label" htmlFor="email">
                Work email
              </label>
              <input id="email" name="email" className="dp-input" type="email" required placeholder="you@company.com" />
            </div>
            {error ? (
              <p className="dp-faint" role="alert" style={{ color: "#fca5a5", marginBottom: 12 }}>
                {error}
              </p>
            ) : null}
            <button className="dp-btn dp-btn-primary dp-btn-block" disabled={loading}>
              {loading ? "Sending…" : "Send reset link"}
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
