import { PageMotion } from "@/components/PageMotion";
import { NeuralHelix } from "./NeuralHelix";
import styles from "./ScienceCns.module.css";

export function ScienceCns() {
  return (
    <section className={styles.section} id="cns" aria-labelledby="cns-heading">
      <PageMotion>
        <h2 id="cns-heading" data-reveal="0">CNS and genetically driven biology</h2>
        <div className={styles.paragraphs}>
          <p data-reveal="70">
            Central nervous system, neurological and genetically driven disease biology is one
            of the areas we study. Conditions with a genetic basis are, at some level, questions
            about sequence and about what the molecular machinery does with it. That is the
            level at which we work.
          </p>
          <p data-reveal="120">
            This is early-stage research. We are not describing a clinical programme, a candidate,
            a molecular target, a formulation or a route into any tissue. Nothing here is a claim
            about treating, preventing or modifying the course of any condition.
          </p>
        </div>
      </PageMotion>
      <figure className={styles.figure}>
        <NeuralHelix />
      </figure>
    </section>
  );
}
