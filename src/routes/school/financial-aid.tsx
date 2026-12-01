import { createFileRoute } from "@tanstack/react-router";
import { PageHero, Section } from "@/components/site/blocks";
import { FinancialAidForm } from "@/components/site/FinancialAidForm";

export const Route = createFileRoute("/school/financial-aid")({
  head: () => ({ meta: [{"title": "Financial aid \u2014 CodeStars School"}, {"name": "description", "content": "Apply separately for CodeStars School financial aid, select courses and estimate your requested assistance in LRD."}, {"property": "og:title", "content": "Financial aid \u2014 CodeStars School"}, {"property": "og:description", "content": "Apply separately for CodeStars School financial aid, select courses and estimate your requested assistance in LRD."}, {"property": "og:type", "content": "website"}, {"name": "twitter:card", "content": "summary_large_image"}] }),
  component: Page,
});

function Page() {
  return <>
    <PageHero eyebrow="CodeStars School / Financial aid" title="A fair chance to learn." intro="Request support for one or more courses. Tell us what you need; every application receives individual consideration." />
    <Section kicker="Separate financial aid application" title="Request financial aid">
      <p className="mb-8 max-w-2xl text-sm text-muted-foreground">Your application and supporting documents are private. Only authorized CodeStars administrators can review them.</p>
      <FinancialAidForm />
    </Section>
  </>;
}
