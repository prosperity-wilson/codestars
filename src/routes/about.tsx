import { createFileRoute } from "@tanstack/react-router";
import founderPortrait from "@/assets/founder_portrait.png.asset.json";
import { PageHero, Section, Grid, CTA, Notice } from "@/components/site/blocks";

export const Route = createFileRoute("/about")({
  head: () => ({ meta: [{"title": "About CodeStars \u2014 Mission and vision"}, {"name": "description", "content": "Learn about CodeStars, a Liberian technology, creativity and innovation organization, and its mission and vision."}, {"property": "og:title", "content": "About CodeStars \u2014 Mission and vision"}, {"property": "og:description", "content": "Learn about CodeStars, a Liberian technology, creativity and innovation organization, and its mission and vision."}, {"property": "og:type", "content": "website"}, {"name": "twitter:card", "content": "summary_large_image"}] }),
  component: Page,
});

function Page() {
  return (
<>
<PageHero eyebrow="About" title="Built in Paynesville, for a digitally empowered Liberia." intro="CodeStars brings together creative services, practical education and community work under one organization." />
<Section kicker="Mission" title="Empower individuals, businesses and communities through accessible technology education, creative digital solutions and innovation-driven opportunities."><span /></Section>
<Section dark kicker="Vision"><p className="max-w-4xl font-display text-3xl md:text-4xl">Contribute to a digitally empowered Liberia through technology, talent, innovation and collaboration.</p></Section>
<Section kicker="How we work" title="Three divisions">
  <Grid items={[{title:"CodeStars Creative",body:"Digital services and creative technology solutions."},{title:"CodeStars School",body:"Practical technology education."},{title:"CodeStars Impact",body:"Technology promotion, partnerships and community development."}]} />
</Section>
<Section kicker="Founder">
  <div className="grid gap-10 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-16">
    <div className="min-w-0">
      <img src={founderPortrait.url} alt="Portrait of Prosper W. Wilson, Founder and Executive Lead of CodeStars, wearing a dark suit and white shirt" width={1122} height={1402} loading="lazy" className="aspect-[4/5] w-full max-w-sm rounded-sm object-cover object-top" />
      <div className="mt-6 border-t-2 border-primary pt-6">
      <h2 className="text-3xl font-medium md:text-4xl">Prosper W. Wilson</h2>
      <p className="mt-3 font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">Founder &amp; Executive Lead, CodeStars</p>
      </div>
    </div>
    <div className="min-w-0 space-y-5 text-lg leading-relaxed text-muted-foreground">
      <p className="font-display text-2xl leading-snug text-foreground md:text-3xl">Prosper W. Wilson is the Founder and Executive Lead of CodeStars, an initiative established to help advance technology education, creativity, and innovation in Liberia.</p>
      <p>Driven by a vision of a more digitally empowered Liberia, he is working with a growing team to create opportunities for young people to explore technology, develop practical digital skills, and contribute to the country's technological future.</p>
      <p>Through CodeStars, he hopes to make technology education more accessible while encouraging young Liberians to become creators, problem-solvers, and innovators.</p>
    </div>
  </div>
</Section>
</>
  );
}
