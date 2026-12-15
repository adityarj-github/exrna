import { MicrobialBackground } from "./MicrobialBackground";
import { PageMotion } from "@/components/PageMotion";
import styles from "./ScienceMicrobial.module.css";

export function ScienceMicrobial() {
  return (
    <section className={styles.section} id="microbial" aria-labelledby="microbial-title" data-header-theme="light">
      <MicrobialBackground />
      <PageMotion>
        <h2 id="microbial-title" data-reveal="0">Beneficial microbial systems</h2>
        <div className={styles.copy}>
          <p data-reveal="60">
            Microbial communities are among the most productive molecular systems available to study.
            They generate a wide range of molecular outputs, respond to their environment, and maintain
            organization across scales far larger than a single cell.
          </p>
          <p data-reveal="100">
            We investigate beneficial microbial systems and their molecular outputs as research platforms.
            They allow us to ask our central questions about sequence, structure and organization in a living
            context. This is preclinical scientific research, not a consumer, wellness or supplement product,
            and we publish no strain identity or formulation.
          </p>
        </div>
        <div className={styles.points}>
          <div data-reveal="0">
            <h3>Stage</h3>
            <p>
              All work described on this site is at a research or preclinical stage.
              We make no therapeutic, comparative or outcome claims, and nothing here describes an approved product.
            </p>
          </div>
          <div data-reveal="90">
            <h3>No pipeline is published</h3>
            <p>
              We do not publish programme names, modalities, targets, indications or development stages.
              When there is approved public data to show, it will appear here and nowhere earlier.
            </p>
          </div>
        </div>
      </PageMotion>
    </section>
  );
}
