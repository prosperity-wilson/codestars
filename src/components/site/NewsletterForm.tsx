import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { subscribeNewsletter } from "@/lib/newsletter.functions";
import { Button } from "@/components/ui/button";
import { Link } from "@tanstack/react-router";

export function NewsletterForm() {
  const subscribe = useServerFn(subscribeNewsletter);
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true); setMessage(""); setError("");
    const ok = await subscribe({ data: { email, consent: true } }).then(() => true, () => false);
    setBusy(false);
    if (!ok) return setError("We couldn't save your subscription. Please check the email address and try again.");
    setMessage("Your subscription preference is saved. Newsletter email delivery is not active yet.");
    setEmail(""); setConsent(false);
  }

  return (
    <div className="border border-border bg-card p-6 md:p-8">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-primary">Newsletter foundation</p>
      <h2 className="mt-3 text-3xl font-medium">Stay connected to CodeStars.</h2>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">Join the subscription list for future news, programs and opportunities. Email distribution is not active yet; subscribing does not subscribe you through any other CodeStars form.</p>
      <form onSubmit={submit} className="mt-6 grid gap-4">
        <label className="text-sm font-medium">Email address
          <input type="email" required maxLength={254} value={email} onChange={(event) => setEmail(event.target.value)} className="mt-2 w-full border border-input bg-background px-3 py-2.5 text-sm" placeholder="you@example.com" />
        </label>
        <label className="flex items-start gap-3 text-sm leading-relaxed">
          <input type="checkbox" required checked={consent} onChange={(event) => setConsent(event.target.checked)} className="mt-1 accent-primary" />
          <span>I consent to receive CodeStars news and opportunities by email when distribution becomes active. I can unsubscribe at any time.</span>
        </label>
        {message && <p role="status" className="border-l-2 border-primary bg-muted px-4 py-3 text-sm">{message}</p>}
        {error && <p role="alert" className="text-sm text-primary">{error}</p>}
        <div className="flex flex-wrap items-center gap-4">
          <Button type="submit" disabled={busy || !consent}>{busy ? "Saving…" : "Subscribe"}</Button>
          <Link to="/newsletter/unsubscribe" className="text-sm text-primary underline underline-offset-4">Unsubscribe</Link>
        </div>
      </form>
    </div>
  );
}
