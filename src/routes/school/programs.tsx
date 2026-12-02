import { Link, createFileRoute } from "@tanstack/react-router";
import { Section } from "@/components/site/blocks";

import { Button } from "@/components/ui/button";
import { ArrowUpRight, Palette, Globe, Code, Boxes, GitBranch, Terminal, Wifi, Sparkles } from "lucide-react";
import { COURSES, formatLrd } from "@/lib/school";

const icons = [Palette, Globe, Code, Boxes, GitBranch, Terminal, Wifi, Sparkles];

export const Route = createFileRoute("/school/programs")({
  head: () => ({ meta: [{"title": "Programs \u2014 CodeStars School"}, {"name": "description", "content": "Explore eight official CodeStars School courses in design, programming, developer tools, wireless security and AI. LRD 500 per course."}, {"property": "og:title", "content": "Programs \u2014 CodeStars School"}, {"property": "og:description", "content": "Explore eight official CodeStars School courses in design, programming, developer tools, wireless security and AI. LRD 500 per course."}, {"property": "og:type", "content": "website"}, {"name": "twitter:card", "content": "summary_large_image"}] }),
  component: Page,
});

function Page() {
  return <>
    <section className="border-b border-border">
      <div className="mx-auto max-w-6xl px-5 py-8 md:py-16">
        <p className="font-mono text-xs uppercase tracking-widest text-primary">Eight official courses</p>
        <h1 className="mt-4 text-4xl font-medium leading-tight md:text-6xl">CodeStars School</h1>
        <p className="mt-4 max-w-2xl text-lg text-muted-foreground">Practical technology skills. Choose your next course and put it to work.</p>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <span className="font-mono text-sm">LRD 500 per course</span>
          <Button asChild variant="outline"><Link to="/school/financial-aid">Apply for Financial Aid <ArrowUpRight /></Link></Button>
        </div>
      </div>
    </section>
    <Section>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5">
        <h2 className="text-3xl">Course catalogue</h2>
        <p className="text-sm text-muted-foreground">Schedules and durations will be shared when confirmed.</p>
      </div>
      <div className="grid gap-5 md:grid-cols-2">
        {COURSES.map((course, index) => {
          const Icon = icons[index] ?? Code;
          return <article key={course.slug} className="flex min-w-0 flex-col rounded-md border border-border bg-card p-6 md:p-8">
            <div className="flex items-center justify-between"><Icon className="size-8 text-primary" strokeWidth={1.4} aria-hidden="true" /><span className="font-mono text-xs text-muted-foreground">{String(index + 1).padStart(2, "0")} / {course.category}</span></div>
            <h3 className="mt-6 text-2xl leading-tight">{course.title}</h3>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{course.description}</p>
            <h4 className="mt-6 font-mono text-xs uppercase text-muted-foreground">What you’ll learn</h4>
            <ul className="mt-3 list-inside list-disc space-y-2 text-sm">{course.learn.map((item) => <li key={item}>{item}</li>)}</ul>
            <p className="mt-5 text-sm leading-relaxed"><span className="font-medium">Practical outcome: </span>{course.outcome}</p>
            <div className="mt-auto pt-7"><div className="flex items-center justify-between gap-3 border-t border-border pt-5"><span className="font-mono text-sm">{formatLrd(course.feeLrd)}</span><Button asChild variant="outline"><Link to="/school/apply" search={{ course: course.slug }} aria-label={`Apply for ${course.title}`}>Apply <ArrowUpRight /></Link></Button></div></div>
          </article>;
        })}
      </div>
    </Section>
  </>;
}
