import { createFileRoute } from "@tanstack/react-router";
import { PageHero, Section } from "@/components/site/blocks";
import { SubmitForm, CTA } from "@/components/site/blocks";
import { COURSES, trainingApplicationRow } from "@/lib/school";

export const Route = createFileRoute("/school/apply")({
  validateSearch: (s: Record<string, unknown>): { course?: string } => typeof s["course"] === "string" && COURSES.some((c) => c.slug === s["course"]) ? { course: s["course"] } : {},
  head: () => ({ meta: [{"title": "Apply \u2014 CodeStars School"}, {"name": "description", "content": "Apply or register interest for a CodeStars School program."}, {"property": "og:title", "content": "Apply \u2014 CodeStars School"}, {"property": "og:description", "content": "Apply or register interest for a CodeStars School program."}, {"property": "og:type", "content": "website"}, {"name": "twitter:card", "content": "summary_large_image"}] }),
  component: Page,
});

function Page() {
  const { course: slug } = Route.useSearch();
  const course = COURSES.find((item) => item.slug === slug);
  return <>
    <PageHero eyebrow="School / Apply" title="Apply to CodeStars School" intro="Register for one or more courses below. Participation is LRD 500 per course; we will contact you with confirmed cohort details." />
    <Section>
      <SubmitForm key={slug ?? "registration"} table="training_applications" submitLabel="Send application" successMessage="Your application has been received. We will contact you by email." toRow={trainingApplicationRow} fields={[
        {name:"name",label:"Full name",required:true},
        {name:"email",label:"Email",type:"email",required:true},
        {name:"phone",label:"Phone",type:"tel",required:true},
        {name:"county",label:"County / community"},
        {name:"program",label:"Courses (choose one or more)",type:"checkboxes",options:COURSES.map((item) => item.title),required:true,...(course ? {defaultValue:course.title} : {})},
        {name:"why",label:"Why do you want to join?",type:"textarea",required:true}
      ]} />
      <div className="mt-10 border-t border-border pt-6"><CTA to="/school/financial-aid" variant="outline">Apply for Financial Aid</CTA></div>
    </Section>
  </>;
}
