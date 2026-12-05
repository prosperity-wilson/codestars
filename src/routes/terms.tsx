import { createFileRoute } from "@tanstack/react-router";
import { PageHero, Section } from "@/components/site/blocks";
import { ORG } from "@/components/site/nav";

export const Route = createFileRoute("/terms")({
  head: () => ({ meta    : [
    { title: "Terms of Use — CodeStars" }, { name: "description", content: "Terms for using the CodeStars website, submitting applications, participating in courses and requesting financial aid." },
    { property: "og:title", content: "Terms of Use — CodeStars" }, { property: "og:description", content: "Terms for using the CodeStars website, submitting applications, participating in courses and requesting financial aid." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: TermsPage,
});

const sections = [
  ["Using this website", "Use this website lawfully and respectfully. Do not attempt to gain unauthorized access, interfere with its operation, upload malicious files, impersonate another person or submit information you have no right to share. Public content is provided for general information and may be updated, corrected or withdrawn."],
  ["Applications and submissions", "Provide accurate, complete and current information. Submitting a training, financial-aid, creative, partnership, contact or promotion form does not guarantee acceptance, publication, funding, a service agreement or a response within a particular time. CodeStars may request clarification and may decline incomplete, inaccurate, unsafe or unsuitable submissions. Promotion submissions appear publicly only after approval and publication."],
  ["Course participation", "Course registration is subject to review, available places and any participation instructions CodeStars provides. Learners must supply the required registration information and select from the official courses listed. Course dates, venues, instructors and durations are communicated only when established; this website does not imply unannounced schedules or certifications."],
  ["Participation and accommodation fee", "Where applicable, the approved participation/accommodation fee is LRD 500 per selected course. Any applicable fee and payment instructions will be communicated by CodeStars. This website does not currently process online payments. Requested financial aid is not a payment confirmation and does not itself establish an award."],
  ["Attendance and conduct", "Participants are expected to attend scheduled learning activities, respect instructors and other learners, follow safety and venue instructions, and use technology responsibly. Harassment, disruption, cheating, unauthorized access and misuse of systems or learning materials may result in removal from an activity or course."],
  ["Financial aid", "Applicants may request 20%, 50%, 80% or 100% assistance through the separate financial-aid form. The calculator is an estimate of the requested assistance and remaining payment, not an approved award. Higher requests, especially 80% and 100%, are more difficult to obtain because support is limited, but every application is considered on its information and supporting documents. CodeStars determines the final award after review and may approve a different amount or decline a request."],
  ["Cancellation and refunds", "CodeStars may cancel, postpone or change an activity when reasonably necessary and will communicate available alternatives. The LRD 500 participation/accommodation fee is generally non-refundable except where CodeStars expressly approves an exception. No refund is guaranteed merely because an applicant withdraws, misses sessions or requests aid. To request cancellation or ask about an exception, contact CodeStars before acting on an assumption."],
  ["Intellectual property and acceptable use", "CodeStars website text, branding and original materials may not be copied, sold, misrepresented or redistributed as your own without permission. Learners retain ownership of their original work, while any third-party software or materials remain subject to their own licenses. Authentic gallery photographs are published for CodeStars organizational communication; do not misuse them or imply endorsement by people shown."],
  ["Contact", `Questions about these terms, a course, cancellation or an application can be sent to ${ORG.email}. These terms do not create a guarantee of admission, financial aid, certification, employment or uninterrupted website availability.`],
];

export function TermsPage() {
  return <>
    <PageHero eyebrow="CodeStars / Legal" title="Terms of Use" intro="Conditions for using CodeStars services and participating in our programs. Last updated: 05 December 2026." />
    <Section><div className="max-w-3xl space-y-10">{sections.map(([title, body]) => <section key={title}><h2 className="text-2xl font-medium">{title}</h2><p className="mt-3 leading-relaxed text-muted-foreground">{body}</p></section>)}</div></Section>
  </>;
}
