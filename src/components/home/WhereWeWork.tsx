"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { whereWeWorkData } from "@/data";
import styles from "./WhereWeWork.module.css";

// Keep the expensive SVG animation code out of the initial page bundle.
const cubes = [
  dynamic(() => import("./cubes/InteractiveDnaCube"), { ssr: false }),
  dynamic(() => import("./cubes/InteractiveCnsCube"), { ssr: false }),
  dynamic(() => import("./cubes/InteractiveMicrobialCube"), { ssr: false }),
];

const cubeProps = {
  disturbance: 96,
  autoRotate: true,
  theme: "light" as const,
  color: "#087c9e",
  accent: "#081A2B",
  cubeColor: "#48788e",
  style: {
    width: "108%",
    height: "108%",
    overflow: "visible",
  },
};


export function WhereWeWork() {
  const sectionRef = useRef<HTMLElement>(null);
  const [isInView, setIsInView] = useState(false);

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

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setIsInView(true);
        observer.disconnect();
      }
    }, { rootMargin: "160px 0px", threshold: 0.01 });

    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      className={`${styles.section} ${isInView ? styles.inView : ""}`}
      data-in-view={isInView}
      aria-labelledby="where-we-work-heading"
    >
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <p className={styles.eyebrow}>{whereWeWorkData.eyebrow}</p>
          <h2 id="where-we-work-heading" className={styles.heading}>
            {whereWeWorkData.heading}
          </h2>
        </div>

        <div className={styles.headerRight}>
          <p className={styles.headerDescription}>{whereWeWorkData.description}</p>
          <Link href={whereWeWorkData.cta.href} className={styles.readMoreLink}>
            <span>{whereWeWorkData.cta.label}</span>
            <span aria-hidden="true" className={styles.readMoreArrow}>→</span>
          </Link>
        </div>
      </div>

      <div className={styles.cardsViewport} role="region" aria-label="Research areas" tabIndex={0}>
        <div className={styles.cardsTrack}>
          {whereWeWorkData.cards.map((card, index) => {
            const Cube = cubes[index] ?? cubes[0];

            return (
              <article
                key={card.number}
                className={styles.card}
                style={{ "--card-index": index } as CSSProperties}
              >
                <div className={styles.cardContent}>
                  <div className={styles.cardTop}>
                    <div className={styles.cardHeading}>
                      <div className={styles.cardMeta}>
                        <span className={styles.cardNumber}>{card.number}</span>
                        <span className={styles.cardLabel}>{card.label}</span>
                      </div>
                      <h3 className={styles.cardTitle}>{card.title}</h3>
                    </div>

                    <div className={styles.thumbnail}>
                      {isInView ? <Cube {...cubeProps} className={styles.cubeSvg} /> : null}
                    </div>
                  </div>

                  <div className={styles.cardBottom}>
                    <p className={styles.cardDescription}>{card.description}</p>
                    <Link href={whereWeWorkData.cta.href} className={styles.cardReadMore}>
                      <span>{whereWeWorkData.cta.label}</span>
                      <span aria-hidden="true" className={styles.readMoreArrow}>→</span>
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
