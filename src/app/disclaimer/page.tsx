import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { PageMotion } from "@/components/PageMotion";
import styles from "./Disclaimer.module.css";

const description = "Everything described on this site is at a research or preclinical stage. This page sets out plainly what that does and does not mean.";
export const metadata: Metadata = { title: "Disclaimer | exRNA Therapeutics", description };

const sections = [
  {
    id: "stage", title: "Research and preclinical stage",
    content: <p>The work described on this website is research. It has not resulted in an approved product, and nothing here should be read as describing one. Research-stage findings are provisional by nature: they may not replicate, and they may be revised or set aside as further work is done.</p>,
  },
  {
    id: "medical-advice", title: "No medical claims and no medical advice",
    content: <p>Nothing on this site is a claim about the treatment, prevention, diagnosis or management of any disease or condition, and nothing on it is medical advice. If you have a health concern, consult a qualified healthcare professional. Do not use anything on this site as a basis for a decision about your health or the health of anyone else.</p>,
  },
  {
    id: "outcomes", title: "No comparative or outcome claims",
    content: <p>We make no claims about the performance of our research relative to any other approach, product or organization, and we make no claims about outcomes. Where our pages describe a research interest or a capability, that is a description of what we study and how we work, not an assertion of any result.</p>,
  },
  {
    id: "regulatory", title: "No regulatory representation",
    content: <p>Nothing on this site states or implies that any regulatory application has been made, granted, reviewed or endorsed by any authority in any jurisdiction. No content here has been evaluated by a medicines regulator.</p>,
  },
  {
    id: "scope", title: "Scope of what we publish",
    content: <p>Our public description of the research is deliberately high level. This site does not disclose molecular candidates, sequences, targets, biological materials, designs, methods, conditions, study designs or results, and the absence of that detail is a deliberate editorial decision rather than an oversight. Enquiries asking for it will be declined.</p>,
  },
  {
    id: "offer", title: "Not an offer",
    content: <p>Nothing on this site is an offer or a solicitation to buy or sell any security or interest in exRNA Therapeutics, an offer of employment, or a commercial commitment of any kind.</p>,
  },
  {
    id: "forward-looking", title: "Forward-looking statements",
    content: <p>Some statements on this site describe intentions, plans or expectations about future research. These reflect our view at the time of writing and depend on circumstances that may change. They are not promises, and we assume no obligation to update them.</p>,
  },
  {
    id: "accuracy", title: "Accuracy",
    content: <p>Content on this site may become out of date as research moves on. If you find something that appears inaccurate, please tell us at <a href="mailto:admin@exrna.com">admin@exrna.com</a> so we can correct it.</p>,
  },
  {
    id: "related", title: "Related documents",
    content: <p>This disclaimer should be read together with our <a href="/terms">terms of use</a> and our <a href="/privacy">privacy notice</a>.</p>,
  },
];

export default function DisclaimerPage() {
  return (
    <main>
      <PageHero heading="Disclaimer" description={description}
        backgroundImage="/disclaimer-hero.webp" imagePosition="75% 50%"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Disclaimer" }]} />
      <div className={styles.notice}>
        <p className={styles.date}>Last updated <time dateTime="2026-08-17">17 August 2026</time></p>
        <div className={styles.layout}>
          <nav aria-label="Disclaimer sections" className={styles.index}>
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
