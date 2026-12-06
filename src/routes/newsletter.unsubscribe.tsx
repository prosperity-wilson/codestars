import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PageHero, Section } from "@/components/site/blocks";
import { Button } from "@/components/ui/button";
import { useServerFn } from "@tanstack/react-start";
import { unsubscribeNewsletter } from "@/lib/newsletter.functions";

export const Route = createFileRoute("/newsletter/unsubscribe")({
  head: () => ({ meta: [
    { title: "Unsubscribe — CodeStars" }, { name: "description", content: "Unsubscribe an email address from future CodeStars newsletter distribution." },
    { property: "og:title", content: "Unsubscribe — CodeStars" }, { property: "og:description", content: "Unsubscribe an email address from future CodeStars newsletter distribution." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" },
  ] }),
  component: UnsubscribePage,
});

function UnsubscribePage() {
  const unsubscribe = useServerFn(unsubscribeNewsletter);
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setDone(false); setError("");
    const ok = await unsubscribe({ data: { email } }).then(() => true, () => false);
    setBusy(false);
    if (!ok) return setError("We couldn't process that address. Please check it and try again.");
    setDone(true); setEmail("");
  }

  return <>
    <PageHero eyebrow="Newsletter" title="Unsubscribe" intro="Stop future CodeStars newsletter distribution to an email address. This does not change separate course or application records." />
    <Section><form onSubmit={submit} className="grid max-w-xl gap-5">
      <label className="text-sm font-medium">Email address<input type="email" required maxLength={254} value={email} onChange={(event) => setEmail(event.target.value)} className="mt-2 w-full border border-input bg-card px-3 py-2.5 text-sm" /></label>
      {done && <p role="status" className="border-l-2 border-primary bg-muted px-4 py-3 text-sm">If that address was subscribed, it has now been unsubscribed.</p>}
      {error && <p role="alert" className="text-sm text-primary">{error}</p>}
      <div><Button type="submit" disabled={busy}>{busy ? "Processing…" : "Unsubscribe"}</Button></div>
    </form></Section>
  </>;
}
