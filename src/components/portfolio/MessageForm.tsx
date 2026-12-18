import { useState, type FormEvent } from "react";
import { useServerFn } from "@tanstack/react-start";
import { ArrowUpRight, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { submitMessage } from "@/lib/portfolio.functions";
import { submissionSchema } from "@/lib/portfolio-content";
export function MessageForm({ kind }: { kind: "enquiry" | "feedback" }) {
  const submit = useServerFn(submitMessage);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [success, setSuccess] = useState(false);
  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    const result = submissionSchema.safeParse({
      kind,
      name: values.get("name"),
      email: values.get("email") ?? "",
      organization: values.get("organization") ?? "",
      enquiry_type: values.get("enquiry_type") ?? "other",
      message: values.get("message"),
      consent: values.get("consent") === "on",
      website: values.get("website") ?? "",
    });
    if (!result.success) {
      setStatus(result.error.issues[0]?.message ?? "Please check your message.");
      return;
    }
    setBusy(true);
    setStatus("");
    try {
      await submit({ data: result.data });
      setSuccess(true);
      form.reset();
    } catch (error) {
      setStatus(
        error instanceof Error ? error.message : "Could not send your message. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  }
  if (success)
    return (
      <div className="py-10" role="status">
        <CheckCircle2 className="text-success mb-5 size-9" />
        <h3 className="text-2xl">
          {kind === "enquiry" ? "Let’s take it from here." : "Thank you for sharing."}
        </h3>
        <p className="text-muted-foreground text-sm mt-4 leading-7">
          {kind === "enquiry"
            ? "Your enquiry has been received securely. Siddharth can review it and reply to your email."
            : "Your feedback has been received privately. It will only be displayed with your permission and approval."}
        </p>
        <Button variant="outline" className="mt-6" onClick={() => setSuccess(false)}>
          Send another message
        </Button>
      </div>
    );
  return (
    <form onSubmit={onSubmit} className="form-grid">
      <div>
        <label className="field-label" htmlFor={`${kind}-name`}>
          Your name *
        </label>
        <input
          id={`${kind}-name`}
          name="name"
          className="portfolio-input"
          placeholder="Full name"
          required
          minLength={2}
          maxLength={100}
          autoComplete="name"
        />
      </div>
      <div>
        <label className="field-label" htmlFor={`${kind}-email`}>
          Email {kind === "enquiry" ? "*" : "(optional)"}
        </label>
        <input
          id={`${kind}-email`}
          name="email"
          type="email"
          className="portfolio-input"
          placeholder="you@example.com"
          required={kind === "enquiry"}
          autoComplete="email"
        />
      </div>
      <div className={kind === "feedback" ? "form-full" : ""}>
        <label className="field-label" htmlFor={`${kind}-organization`}>
          Organization or role (optional)
        </label>
        <input
          id={`${kind}-organization`}
          name="organization"
          className="portfolio-input"
          placeholder="Company, institution, or role"
          maxLength={200}
        />
      </div>
      {kind === "enquiry" && (
        <div>
          <label className="field-label" htmlFor="enquiry-type">
            Let’s talk about
          </label>
          <select id="enquiry-type" name="enquiry_type" className="portfolio-input">
            <option value="collaboration">Collaboration</option>
            <option value="project">A project</option>
            <option value="training">Training & workshops</option>
            <option value="other">Something else</option>
          </select>
        </div>
      )}
      <div className="form-full">
        <label className="field-label" htmlFor={`${kind}-message`}>
          {kind === "feedback" ? "Your feedback" : "Tell me a little about your idea"} *
        </label>
        <textarea
          id={`${kind}-message`}
          name="message"
          className="portfolio-input"
          placeholder={kind === "feedback" ? "Share your experience…" : "What do you have in mind?"}
          required
          minLength={10}
          maxLength={4000}
        />
      </div>
      {kind === "feedback" && (
        <label className="form-full flex gap-3 items-start text-xs text-muted-foreground leading-6">
          <input name="consent" type="checkbox" className="mt-1.5 accent-primary" />I give
          permission for my name, organization, and feedback to be displayed publicly after review.
          My email stays private.
        </label>
      )}
      <div className="honeypot" aria-hidden="true">
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <div className="form-full">
        <Button type="submit" disabled={busy} size="lg" className="hero-action">
          {busy ? "Sending…" : kind === "feedback" ? "Share feedback" : "Send enquiry"}
          <ArrowUpRight />
        </Button>
        <p className="mt-4 text-[10px] text-muted-foreground">
          {kind === "feedback"
            ? "Private by default. Published only with consent and approval."
            : "Your details are used only to respond to your enquiry."}
        </p>
        {status && (
          <p className="form-status error" role="alert">
            {status}
          </p>
        )}
      </div>
    </form>
  );
}
