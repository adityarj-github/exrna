import { PageMotion } from "@/components/PageMotion";
import styles from "./CapabilitiesGrid.module.css";

const capabilities = [
  {
    id: "computational",
    heading: "Computational & sequence–structure analysis",
    description: "Computational analysis relating sequence information to structural possibility, used to frame research questions before laboratory work.",
    points: [
      "Sequence-level analysis and comparison",
      "Structure-informed reasoning at a conceptual level",
      "Computational framing of research questions",
    ],
  },
  {
    id: "characterization",
    heading: "Molecular characterization",
    description: "Characterization of molecular material to establish identity, composition and behaviour under defined research conditions.",
    points: [
      "Identity and composition of research material",
      "Behaviour under defined conditions",
      "Analytical measurement and comparison",
    ],
  },
  {
    id: "cell-based",
    heading: "Cell-based research",
    description: "Cell-based research used to observe molecular behaviour in a biological context rather than in isolation.",
    points: [
      "Controlled cell-based research conditions",
      "Comparison against defined internal controls",
      "Observation of molecular behaviour in context",
    ],
  },
  {
    id: "preclinical",
    heading: "Preclinical evaluation",
    description: "Evaluation at a research and preclinical stage. No clinical or human-subject research is conducted or described.",
    points: [
      "Research and preclinical stage evaluation",
      "Predefined research questions",
      "Findings treated as provisional",
    ],
  },
  {
    id: "quality",
    heading: "Research quality & documentation",
    description: "Documentation and record-keeping that allow an observation to be traced back to the conditions that produced it.",
    points: [
      "Traceable research records",
      "Controlled handling of research information",
      "A written standard for public communication",
    ],
  },
];

export function CapabilitiesGrid() {
  return (
    <PageMotion>
      <div className={styles.grid}>
        {capabilities.map(({ id, heading, description, points }, index) => (
          <section key={id} id={id} className={styles.item} data-reveal={(index % 2) * 85}>
            <h2>{heading}</h2>
            <p>{description}</p>
            <ul>
              {points.map(point => <li key={point}>{point}</li>)}
            </ul>
          </section>
        ))}
      </div>
    </PageMotion>
  );
}
