import { PageMotion } from "@/components/PageMotion";
import styles from "./ScienceAreas.module.css";

const areas = [
  {
    label: "Primary focus",
    title: "RNA & Oligonucleotide Systems",
    first: "We study how nucleic-acid sequence and higher-order organization influence molecular behaviour, and we design and evaluate oligonucleotide architectures against that understanding.",
    second: "Sequence is only the first layer of information. Architecture, molecular specificity and characterization each constrain one another, so an oligonucleotide is treated as a system rather than as a single molecule.",
  },
  {
    label: "Research area",
    title: "CNS & Genetically Driven Biology",
    first: "We study central nervous system, neurological and genetically driven disease biology as areas of research.",
    second: "These are research areas, not clinical programmes. We describe no candidate, no molecular target and no therapeutic outcome, and nothing here is a claim about treating any condition.",
  },
  {
    label: "Supporting research",
    title: "Microbial Biology",
    first: "We investigate beneficial microbial systems and their molecular outputs as research platforms.",
    second: "This preclinical research focuses on the characterization and biological investigation of microbial systems and the molecules they produce. It does not involve a consumer or wellness product.",
  },
];

export function ScienceAreas() {
  return (
    <PageMotion>
      <section className={styles.section} id="research-areas" aria-labelledby="areas-title">
        <h2 id="areas-title" data-reveal="0">Our three research areas</h2>
        <p className={styles.intro} data-reveal="70">
          Each area is labelled with its standing in the programme, so the hierarchy is stated rather than implied.
        </p>
        <div className={styles.grid}>
          {areas.map((area, index) => (
            <article key={area.title} className={styles.card} data-reveal={index * 75}>
              <div className={styles.cardHeading}>
                <p className={styles.label}>{area.label}</p>
                <h3>{area.title}</h3>
              </div>
              <div className={styles.copy}>
                <p>{area.first}</p>
                <p>{area.second}</p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </PageMotion>
  );
}
