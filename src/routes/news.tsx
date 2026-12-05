import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { Download } from "lucide-react";
import { PageHero, Section, Notice } from "@/components/site/blocks";
import { Button } from "@/components/ui/button";
import { getPublishedNews, getPublishedNewsAttachment } from "@/lib/public-content.functions";

export const Route = createFileRoute("/news")({
  head: () => ({ meta: [
    { title: "News & announcements — CodeStars" },
    { name: "description", content: "Published CodeStars news, program announcements and downloadable resources." },
    { property: "og:title", content: "News & announcements — CodeStars" },
    { property: "og:description", content: "Published CodeStars news, program announcements and downloadable resources." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: NewsPage,
});

function NewsPage() {
  const news = useQuery({ queryKey: ["public-news"], queryFn: () => getPublishedNews(), refetchInterval: 5 * 60_000 });
  const getAttachment = useServerFn(getPublishedNewsAttachment);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");

  async function download(id: string) {
    setBusy(id); setError("");
    try {
      const { url } = await getAttachment({ data: { id } });
      window.location.assign(url);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "This attachment is unavailable.");
    } finally { setBusy(null); }
  }

  return <>
    <PageHero eyebrow="CodeStars / News" title="News and announcements." intro="Official updates, program announcements and resources published by CodeStars." />
    <Section>
      {news.isLoading && <p className="text-sm text-muted-foreground">Loading news…</p>}
      {news.isError && <p role="alert" className="text-sm text-primary">News couldn't be loaded. Please try again shortly.</p>}
      {news.data?.length === 0 && <Notice><strong>No news has been published yet.</strong><br />Official CodeStars announcements will appear here after faculty publication.</Notice>}
      {error && <p role="alert" className="mb-6 text-sm text-primary">{error}</p>}
      <div className="grid gap-px border border-border bg-border">
        {news.data?.map((article) => <article key={article.id} className="bg-background p-6 md:p-10">
          <p className="font-mono text-xs uppercase tracking-wider text-primary">{article.published_at ? new Date(article.published_at).toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" }) : "CodeStars update"}</p>
          <h2 className="mt-3 text-3xl font-medium">{article.title}</h2>
          <p className="mt-5 max-w-3xl whitespace-pre-wrap leading-relaxed text-muted-foreground">{article.body}</p>
          {article.attachment && <Button type="button" variant="outline" className="mt-6" disabled={busy !== null} onClick={() => void download(article.id)}><Download />{busy === article.id ? "Preparing download…" : `Download ${article.attachment.name}`}</Button>}
        </article>)}
      </div>
    </Section>
  </>;
}
