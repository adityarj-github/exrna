import { PageMotion } from "@/components/PageMotion";
import styles from "./CapabilitiesTogether.module.css";

export function CapabilitiesTogether() {
  return (
    <section className={styles.section} aria-labelledby="capabilities-together">
      <PageMotion>
        <h2 id="capabilities-together" data-reveal="0">How these capabilities fit together</h2>
        <div className={styles.copy}>
          <p data-reveal="60">
            Computational analysis relates sequence information to structural possibility and is used
            to frame a research question. Molecular characterization and cell-based research then
            examine behaviour under defined conditions, in a biological context rather than in isolation.
          </p>
          <p data-reveal="100">
            Evaluation work is at a research and preclinical stage. Findings are treated as provisional,
            and research records are kept so that an observation can be traced back to the conditions
            that produced it.
          </p>
        </div>
        <div className={styles.notes}>
          <p data-reveal="0">
            <strong>What this page does not describe.</strong>{" "}
            We do not publish the software, instruments, assays, protocols, conditions, materials
            or results behind these capabilities. That detail stays inside the research programme,
            and its absence here is deliberate rather than incidental.
          </p>
          <p data-reveal="85">
            <strong>Stage.</strong>{" "}
            All evaluation described here is at a research or preclinical stage. Nothing on this page
            is a therapeutic, comparative or regulatory claim.
          </p>
        </div>
      </PageMotion>
    </section>
  );
}
