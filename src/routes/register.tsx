import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/register")({
  head: () => ({
    meta: [
      { title: "Create your account — DevPilot AI" },
      {
        name: "description",
        content: "Create a DevPilot AI account and import your first repository in minutes.",
      },
      { property: "og:title", content: "Create your account — DevPilot AI" },
      { property: "og:description", content: "Start using an autonomous AI software engineer today." },
    ],
  }),
  component: RegisterPage,
});

const schema = z.object({
  fullName: z.string().trim().min(2, { message: "Enter your full name" }).max(100),
  email: z.string().trim().email({ message: "Enter a valid email address" }).max(255),
  password: z.string().min(8, { message: "Password must be at least 8 characters" }).max(128),
});

function RegisterPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [checkEmail, setCheckEmail] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const form = new FormData(e.currentTarget);
    const parsed = schema.safeParse({
      fullName: String(form.get("name") ?? ""),
      email: String(form.get("email") ?? ""),
      password: String(form.get("password") ?? ""),
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Please check your details");
      return;
    }

    setLoading(true);
    const { data, error: signUpError } = await supabase.auth.signUp({
      email: parsed.data.email,
      password: parsed.data.password,
      options: {
        emailRedirectTo: window.location.origin,
        data: { full_name: parsed.data.fullName },
      },
    });
    setLoading(false);

    if (signUpError) {
      setError(signUpError.message);
      return;
    }
    if (data.session) {
      navigate({ to: "/dashboard", replace: true });
      return;
    }
    setCheckEmail(true);
  }

  if (checkEmail) {
    return (
      <div className="dp-auth">
        <div className="dp-glass dp-auth-card">
          <Link to="/" className="dp-logo">
            <span className="dp-logo-mark">◆</span> DevPilot AI
          </Link>
          <div className="dp-empty" style={{ marginTop: 22 }}>
            <h3>Confirm your email</h3>
            <p className="dp-faint">
              We sent a confirmation link to your inbox. Click it to activate your workspace, then sign in.
            </p>
          </div>
          <div className="dp-auth-foot">
            <Link to="/login">Back to sign in</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="dp-auth">
      <div className="dp-glass dp-auth-card">
        <Link to="/" className="dp-logo">
          <span className="dp-logo-mark">◆</span> DevPilot AI
        </Link>
        <h1 style={{ marginTop: 22 }}>Create your workspace</h1>
        <p>Free while you index your first repository.</p>
        <form style={{ marginTop: 22 }} onSubmit={onSubmit}>
          <div className="dp-field">
            <label className="dp-label" htmlFor="name">
              Full name
            </label>
            <input id="name" name="name" className="dp-input" required placeholder="Ada Lovelace" />
          </div>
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
              minLength={8}
              placeholder="At least 8 characters"
            />
          </div>
          {error ? (
            <p className="dp-faint" role="alert" style={{ color: "#fca5a5", marginBottom: 12 }}>
              {error}
            </p>
          ) : null}
          <button className="dp-btn dp-btn-primary dp-btn-block" disabled={loading}>
            {loading ? "Creating…" : "Create account"}
          </button>
        </form>
        <div className="dp-auth-foot">
          Already have an account? <Link to="/login">Sign in</Link>
        </div>
      </div>
    </div>
  );
}
