import Image from "next/image";
import { researchPrinciplesData } from "@/data";
import styles from "./ResearchPrinciples.module.css";

export function ResearchPrinciples() {
  return (
    <section
      className={styles.section}
      aria-labelledby="research-principles-heading"
    >
      <div className={styles.layout}>
        <div className={styles.content}>
          <p className={styles.eyebrow}>{researchPrinciplesData.eyebrow}</p>
          <h2
            id="research-principles-heading"
            className={styles.heading}
          >
            {researchPrinciplesData.heading}
          </h2>
          <ul className={styles.principles}>
            {researchPrinciplesData.principles.map((principle) => (
              <li className={styles.principle} key={principle.title}>
                <h3 className={styles.principleTitle}>{principle.title}</h3>
                <p className={styles.principleDescription}>
                  {principle.description}
                </p>
              </li>
            ))}
          </ul>
        </div>

        <div className={styles.imageFrame}>
          <Image
            src={researchPrinciplesData.image}
            alt=""
            aria-hidden="true"
            fill
            sizes="(max-width: 899px) 100vw, 42vw"
            className={styles.image}
          />
        </div>
      </div>
    </section>
  );
}
