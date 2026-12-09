"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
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
  theme: "dark" as const,
  color: "#48D7CC",
  accent: "#E5ECEE",
  cubeColor: "#81b5d0",
  style: { width: "88%", height: "88%" },
};

function CubePlaceholder() {
  return (
    <svg className={styles.cubePlaceholder} viewBox="0 0 160 150" aria-hidden="true">
      <path d="m80 12 58 32v64l-58 32-58-32V44zM22 44l58 33 58-33M80 77v63" />
      <path d="m51 60 29-16 29 16v32l-29 16-29-16z" />
    </svg>
  );
}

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

      <div className={styles.cardsViewport}>
        <div className={styles.cardsTrack}>
          {whereWeWorkData.cards.map((card, index) => {
            const Cube = cubes[index] ?? cubes[0];

            return (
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
                  priority={false}
                  loading="lazy"
                  sizes="(max-width: 899px) 78vw, 33vw"
                  className={styles.cardBgImage}
                />
                <div className={styles.cardBgOverlay} aria-hidden="true" />

                <div className={styles.cardContent}>
                  <div className={styles.cardMeta}>
                    <span className={styles.cardNumber}>{card.number}</span>
                    <span className={styles.cardLabel}>{card.label}</span>
                  </div>

                  <div className={styles.thumbnail}>
                    {isInView ? <Cube {...cubeProps} className={styles.cubeSvg} /> : <CubePlaceholder />}
                  </div>

                  <div className={styles.cardBody}>
                    <h3 className={styles.cardTitle}>{card.title}</h3>
                    <p className={styles.cardDescription}>{card.description}</p>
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
