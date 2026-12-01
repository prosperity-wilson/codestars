import { useState } from "react";
import { SubmitForm } from "./blocks";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { ASSISTANCE_LEVELS, COURSES, calculateAid, formatLrd } from "@/lib/school";

export function FinancialAidForm() {
  const [selected, setSelected] = useState<string[]>([]);
  const [percentage, setPercentage] = useState(20);
  const estimate = calculateAid(selected, percentage);
  return <SubmitForm documents table="financial_aid_applications" submitLabel="Submit aid request"
    successMessage="Your financial-aid request has been received privately. CodeStars will review your request and supporting information before deciding the final award."
    fields={[
      { name: "name", label: "Full name", required: true },
      { name: "email", label: "Email", type: "email", required: true },
      { name: "phone", label: "Phone", type: "tel", required: true },
      { name: "county", label: "County / community" },
      { name: "circumstances", label: "Your financial circumstances", type: "textarea", required: true },
      { name: "motivation", label: "Why do you want to study these courses?", type: "textarea", required: true },
    ]}
    toRow={(v) => {
      if (!selected.length) throw new Error("Select at least one course for financial aid.");
      const values = calculateAid(selected, percentage);
      return { full_name: v["name"] ?? "", email: v["email"] ?? "", phone: v["phone"] ?? "", county: v["county"] ?? "", household_situation: v["circumstances"] ?? "", essay: v["motivation"] ?? "", selected_course_slugs: selected, requested_assistance_percent: percentage, total_course_fees_lrd: values.total, amount_requested_lrd: values.assistance, estimated_payment_lrd: values.payment };
    }}>
    <fieldset className="min-w-0 border-t border-border pt-6">
      <legend className="pr-3 text-lg font-medium">Courses to study</legend>
      <div className="grid gap-2 sm:grid-cols-2">
        {COURSES.map((course) => <label key={course.slug} className={`flex cursor-pointer items-start gap-3 rounded-md border p-3 text-sm ${selected.includes(course.slug) ? "border-primary bg-muted" : "border-border bg-card"}`}>
          <Checkbox className="mt-1" checked={selected.includes(course.slug)} onCheckedChange={(checked) => setSelected((prev) => checked === true ? [...prev, course.slug] : prev.filter((slug) => slug !== course.slug))} />
          <span className="min-w-0"><span className="block font-medium">{course.title}</span><span className="mt-1 block font-mono text-xs text-muted-foreground">{formatLrd(course.feeLrd)}</span></span>
        </label>)}
      </div>
    </fieldset>
    <fieldset className="min-w-0 border-t border-border pt-6">
      <legend className="pr-3 text-lg font-medium">Requested assistance</legend>
      <RadioGroup value={String(percentage)} onValueChange={(value) => setPercentage(Number(value))} aria-label="Requested assistance percentage" className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {ASSISTANCE_LEVELS.map((level) => <label key={level} className={`flex cursor-pointer items-center gap-2 rounded-md border p-3 ${percentage === level ? "border-primary bg-muted" : "border-border bg-card"}`}><RadioGroupItem value={String(level)} aria-label={`${level}% assistance`} /><span className="font-mono text-sm">{level}%</span></label>)}
      </RadioGroup>
      <p className="mt-4 border-l-2 border-primary pl-4 text-sm leading-relaxed text-muted-foreground">Please note: Higher financial assistance requests, especially 80% and 100%, are more difficult to obtain because of limited available support. However, they are achievable. Every application will be considered based on the information and supporting documents provided. The final assistance amount is determined by CodeStars after review.</p>
    </fieldset>
    <section aria-label="Requested assistance estimate" aria-live="polite" aria-atomic="true" className="border-y border-border py-6">
      <h3 className="text-2xl">Your requested-assistance estimate</h3>
      <ul className="mt-3 space-y-1 text-sm text-muted-foreground">{COURSES.filter((course) => selected.includes(course.slug)).map((course) => <li key={course.slug}>{course.title}</li>)}</ul>
      {!selected.length && <p className="mt-3 text-sm text-muted-foreground">No courses selected.</p>}
      <dl className="mt-5 space-y-3 text-sm">
        <div className="flex flex-wrap justify-between gap-2"><dt>Original total cost</dt><dd data-testid="aid-total" className="font-mono">{formatLrd(estimate.total)}</dd></div>
        <div className="flex flex-wrap justify-between gap-2"><dt>Requested financial aid</dt><dd className="font-mono">{percentage}%</dd></div>
        <div className="flex flex-wrap justify-between gap-2"><dt>Estimated assistance</dt><dd data-testid="aid-assistance" className="font-mono">{formatLrd(estimate.assistance)}</dd></div>
        <div className="flex flex-wrap justify-between gap-2 border-t border-border pt-4 text-lg font-medium"><dt>Estimated applicant payment</dt><dd data-testid="aid-payment" className="font-mono text-primary">{formatLrd(estimate.payment)}</dd></div>
      </dl>
      <p className="mt-4 text-sm text-muted-foreground">This is an estimate of your request, not an approved award. CodeStars determines the final assistance amount after review.</p>
    </section>
  </SubmitForm>;
}