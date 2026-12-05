import { createFileRoute } from "@tanstack/react-router";
import { PageHero, Section } from "@/components/site/blocks";
import { ORG } from "@/components/site/nav";

export const Route = createFileRoute("/privacy")({
  head: () => ({ meta: [
    { title: "Privacy Policy — CodeStars" }, { name: "description", content: "How CodeStars collects, uses, protects and retains website, application and newsletter information." },
    { property: "og:title", content: "Privacy Policy — CodeStars" }, { property: "og:description", content: "How CodeStars collects, uses, protects and retains website, application and newsletter information." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: PrivacyPage,
});

const sections = [
  ["Information we collect", "We collect the information you choose to provide through contact, creative, training, financial-aid, promotion and partnership forms. This can include your name, email address, phone number, county or community, organization, course selections, motivations and the contents of your messages. Financial-aid applications may also include household circumstances and supporting documents. Newsletter subscribers provide an email address and consent record. Faculty accounts use sign-in credentials managed through our authentication service."],
  ["Why we use it", "We use submitted information to respond to inquiries, review and administer applications, organize course participation, assess financial-aid requests, moderate promotions, manage partnerships, maintain administrative records and keep our services secure. We use newsletter information only to maintain your subscription preference and, when distribution becomes active, send the updates you consented to receive. Submitting another form never automatically subscribes you to the newsletter."],
  ["Financial-aid documents", "Supporting documents are stored in private storage, not in a public photo or download folder. Applicants may upload permitted PDF, JPG or PNG files within the limits shown on the form. Only authorized CodeStars administrators can request short-lived links to view or download them. Do not upload passwords, payment-card details or documents you do not have permission to share."],
  ["Who can access information", "Authorized CodeStars faculty and administrators can access submissions only for legitimate review and organizational work. Financial-aid information is restricted to authorized administrators. Our service providers process information for us: Supabase provides authentication, database and private file storage; Lovable provides hosting and the visitor analytics described below. Published gallery photographs, news articles and attachments are visible to website visitors, but drafts and unpublished items remain restricted."],
  ["Retention", "We keep submissions, administrative activity and related records for as long as reasonably needed for the purpose collected, organizational recordkeeping, dispute resolution, security and any applicable legal obligations. Financial-aid documents may be retained while an application and any resulting participation are administered and for a reasonable review period afterward. Newsletter records are kept while a subscription is active and afterward as needed to respect an unsubscribe request. Gallery and news materials may remain published or archived until CodeStars removes them. Retention periods can vary, so this policy does not promise automatic deletion on a fixed date."],
  ["Your choices and contacting us", `To ask about, correct or request deletion of your information, or to ask about a financial-aid document, email ${ORG.email}. We may need enough information to locate the relevant submission and protect it from unauthorized disclosure. Newsletter subscribers can use the unsubscribe page linked in the website footer. Unsubscribing stops future newsletter distribution to that address when distribution is active; it does not delete separate course, aid or contact records.`],
];

export function PrivacyPage() {
  return <>
    <PageHero eyebrow="CodeStars / Legal" title="Privacy Policy" intro="How CodeStars handles information submitted through this website. Last updated: 05 December 2026." />
    <Section>
      <div className="max-w-3xl space-y-10">
        {sections.map(([title, body]) => <section key={title}><h2 className="text-2xl font-medium">{title}</h2><p className="mt-3 leading-relaxed text-muted-foreground">{body}</p></section>)}
        <section><h2 className="text-2xl font-medium">Newsletter subscriptions</h2><p className="mt-3 leading-relaxed text-muted-foreground">Subscription requires a separate email form and explicit consent. Duplicate subscriptions are prevented by keeping one record per normalized email address. You can unsubscribe through the public unsubscribe page. Email distribution is not currently active; no subscription confirmation or newsletter delivery is claimed until a suitable provider is configured.</p></section>
        <section><h2 className="text-2xl font-medium">Visitor analytics and clicks</h2><p className="mt-3 leading-relaxed text-muted-foreground">We record clicks and other actions for every visitor, unless your browser sends a Global Privacy Control signal. Lovable's analytics records pages visited, where visitors came from, their country, browser, operating system and device type, how long they stay, how fast pages load, clicks and errors. Detailed data is kept for 90 days and daily summaries for a year. Lovable collects this data for us. <a href="https://lovable.dev/privacy" target="_blank" rel="noreferrer" className="text-primary underline">Lovable's privacy policy</a> explains how it handles it.</p><p className="mt-3 leading-relaxed text-muted-foreground">We count basic visit statistics for every visitor: pages visited, time on page, page speed and errors. This uses no cookies, stores nothing on your device, doesn't keep IP addresses and doesn't identify you. Our hosting provider sets one strictly necessary cookie. It makes sure every page you load comes from the same version of the site. It holds no information about you and expires within 7 days.</p></section>
        <section><h2 className="h2 text-2xl font-medium">Other technical services</h2><p className="mt-3 leading-relaxed text-muted-foreground">We load font files from Google Fonts, whose servers receive the technical request needed to deliver those files. Faculty sign-in sessions are kept in the browser so authorized administrators can access the protected dashboard. We do not use advertising pixels on this website. You can contact us at <a className="text-primary underline" href={`mailto:${ORG.email}`}>{ORG.email}</a> about any privacy question.</p></section>
      </div>
    </Section>
  </>;
}
