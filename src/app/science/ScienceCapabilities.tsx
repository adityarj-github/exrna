import { PageMotion } from "@/components/PageMotion";
import styles from "./ScienceCapabilities.module.css";

export function ScienceCapabilities() {
  return (
    <section className={styles.section} aria-labelledby="science-capabilities">
      <PageMotion>
        <h2 id="science-capabilities" data-reveal="0">How this work is carried out</h2>
        <p data-reveal="70">
          Research questions only become useful when there is a way to answer them carefully.
          Our capabilities page describes the kinds of work we are set up to do, including
          computational analysis, molecular characterization, cell-based research,
          research-stage evaluation, and the documentation that holds them together.
        </p>
        <div data-reveal="120">
          <a href="https://exrna.com/capabilities.html">See our capabilities</a>
        </div>
      </PageMotion>
    </section>
  );
}
