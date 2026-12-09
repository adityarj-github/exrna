"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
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
      <Image
        src={howWeWorkData.backgroundImage}
        alt=""
        aria-hidden="true"
        fill
        sizes="100vw"
        className={styles.bgImage}
      />
      <div className={styles.bgOverlay} aria-hidden="true" />

      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <h2 id="how-we-work-heading" className={styles.sectionTitle}>
            {howWeWorkData.eyebrow}
          </h2>
          <p className={styles.headerDescription}>{howWeWorkData.description}</p>
        </div>

        <h3 className={styles.headingRight}>
          <span className={styles.headingSmall}>{howWeWorkData.headingPrefix}</span>
          <span className={styles.headingLarge}>{howWeWorkData.headingMain}</span>
        </h3>
      </div>

      <div className={styles.stepsViewport}>
        <ol className={styles.stepsTrack}>
          {howWeWorkData.steps.map((step, index) => (
            <li
              key={step.number}
              className={styles.step}
              style={{ "--step-index": index } as CSSProperties}
            >
              <div className={styles.counterHeading}>
                <span className={styles.stepNumber}>{step.number}</span>
                <h4 className={styles.stepTitle}>{step.title}</h4>

              </div>
              <p className={styles.stepDescription}>{step.description}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
