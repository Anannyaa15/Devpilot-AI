import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Sign in — DevPilot AI" },
      { name: "description", content: "Sign in to your DevPilot AI engineering workspace." },
      { property: "og:title", content: "Sign in — DevPilot AI" },
      { property: "og:description", content: "Access your AI software engineering workspace." },
    ],
  }),
  component: LoginPage,
});

const schema = z.object({
  email: z.string().trim().email({ message: "Enter a valid email address" }).max(255),
  password: z.string().min(8, { message: "Password must be at least 8 characters" }).max(128),
});

function LoginPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const form = new FormData(e.currentTarget);
    const parsed = schema.safeParse({
      email: String(form.get("email") ?? ""),
      password: String(form.get("password") ?? ""),
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Invalid credentials");
      return;
    }

    setLoading(true);
    const { error: signInError } = await supabase.auth.signInWithPassword(parsed.data);
    setLoading(false);

    if (signInError) {
      setError(
        signInError.message === "Invalid login credentials"
          ? "Email or password is incorrect."
          : signInError.message,
      );
      return;
    }
    navigate({ to: "/dashboard", replace: true });
  }

  return (
    <div className="dp-auth">
      <div className="dp-glass dp-auth-card">
        <Link to="/" className="dp-logo">
          <span className="dp-logo-mark">◆</span> DevPilot AI
        </Link>
        <h1 style={{ marginTop: 22 }}>Welcome back</h1>
        <p>Sign in to continue working with your codebase.</p>
        <form style={{ marginTop: 22 }} onSubmit={onSubmit}>
          <div className="dp-field">
            <label className="dp-label" htmlFor="email">
              Work email
            </label>
            <input id="email" name="email" className="dp-input" type="email" required placeholder="you@company.com" />
          </div>
          <div className="dp-field">
            <label className="dp-label" htmlFor="password">
              Password
            </label>
            <input
              id="password"
              name="password"
              className="dp-input"
              type="password"
              required
              placeholder="••••••••"
            />
          </div>
          {error ? (
            <p className="dp-faint" role="alert" style={{ color: "#fca5a5", marginBottom: 12 }}>
              {error}
            </p>
          ) : null}
          <div className="dp-auth-row">
            <label className="dp-muted" style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <input type="checkbox" defaultChecked /> Remember me
            </label>
            <Link to="/forgot-password" style={{ color: "#c4b5fd" }}>
              Forgot password?
            </Link>
          </div>
          <button className="dp-btn dp-btn-primary dp-btn-block" disabled={loading}>
            {loading ? "Signing in…" : "Sign in"}
          </button>
        </form>
        <div className="dp-auth-foot">
          New here? <Link to="/register">Create an account</Link>
        </div>
      </div>
    </div>
  );
}
