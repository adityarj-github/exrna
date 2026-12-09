"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { whereWeWorkData } from "@/data";
import InteractiveCnsCube from "./cubes/InteractiveCnsCube";
import InteractiveDnaCube from "./cubes/InteractiveDnaCube";
import InteractiveMicrobialCube from "./cubes/InteractiveMicrobialCube";
import styles from "./WhereWeWork.module.css";

const cubeProps = {
  theme: "dark" as const,
  color: "#48D7CC",
  accent: "#E5ECEE",
  cubeColor: "#81b5d0",
  style: {
    width: "88%",
    height: "88%",
  },
};

function renderCube(index: number) {
  if (index === 0) {
    return <InteractiveDnaCube {...cubeProps} className={styles.cubeSvg} />;
  }
  if (index === 1) {
    return <InteractiveCnsCube {...cubeProps} className={styles.cubeSvg} />;
  }
  return <InteractiveMicrobialCube {...cubeProps} className={styles.cubeSvg} />;
}

export function WhereWeWork() {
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
          <p className={styles.headerDescription}>
            {whereWeWorkData.description}
          </p>
          <Link href={whereWeWorkData.cta.href} className={styles.readMoreLink}>
            <span>{whereWeWorkData.cta.label}</span>
            <span aria-hidden="true" className={styles.readMoreArrow}>
              →
            </span>
          </Link>
        </div>
      </div>

      <div className={styles.cardsViewport}>
        <div className={styles.cardsTrack}>
          {whereWeWorkData.cards.map((card, index) => (
            <article
              key={card.number}
              className={styles.card}
              style={{ "--card-index": index } as CSSProperties}
            >
              <Image
                src={card.image}
                alt=""
                aria-hidden="true"
                fill
                sizes="(max-width: 899px) 78vw, 33vw"
                className={styles.cardBgImage}
              />
              <div className={styles.cardBgOverlay} aria-hidden="true" />

              <div className={styles.cardContent}>
                <div className={styles.cardMeta}>
                  <span className={styles.cardNumber}>{card.number}</span>
                  <span className={styles.cardLabel}>{card.label}</span>
                </div>

                <div className={styles.thumbnail}>{renderCube(index)}</div>

                <div className={styles.cardBody}>
                  <h3 className={styles.cardTitle}>{card.title}</h3>
                  <p className={styles.cardDescription}>{card.description}</p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
