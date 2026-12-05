import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { adminMetadata } from "@/lib/admin/metadata";
import { Notice } from "@/components/site/blocks";
import { StatusBadge } from "@/components/admin/StatusBadge";

export const Route = createFileRoute("/admin/newsletter")({ head: () => adminMetadata("Newsletter", "Review protected newsletter subscriptions and future distribution preferences."), component: NewsletterAdmin });

function NewsletterAdmin() {
  const subscribers = useQuery({ queryKey: ["admin-newsletter"], queryFn: async () => {
    const { data, error } = await supabase.from("newsletter_subscribers").select("id,email,consent_at,subscribed_at,unsubscribed_at").order("subscribed_at", { ascending: false }).limit(500);
    if (error) throw error;
    return data;
  } });
  const candidates = useQuery({ queryKey: ["admin-newsletter-candidates"], queryFn: async () => {
    const { data, error } = await supabase.from("announcements").select("id,title,published_at").eq("newsletter_opt_in", true).eq("is_published", true).is("archived_at", null).order("published_at", { ascending: false }).limit(100);
    if (error) throw error;
    return data;
  } });
  const active = (subscribers.data ?? []).filter((subscriber) => !subscriber.unsubscribed_at).length;
  return <div>
    <p className="font-mono text-xs uppercase tracking-[0.2em] text-primary">Content</p><h1 className="mt-2 text-4xl font-medium">Newsletter</h1>
    <div className="mt-6"><Notice><strong>Email delivery is not configured.</strong><br />Subscription records, unsubscribe controls and news distribution preferences are available. No newsletter emails are sent. A dedicated marketing email provider must be configured before distribution; the built-in app-email service is not for newsletter campaigns.</Notice></div>
    <div className="mt-8 grid gap-px border border-border bg-border sm:grid-cols-2"><div className="bg-background p-6"><p className="text-sm text-muted-foreground">Active subscriptions</p><p className="mt-2 font-display text-5xl">{subscribers.isLoading ? "—" : active}</p></div><div className="bg-background p-6"><p className="text-sm text-muted-foreground">News selected for future distribution</p><p className="mt-2 font-display text-5xl">{candidates.isLoading ? "—" : candidates.data?.length ?? 0}</p></div></div>
    <section className="mt-10"><h2 className="text-2xl font-medium">Subscribers</h2><p className="mt-2 text-sm text-muted-foreground">Only authorized administrators can read this list.</p>
      {subscribers.isError && <p role="alert" className="mt-4 text-sm text-primary">Subscribers couldn't be loaded.</p>}
      {subscribers.data?.length === 0 && <p className="mt-5 border border-border p-8 text-center text-sm text-muted-foreground">No newsletter subscriptions yet.</p>}
      {subscribers.data && subscribers.data.length > 0 && <ul className="mt-5 divide-y divide-border border border-border">{subscribers.data.map((subscriber) => <li key={subscriber.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"><div className="min-w-0"><p className="break-all text-sm font-medium">{subscriber.email}</p><p className="mt-1 text-xs text-muted-foreground">Consent recorded {new Date(subscriber.consent_at).toLocaleString()}</p></div><StatusBadge status={subscriber.unsubscribed_at ? "unsubscribed" : "subscribed"} /></li>)}</ul>}
    </section>
    <section className="mt-10"><h2 className="text-2xl font-medium">Future distribution selections</h2>{candidates.data?.length === 0 && <p className="mt-4 text-sm text-muted-foreground">No published news items are selected.</p>}<ul className="mt-4 divide-y divide-border">{candidates.data?.map((article) => <li key={article.id} className="py-3 text-sm">{article.title}</li>)}</ul></section>
  </div>;
}
