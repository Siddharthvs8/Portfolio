import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { ArrowUpRight, ArrowLeft, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Admin Sign In — Siddharth V.S." },
      {
        name: "description",
        content: "Secure sign in for the Siddharth V.S. portfolio administrator.",
      },
      { property: "og:title", content: "Admin Sign In — Siddharth V.S." },
      { property: "og:description", content: "Secure portfolio administration." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex,nofollow" },
    ],
  }),
  component: Auth,
});
function Auth() {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [forgot, setForgot] = useState(false);
  const [sent, setSent] = useState(false);
  const navigate = useNavigate();
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);
    const values = new FormData(event.currentTarget);
    const email = String(values.get("email"));
    try {
      if (forgot) {
        const result = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (result.error) throw result.error;
        setSent(true);
      } else {
        const result = await supabase.auth.signInWithPassword({
          email,
          password: String(values.get("password")),
        });
        if (result.error) throw result.error;
        await navigate({ to: "/admin" });
      }
    } catch {
      setError(
        forgot
          ? "Could not send a reset link. Please try again."
          : "Sign in failed. Check your email and password, or try again later.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="admin-login">
      <Link to="/" className="text-xs text-muted-foreground flex gap-2 items-center">
        <ArrowLeft className="size-3" />
        Back to portfolio
      </Link>
      <ShieldCheck className="text-primary size-8 mt-10" />
      <h1>{forgot ? "Reset your password." : "Welcome back."}</h1>
      <p className="text-muted-foreground text-sm leading-7">
        {forgot
          ? "A secure reset link will be sent to your account email."
          : "Sign in to manage your portfolio. Access is reserved for authorized administrators."}
      </p>
      {sent ? (
        <p className="form-status" role="status">
          If this email belongs to an account, a password reset link has been sent. Check your
          inbox.
        </p>
      ) : (
        <form onSubmit={submit}>
          <label className="admin-field">
            <span className="field-label">Email</span>
            <input
              className="portfolio-input"
              name="email"
              type="email"
              required
              autoComplete="username"
            />
          </label>
          {!forgot && (
            <label className="admin-field">
              <span className="field-label">Password</span>
              <input
                className="portfolio-input"
                name="password"
                type="password"
                required
                autoComplete="current-password"
              />
            </label>
          )}
          <Button disabled={busy} type="submit">
            {busy ? "Please wait…" : forgot ? "Send reset link" : "Sign in"}
            <ArrowUpRight />
          </Button>
          {error && (
            <p className="form-status error" role="alert">
              {error}
            </p>
          )}
        </form>
      )}
      <Button
        variant="link"
        className="mt-5 px-0"
        onClick={() => {
          setForgot(!forgot);
          setSent(false);
          setError("");
        }}
      >
        {forgot ? "Back to sign in" : "Forgot password?"}
      </Button>
    </main>
  );
}
