import { createFileRoute } from "@tanstack/react-router";
import { PageHero, Section } from "@/components/site/blocks";
import { ORG } from "@/components/site/nav";

export const Route = createFileRoute("/privacy")({
  head: () => ({ meta: [
    { title: "Privacy Policy — CodeStars" }, { name: "description", content: "How CodeStars collects, uses, stores and protects personal information submitted through its website, applications and communications." },
    { property: "og:title", content: "Privacy Policy — CodeStars" }, { property: "og:description", content: "How CodeStars collects, uses, stores and protects personal information submitted through its website, applications and communications." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: PrivacyPage,
});

type Block =
  | { t: "p"; text: string }
  | { t: "sub"; text: string }
  | { t: "ul"; items: string[] }
  | { t: "contact"; lines: string[] };

const sections: { title: string; blocks: Block[] }[] = [
  {
    title: "1. Introduction",
    blocks: [
      { t: "p", text: "CodeStars is committed to respecting and protecting the privacy of everyone who interacts with our organization." },
      { t: "p", text: "This Privacy Policy explains how CodeStars collects, uses, stores and protects personal information when visitors use our website, apply for training, request services, submit partnership inquiries, participate in activities or subscribe to our communications." },
      { t: "p", text: "By using our website or submitting information to CodeStars, you acknowledge this policy." },
    ],
  },
  {
    title: "2. Information We Collect",
    blocks: [
      { t: "p", text: "Depending on how you interact with CodeStars, we may collect:" },
      { t: "sub", text: "Training applications" },
      { t: "ul", items: ["Full name and contact information.", "Educational background and relevant experience.", "Selected courses and application responses.", "Other information voluntarily provided during registration."] },
      { t: "sub", text: "Financial aid applications" },
      { t: "ul", items: ["Information provided to assess financial assistance requests.", "Supporting documents voluntarily submitted with an application.", "Selected courses and requested assistance."] },
      { t: "sub", text: "Creative and service inquiries" },
      { t: "ul", items: ["Name, email address and contact details.", "Project descriptions, requirements and supporting materials."] },
      { t: "sub", text: "Partnership and collaboration inquiries" },
      { t: "ul", items: ["Name and contact information.", "Organization or institution details.", "Proposed partnership activities and supporting information."] },
      { t: "sub", text: "Newsletter subscriptions" },
      { t: "ul", items: ["Email address.", "Subscription status and relevant subscription records."] },
      { t: "sub", text: "Website communications" },
      { t: "ul", items: ["Information voluntarily provided through contact forms and other communication channels."] },
      { t: "p", text: "We only request information relevant to the purpose of the particular submission." },
    ],
  },
  {
    title: "3. How We Use Your Information",
    blocks: [
      { t: "p", text: "CodeStars uses submitted information to:" },
      { t: "ul", items: [
        "Process and review training applications.",
        "Evaluate financial aid requests.",
        "Communicate application decisions and relevant updates.",
        "Respond to creative service and consultation inquiries.",
        "Evaluate partnership and collaboration proposals.",
        "Manage educational activities and organizational programmes.",
        "Send newsletters, announcements and other communications where you have subscribed or otherwise provided appropriate consent.",
        "Improve our services and website.",
        "Protect the organization, applicants and website from misuse.",
      ] },
      { t: "p", text: "We do not intentionally use application information for unrelated promotional purposes." },
    ],
  },
  {
    title: "4. Protection of Documents and Personal Information",
    blocks: [
      { t: "p", text: "Documents submitted with financial aid applications and other private submissions are treated as confidential." },
      { t: "p", text: "Access is restricted to authorized CodeStars administrators who need the information to perform their responsibilities." },
      { t: "p", text: "We use appropriate technical and organizational safeguards to protect submitted information against unauthorized access, disclosure, alteration or loss." },
      { t: "p", text: "No online storage or transmission method can guarantee absolute security. However, CodeStars takes reasonable steps to protect the information entrusted to us." },
    ],
  },
  {
    title: "5. Photographs, Videos and Publicity",
    blocks: [
      { t: "p", text: "CodeStars may take photographs or videos during training sessions, meetings, competitions, community activities and organizational events." },
      { t: "p", text: "We respect the privacy and choices of participants." },
      { t: "ul", items: [
        "Participation in a training programme or submission of an application does not automatically grant CodeStars permission to publish your photograph or video.",
        "Where identifiable photographs or videos are intended for public use, we will seek appropriate permission.",
        "Permission to participate in a programme and permission to appear in promotional material are separate matters.",
        "Participants may contact CodeStars to ask about the use of their photographs or videos.",
        "We will consider reasonable requests to remove or restrict the future use of identifiable photographs, subject to legitimate operational and legal requirements.",
      ] },
      { t: "p", text: "For participants under 18, appropriate parent or guardian permission will be obtained where required." },
    ],
  },
  {
    title: "6. Newsletter and Communications",
    blocks: [
      { t: "p", text: "Visitors may voluntarily subscribe to receive CodeStars newsletters, programme announcements, opportunities, organizational updates and other relevant communications." },
      { t: "p", text: "By subscribing, you consent to receive communications covered by the subscription." },
      { t: "p", text: "You may unsubscribe at any time through the unsubscribe option provided in our communications or by contacting CodeStars." },
      { t: "p", text: "Unsubscribing will stop future newsletter communications, although limited records may be retained to respect your preference and maintain appropriate subscription records." },
      { t: "p", text: "Submitting a training application, financial aid application, partnership inquiry or contact form does not automatically subscribe you to the newsletter." },
    ],
  },
  {
    title: "7. Sharing of Information",
    blocks: [
      { t: "p", text: "CodeStars does not sell personal information." },
      { t: "p", text: "Personal information is not shared with unrelated organizations for their independent marketing purposes." },
      { t: "p", text: "Information may be accessed by authorized CodeStars personnel or appropriate service providers where necessary to operate our website, manage applications, maintain secure records or provide requested services." },
      { t: "p", text: "We may also disclose information where required by applicable law or where necessary to protect legitimate rights and safety." },
      { t: "sub", text: "Website analytics and technical services" },
      { t: "p", text: "We record clicks and other actions for every visitor, unless your browser sends a Global Privacy Control signal. Our website analytics records pages visited, where visitors came from, their country, browser, operating system and device type, how long they stay, how fast pages load, clicks and errors. It uses no cookies, stores nothing on your device, doesn't keep IP addresses and doesn't identify you. Detailed data is kept for 90 days and daily summaries for a year. Lovable collects this data for us. Lovable's privacy policy explains how it handles it." },
      { t: "p", text: "We count basic visit statistics for every visitor: pages visited, time on page, page speed and errors. This uses no cookies and doesn't identify you." },
      { t: "p", text: "Our hosting provider sets one strictly necessary cookie. It makes sure every page you load comes from the same version of the site. It holds no information about you and expires within 7 days." },
      { t: "p", text: "Supabase processes application records, newsletter records, private documents and faculty sign-in information for us. Faculty sign-in sessions are saved in the browser to keep authorized administrators signed in. We load font files from Google Fonts, whose servers receive the technical request needed to deliver those files." },
    ],
  },
  {
    title: "8. Data Retention",
    blocks: [
      { t: "p", text: "CodeStars retains personal information only for as long as reasonably necessary for the purpose for which it was collected, including application administration, organizational records, security and legitimate operational requirements." },
      { t: "p", text: "When information is no longer required, reasonable steps will be taken to securely delete it or remove identifying details, subject to applicable recordkeeping obligations." },
    ],
  },
  {
    title: "9. Your Privacy Rights",
    blocks: [
      { t: "p", text: "You may contact CodeStars to:" },
      { t: "ul", items: [
        "Request information about personal data you have submitted.",
        "Request correction of inaccurate information.",
        "Ask questions about how your information is used.",
        "Request deletion of information where appropriate.",
        "Withdraw newsletter consent.",
        "Raise concerns about the use of your photographs or videos.",
      ] },
      { t: "p", text: "Some information may need to be retained where there is a legitimate operational or legal reason to do so." },
    ],
  },
  {
    title: "10. External Websites",
    blocks: [
      { t: "p", text: "Our website may contain links to external websites and services." },
      { t: "p", text: "CodeStars is not responsible for the privacy practices or content of external websites. Visitors should review the privacy policies of those services before submitting personal information to them." },
    ],
  },
  {
    title: "11. Changes to This Policy",
    blocks: [
      { t: "p", text: "CodeStars may update this Privacy Policy when its services, activities or privacy practices change." },
      { t: "p", text: "The latest version will be published on this page, together with its effective date." },
    ],
  },
  {
    title: "12. Contact Us",
    blocks: [
      { t: "p", text: "For questions, requests or concerns regarding this Privacy Policy, contact:" },
      { t: "contact", lines: ["CodeStars", `Email: ${ORG.email}`, `Location: ${ORG.location}`] },
      { t: "p", text: "Our Commitment: Your information deserves responsible handling. We are committed to treating the personal information entrusted to CodeStars with care, respect and appropriate confidentiality." },
    ],
  },
];

function BlockView({ block }: { block: Block }) {
  if (block.t === "p") {
    const linkText = "Lovable's privacy policy";
    const parts = block.text.split(linkText);
    return <p className="mt-3 leading-relaxed text-muted-foreground">{parts.length === 2 ? <>{parts[0]}<a href="https://lovable.dev/privacy" target="_blank" rel="noreferrer" className="text-primary underline">{linkText}</a>{parts[1]}</> : block.text}</p>;
  }
  if (block.t === "sub") return <h3 className="mt-6 text-base font-medium">{block.text}</h3>;
  if (block.t === "ul") return (
    <ul className="mt-3 list-disc space-y-2 pl-5 text-muted-foreground">
      {block.items.map((item) => <li key={item} className="leading-relaxed">{item}</li>)}
    </ul>
  );
  return (
    <div className="mt-4 space-y-3 text-muted-foreground">
      {block.lines.map((line) => (
        <p key={line} className="leading-relaxed">
          {line.startsWith("Email: ") ? (
            <>Email: <a className="text-primary underline" href={`mailto:${line.slice(7)}`}>{line.slice(7)}</a></>
          ) : line}
        </p>
      ))}
    </div>
  );
}

function PrivacyPage() {
  return <>
    <PageHero eyebrow="" title="CODESTARS PRIVACY POLICY" intro="Effective Date: December 6, 2026" />
    <Section>
      <div className="max-w-3xl space-y-10">
        {sections.map((section) => (
          <section key={section.title}>
            <h2 className="text-2xl font-medium">{section.title}</h2>
            {section.blocks.map((block, i) => <BlockView key={`${section.title}-${i}`} block={block} />)}
          </section>
        ))}
      </div>
    </Section>
  </>;
}
