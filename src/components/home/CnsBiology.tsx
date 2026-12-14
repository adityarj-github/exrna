"use client";

import { useScrollReveal } from "../useScrollReveal";
import { useRef, useState, type CSSProperties } from "react";
import { cnsBiologyData } from "@/data";
import styles from "./CnsBiology.module.css";

export function CnsBiology() {
  const sectionRef = useRef<HTMLElement>(null);
  const [isInView, setIsInView] = useState(false);

  useScrollReveal(sectionRef, setIsInView);

  return (
    <section
      ref={sectionRef}
      className={`${styles.section} ${isInView ? styles.inView : ""}`}
      data-in-view={isInView}
      aria-labelledby="cns-biology-heading"
    >


      <div className={styles.content}>
        <div className={styles.infoTop}>
          <p className={styles.eyebrow}>{cnsBiologyData.eyebrow}</p>
          <h2 id="cns-biology-heading" className={styles.heading}>
            <span className={styles.headingMain}>
              {cnsBiologyData.headingMain}
            </span>
            <span className={styles.headingSub}>
              {cnsBiologyData.headingSub}
            </span>
          </h2>
          <p className={styles.lead}>{cnsBiologyData.lead}</p>
        </div>

        <p className={styles.body}>{cnsBiologyData.body}</p>

        <div className={styles.areasBlock}>
          <h3 className={styles.areasLabel}>{cnsBiologyData.areasLabel}</h3>
          <ol className={styles.questionsList}>
            {cnsBiologyData.questions.map((question, index) => (
              <li
                key={question.number}
                className={styles.questionItem}
                style={{ "--item-index": index } as CSSProperties}
              >
                <span className={styles.questionNumber}>{question.number}</span>
                <p className={styles.questionText}>{question.text}</p>
              </li>
            ))}
          </ol>
        </div>

        <p className={styles.disclaimer}>{cnsBiologyData.disclaimer}</p>
      </div>
    </section>
  );
}
