import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { PageHero, Section, Notice } from "@/components/site/blocks";
import { getPublishedGallery } from "@/lib/public-content.functions";

export const Route = createFileRoute("/gallery")({
  head: () => ({ meta: [
    { title: "Gallery — CodeStars" },
    { name: "description", content: "Authentic photographs from CodeStars activities, training, workshops and community engagements in Liberia." },
    { property: "og:title", content: "Gallery — CodeStars" },
    { property: "og:description", content: "Authentic photographs from CodeStars activities, training, workshops and community engagements in Liberia." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: GalleryPage,
});

function GalleryPage() {
  const gallery = useQuery({ queryKey: ["public-gallery"], queryFn: () => getPublishedGallery(), refetchInterval: 5 * 60_000 });
  return <>
    <PageHero eyebrow="CodeStars / Gallery" title="Our work, in the moments that matter." intro="Authentic photographs from CodeStars activities, meetings, training cohorts, workshops and community engagements." />
    <Section>
      {gallery.isLoading && <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{[0, 1, 2].map((item) => <div key={item} className="aspect-[4/3] animate-pulse bg-muted" />)}</div>}
      {gallery.isError && <p role="alert" className="text-sm text-primary">The gallery couldn't be loaded. Please try again shortly.</p>}
      {gallery.data?.length === 0 && <Notice><strong>No photographs have been published yet.</strong><br />Authentic CodeStars activity photos will appear here after faculty review and publication. We do not use generated images as event photographs.</Notice>}
      {gallery.data && gallery.data.length > 0 && <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {gallery.data.map((photo) => <figure key={photo.id} className="group overflow-hidden border border-border bg-card">
          <div className="aspect-[4/3] overflow-hidden bg-muted"><img src={photo.url} alt={photo.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" /></div>
          <figcaption className="p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-wider text-muted-foreground"><span>{new Date(`${photo.activity_date}T00:00:00`).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" })}</span>{photo.album && <span>{photo.album}</span>}</div>
            <h2 className="mt-3 text-xl font-medium">{photo.title}</h2>
            {photo.caption && <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{photo.caption}</p>}
          </figcaption>
        </figure>)}
      </div>}
    </Section>
  </>;
}
