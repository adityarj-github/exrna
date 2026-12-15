import { PageMotion } from "@/components/PageMotion";
import styles from "./CapabilityPrinciples.module.css";

const principles = [
  {
    title: "Research and preclinical stage",
    image: "stage",
    text: "All work described publicly is at a research or preclinical stage. We do not describe clinical activity, approved products or regulatory outcomes.",
  },
  {
    title: "No therapeutic or comparative claims",
    image: "claims",
    text: "Our public materials make no claim of therapeutic benefit, no comparison to any other approach or product, and no assertion about outcomes.",
  },
  {
    title: "Deliberate disclosure",
    image: "disclosure",
    text: "We describe our areas of research at a high level. Research-stage detail, including molecular designs, materials, methods and results, is not published.",
  },
  {
    title: "Careful language",
    image: "language",
    text: "We aim to be precise about what is established and what is not. Where a question is unresolved, we describe it as unresolved.",
  },
];

export function CapabilityPrinciples() {
  return (
    <section className={styles.section} aria-labelledby="capability-principles">
      <PageMotion>
        <h2 id="capability-principles" data-reveal="0">How we describe this work</h2>
        <p className={styles.intro} data-reveal="60">
          The same principles govern how every capability above is described publicly.
        </p>
        <div className={styles.grid}>
          {principles.map(({ title, text, image }, index) => (
            <article key={image} className={styles.card} data-reveal={String((index % 2) * 75)}
              style={{ backgroundImage: `url("/capability-principles/${image}.webp")` }}>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </PageMotion>
    </section>
  );
}
