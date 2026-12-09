"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { howWeWorkData } from "@/data";
import styles from "./HowWeWork.module.css";

export function HowWeWork() {
  const sectionRef = useRef<HTMLElement>(null);
  const [isInView, setIsInView] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReducedMotion || typeof IntersectionObserver === "undefined") {
      const id = window.requestAnimationFrame(() => setIsInView(true));
      return () => window.cancelAnimationFrame(id);
    }

    const rect = section.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.92) {
      const id = window.requestAnimationFrame(() => setIsInView(true));
      return () => window.cancelAnimationFrame(id);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setIsInView(true);
          observer.disconnect();
        }
      },
      {
        threshold: 0.08,
        rootMargin: "0px 0px -8% 0px",
      }
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      className={`${styles.section} ${isInView ? styles.inView : ""}`}
      data-in-view={isInView}
      aria-labelledby="how-we-work-heading"
    >
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <p className={styles.eyebrow}>{howWeWorkData.eyebrow}</p>
          <h2 id="how-we-work-heading" className={styles.heading}>
            <span className={styles.headingSmall}>
              {howWeWorkData.headingPrefix}
            </span>
            <span className={styles.headingLarge}>
              {howWeWorkData.headingMain}
            </span>
          </h2>
        </div>

        <p className={styles.headerDescription}>{howWeWorkData.description}</p>
      </div>

      <ol className={styles.tree}>
        {howWeWorkData.steps.map((step, index) => {
          const isOdd = index % 2 === 0;
          return (
            <li
              key={step.number}
              className={`${styles.step} ${
                isOdd ? styles.stepOdd : styles.stepEven
              }`}
              style={
                {
                  "--step-index": index,
                  "--step-pos": index + 1,
                } as CSSProperties
              }
            >
              <div className={styles.nodeWrapper} aria-hidden="true">
                <span className={styles.nodeDot} />
              </div>

              <div className={styles.branchCard}>
                <span className={styles.stepStem} aria-hidden="true" />
                <span className={styles.stepNumber}>{step.number}</span>
                <h3 className={styles.stepTitle}>{step.title}</h3>
                <p className={styles.stepDescription}>{step.description}</p>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
