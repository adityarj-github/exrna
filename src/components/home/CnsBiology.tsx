"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import { cnsBiologyData } from "@/data";
import styles from "./CnsBiology.module.css";

export function CnsBiology() {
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
      aria-labelledby="cns-biology-heading"
    >
      <div className={styles.splitGrid}>
        <div className={styles.infoCol}>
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

        </div>

        <div className={styles.mediaCol}>
          <div className={styles.imageFrame}>
            <Image
              src={cnsBiologyData.image}
              alt=""
              aria-hidden="true"
              fill
              sizes="(max-width: 899px) 100vw, 44vw"
              className={`${styles.mediaAsset} ${isVideoLoaded ? styles.placeholderHidden : ""
                }`}
            />
            <Image
              src={cnsBiologyData.video}
              alt="CNS and genetically driven biology molecular visualization"
              fill
              unoptimized
              sizes="(max-width: 899px) 100vw, 44vw"
              onLoad={() => setIsVideoLoaded(true)}
              className={`${styles.mediaAsset} ${styles.videoAsset} ${isVideoLoaded ? styles.videoLoaded : ""
                }`}
            />
          </div>
        </div>
      </div>


      <p className={styles.disclaimer}>{cnsBiologyData.disclaimer}</p>
    </section>
  );
}
