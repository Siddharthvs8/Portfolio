import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Set Password — Siddharth V.S." },
      {
        name: "description",
        content: "Set a new password for your portfolio administration account.",
      },
      { property: "og:title", content: "Set Password — Siddharth V.S." },
      { property: "og:description", content: "Secure account password setup." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex,nofollow" },
    ],
  }),
  component: ResetPassword,
});
function ResetPassword() {
  const [valid, setValid] = useState(false);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  useEffect(() => {
    const hash = new URLSearchParams(window.location.hash.slice(1));
    setValid(hash.get("type") === "recovery" || hash.get("type") === "invite");
  }, []);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const password = String(values.get("password"));
    if (password !== values.get("confirmation")) {
      setStatus("Passwords do not match.");
      return;
    }
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) {
      setStatus(error.message);
      return;
    }
    await navigate({ to: "/admin" });
  }
  return (
    <main className="admin-login">
      <h1>Set your password.</h1>
      {!valid ? (
        <>
          <p className="section-description">
            Open the secure invitation or recovery link from your email to set your password.
          </p>
          <Button asChild className="mt-6">
            <Link to="/auth">Go to sign in</Link>
          </Button>
        </>
      ) : (
        <form onSubmit={submit}>
          <label className="admin-field">
            <span className="field-label">New password</span>
            <input
              className="portfolio-input"
              name="password"
              type="password"
              minLength={12}
              required
              autoComplete="new-password"
            />
          </label>
          <label className="admin-field">
            <span className="field-label">Confirm password</span>
            <input
              className="portfolio-input"
              name="confirmation"
              type="password"
              minLength={12}
              required
              autoComplete="new-password"
            />
          </label>
          <Button disabled={busy}>{busy ? "Saving…" : "Set password"}</Button>
          {status && (
            <p className="form-status error" role="alert">
              {status}
            </p>
          )}
        </form>
      )}
    </main>
  );
}
