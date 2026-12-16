import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { PageMotion } from "@/components/PageMotion";
import { ResearchCTA } from "@/components/home/ResearchCTA";
import styles from "./Careers.module.css";

const title = "Careers in interdisciplinary research";
const description = "We welcome expressions of interest from researchers whose experience aligns with our work. Open positions will be listed here when available.";
const email = "mailto:admin@exrna.com?subject=Expression%20of%20interest";

export const metadata: Metadata = { title, description };

const fields = [
  ["Molecular and nucleic-acid research", "Experience with nucleic-acid molecular research, and with the relationship between sequence, structure and molecular behaviour."],
  ["Computational biology and data analysis", "Experience across sequence data, structural reasoning and reproducible analysis code."],
  ["Microbiology", "Experience with microbial systems and their molecular outputs."],
  ["Analytical and characterization science", "Experience in analytical measurement, controls, and the limits of an instrument or method."],
  ["Research operations and documentation", "Experience in research records, planning, quality practice and scientific documentation."],
];

export default function CareersPage() {
  return (
    <main>
      <PageHero
        heading={title}
        description={description}
        backgroundImage="/careers-hero.webp"
        imagePosition="73% 42%"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Careers" }]}
      />
      <PageMotion>
        <div className={styles.content}>
          <section className={styles.split} aria-labelledby="expressions">
            <div>
              <h2 id="expressions" data-reveal="0">Expressions of interest</h2>
              <p data-reveal="50">Our research spans nucleic-acid structure, oligonucleotide systems and microbial biology, supported by computational, molecular, cell-based and preclinical capabilities. Work regularly crosses between those areas.</p>
              <p data-reveal="100">If your experience aligns with that work, write to us with a short note about your background and the kind of problem you would like to work on, and attach a CV if you have one to hand.</p>
              <p data-reveal="150">Please do not include confidential information belonging to a current or former employer.</p>
            </div>
            <aside id="open-positions" className={styles.positions} aria-labelledby="positions-title">
              <h3 id="positions-title">Open positions</h3>
              <p>There are no positions listed at present. Open positions will be published on this page when available.</p>
              <p>Expressions of interest are welcome at any time, whether or not a position is listed.</p>
              <a className={styles.email} href={email}>Email an expression of interest</a>
              <p className={styles.notice}>We will never ask for a payment, a deposit or financial details as part of an application. Any vacancy we open will be published on this page.</p>
            </aside>
          </section>
          <section className={styles.areas} aria-labelledby="fields">
            <header>
              <p className={styles.label} data-reveal="0">Fields of interest</p>
              <h2 id="fields" data-reveal="50">Areas where experience is relevant</h2>
              <p data-reveal="100">Broad fields that overlap with our research. These are indicative rather than exhaustive.</p>
            </header>
            <div className={styles.fieldGrid}>
              {fields.map(([heading, text], index) => (
                <article key={heading} data-reveal={String((index % 3) * 55)}>
                  <h3>{heading}</h3>
                  <p>{text}</p>
                </article>
              ))}
            </div>
          </section>
        </div>
      </PageMotion>
      <ResearchCTA
        label="Get in touch"
        heading="Tell us what you want to work on"
        description="A short, specific note is more useful to us than a long general one."
        actions={[
          { label: "Write to us", href: email },
          { label: "Read our science", href: "https://exrna.com/science.html" },
        ]}
      />
    </main>
  );
}
