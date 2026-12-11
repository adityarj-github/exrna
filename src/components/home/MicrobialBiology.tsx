"use client";

import { useEffect, useRef, useState } from "react";
import { microbialBiologyData } from "@/data";
import styles from "./MicrobialBiology.module.css";

export function MicrobialBiology() {
  const sectionRef = useRef<HTMLElement>(null);
  const [isInView, setIsInView] = useState(false);
  const [isVideoLoaded, setIsVideoLoaded] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      typeof IntersectionObserver === "undefined"
    ) {
      const id = window.requestAnimationFrame(() => setIsInView(true));
      return () => window.cancelAnimationFrame(id);
    }

    const rect = section.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.92) {
      const id = window.requestAnimationFrame(() => setIsInView(true));
      return () => window.cancelAnimationFrame(id);
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setIsInView(true);
          observer.disconnect();
        }
      },
      {
        rootMargin: "140px 0px",
        threshold: 0.01,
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
      aria-labelledby="microbial-biology-heading"
    >
      <video
        poster={microbialBiologyData.poster}
        autoPlay
        loop
        muted
        playsInline
        preload="metadata"
        onCanPlay={() => setIsVideoLoaded(true)}
        className={`${styles.backgroundAsset} ${isVideoLoaded ? styles.videoLoaded : ""}`}
        aria-label="Microbial biology molecular visualization"
      >
        <source src={microbialBiologyData.video} type="video/mp4" />
      </video>
      <div className={styles.blackOverlay} aria-hidden="true" />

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
