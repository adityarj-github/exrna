"use client";

import { useScrollReveal } from "../useScrollReveal";
import { useRef, useState } from "react";
import { microbialBiologyData } from "@/data";
import styles from "./MicrobialBiology.module.css";

export function MicrobialBiology() {
  const sectionRef = useRef<HTMLElement>(null);
  const [isInView, setIsInView] = useState(false);

  useScrollReveal(sectionRef, setIsInView);

  return (
    <section
      ref={sectionRef}
      className={`${styles.section} ${isInView ? styles.inView : ""}`}
      data-in-view={isInView}
      aria-labelledby="microbial-biology-heading"
    >


      <div className={styles.content}>
        <div className={styles.infoTop}>
          <p className={styles.eyebrow}>{microbialBiologyData.eyebrow}</p>
          <h2 id="microbial-biology-heading" className={styles.heading}>
            <span className={styles.headingMain}>
              {microbialBiologyData.headingMain}
            </span>
            <span className={styles.headingSub}>
              {microbialBiologyData.headingSub}
            </span>
          </h2>
          <p className={styles.lead}>{microbialBiologyData.lead}</p>
        </div>
        <p className={styles.body}>
          {microbialBiologyData.body.split("\n\n").map((paragraph) => (
            <span key={paragraph}>{paragraph}</span>
          ))}
        </p>
        <ol className={styles.researchPoints}>
          {microbialBiologyData.researchPoints.map((point) => (
            <li className={styles.researchPoint} key={point.title}>
              <h3 className={styles.pointTitle}>{point.title}</h3>
              <p className={styles.pointDescription}>{point.description}</p>
            </li>
          ))}
        </ol>
        <p className={styles.disclaimer}>{microbialBiologyData.disclaimer}</p>
      </div>
    </section>
  );
}
