import { PageMotion } from "@/components/PageMotion";
import styles from "./RnaStructure.module.css";

export function RnaStructure() {
  return (
    <PageMotion>
      <section className={styles.section} id="rna-structure" aria-labelledby="rna-title">
        <h2 id="rna-title" data-reveal="0">RNA structure and oligonucleotide systems</h2>
        <p data-reveal="60">
          Sequence sets the possibilities. Conditions decide which of them are realized.
          A given molecule may hold more than one accessible arrangement, and the balance
          between them can shift with its environment. We are interested in how stable
          those arrangements are, how readily one gives way to another, and what that
          means for how a molecule behaves over time.
        </p>
        <p data-reveal="90">
          Above the level of a single molecule, ordering continues. Molecules associate
          with one another and with their surroundings, and those larger assemblies have
          properties that are not obvious from any single component.
        </p>
        <p data-reveal="120">
          We approach an oligonucleotide as a system rather than as an isolated molecule.
          Architecture, molecular specificity and characterization each place constraints
          on the others, and a design that looks reasonable against one of them can fail
          against the rest. Specificity is the discipline of the field: understanding not
          only what a designed molecule is intended to engage with, but how confidently
          that intention can be demonstrated.
        </p>
        <div className={styles.notes}>
          <div className={styles.note} data-reveal="0">
            <p>
              <strong>On mechanisms.</strong>{" "}
              Oligonucleotide research covers several distinct molecular approaches.
              They are not interchangeable and they do not work the same way. We do not
              state which approach any of our work uses, and nothing on this site should
              be read as identifying one.
            </p>
          </div>
          <div className={styles.note} data-reveal="90">
            <p>
              <strong>Scope of this page.</strong>{" "}
              This is a conceptual account of our research interests. It is not a
              description of specific candidates, targets, molecular designs, biological
              material or study designs, and it should not be read as one.
            </p>
          </div>
        </div>
      </section>
    </PageMotion>
  );
}
