import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { PageMotion } from "@/components/PageMotion";
import styles from "./Terms.module.css";

const description = "These terms govern your use of this website. By using the site, you accept them.";
export const metadata: Metadata = { title: "Terms of use | exRNA Therapeutics", description };

const sections = [
  {
    id: "about", title: "About this site",
    content: <p>This website is published by exRNA Therapeutics at <a href="https://www.exrna.com">https://www.exrna.com</a>. It exists to describe the company and its research interests at a general level. It is informational only.</p>,
  },
  {
    id: "permitted-use", title: "Permitted use",
    content: <>
      <p>You may read, print and share the pages of this site for personal, academic or professional reference, provided you do not alter the content and you attribute it to exRNA Therapeutics. You may not:</p>
      <ul>
        <li>Present this material as your own, or remove attribution from it</li>
        <li>Use it commercially without our written permission</li>
        <li>Copy the site systematically, including by automated scraping, in a way that burdens the service</li>
        <li>Attempt to gain unauthorized access to the site or its hosting infrastructure</li>
        <li>Use the site in a way that breaks any applicable law</li>
      </ul>
    </>,
  },
  {
    id: "intellectual-property", title: "Intellectual property",
    content: <p>The text, design, layout, code and original graphics on this site are owned by exRNA Therapeutics or used with permission, and are protected by copyright and other applicable rights. The company name and mark are ours. Nothing on this site grants you a licence to any intellectual property beyond the permitted use described above.</p>,
  },
  {
    id: "accuracy", title: "Accuracy and availability",
    content: <p>We take care to describe our work accurately at the time of publication. Research moves, and pages may become out of date between reviews. We make no commitment that the site will be available without interruption, or that it is free of error, and we may change or withdraw any part of it without notice.</p>,
  },
  {
    id: "advice", title: "Not advice, not an offer",
    content: <p>Nothing on this site is medical, scientific, investment, legal or professional advice, and nothing on it is an offer, a solicitation or a commitment of any kind. Please read our <a href="/disclaimer">disclaimer</a>, which forms part of these terms.</p>,
  },
  {
    id: "links", title: "Links to other sites",
    content: <p>If this site links to a resource we do not control, that link is provided for convenience only. We are not responsible for the content, accuracy or practices of any external site, and a link is not an endorsement.</p>,
  },
  {
    id: "liability", title: "Limitation of liability",
    content: <p>To the fullest extent permitted by law, exRNA Therapeutics is not liable for any loss or damage arising from your use of, or reliance on, this website or its content. Nothing in these terms limits any liability that cannot be limited under applicable law.</p>,
  },
  {
    id: "privacy", title: "Privacy",
    content: <p>Our handling of personal information is described in the <a href="/privacy">privacy notice</a>. This site uses no analytics, no trackers and no non-essential cookies.</p>,
  },
  {
    id: "governing-law", title: "Governing law",
    content: <p>These terms are governed by the laws of India, and the courts of Bihar, India have exclusive jurisdiction over any dispute arising from them or from your use of this site.</p>,
  },
  {
    id: "changes", title: "Changes",
    content: <p>We may revise these terms from time to time. The version published on this page, with the date shown above, is the one in force.</p>,
  },
  {
    id: "contact", title: "Contact",
    content: <p>Questions about these terms can be sent to <a href="mailto:admin@exrna.com">admin@exrna.com</a>.</p>,
  },
];

export default function TermsPage() {
  return (
    <main>
      <PageHero heading="Terms of use" description={description}
        backgroundImage="/terms-hero.webp" imagePosition="75% 50%"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Terms of use" }]} />
      <div className={styles.notice}>
        <p className={styles.date}>Last updated <time dateTime="2026-08-17">17 August 2026</time></p>
        <div className={styles.layout}>
          <nav aria-label="Terms of use sections" className={styles.index}>
            <h2>On this page</h2>
            {sections.map(({id, title}) => <a key={id} href={"#" + id}>{title}</a>)}
          </nav>
          <PageMotion>
            {sections.map(({id, title, content}) => (
              <section key={id} id={id} className={styles.topic} aria-labelledby={id + "-title"}>
                <h2 id={id + "-title"} data-reveal="0">{title}</h2>
                {content}
              </section>
            ))}
          </PageMotion>
        </div>
      </div>
    </main>
  );
}
