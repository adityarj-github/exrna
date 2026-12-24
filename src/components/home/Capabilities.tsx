"use client";

import { useScrollReveal } from "../useScrollReveal";
import Image from "next/image";
import { useRef, useState, type CSSProperties } from "react";
import { capabilitiesData } from "@/data";
import styles from "./Capabilities.module.css";

export function Capabilities() {
  const sectionRef = useRef<HTMLElement>(null);
  const cardsViewportRef = useRef<HTMLDivElement>(null);
  const [isInView, setIsInView] = useState(false);

  const scrollCards = (direction: -1 | 1) => {
    const viewport = cardsViewportRef.current;
    if (!viewport) return;

    viewport.scrollBy({
      left: direction * viewport.clientWidth * 0.85,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
    });
  };

  useScrollReveal(sectionRef, setIsInView);

  return (
    <section
      ref={sectionRef}
      className={`${styles.section} ${isInView ? styles.inView : ""}`}
      aria-labelledby="capabilities-heading"
    >
      <header className={styles.header}>
        <div className={styles.headerTitle}>
          <p className={styles.eyebrow}>{capabilitiesData.eyebrow}</p>
          <h2 id="capabilities-heading" className={styles.heading}>
            {capabilitiesData.heading}
          </h2>
        </div>
        <p className={styles.description}>{capabilitiesData.description}</p>
      </header>

      <div className={styles.cardsArea}>
        <div className={styles.scrollControls}>
          <button
            type="button"
            className={styles.scrollButton}
            aria-label="Scroll capabilities left"
            aria-controls="capabilities-cards"
            onClick={() => scrollCards(-1)}
          >
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              focusable="false"
              className={styles.scrollIcon}
            >
              <path d="M19 12H5m0 0 7-7m-7 7 7 7" />
            </svg>
          </button>
          <button
            type="button"
            className={styles.scrollButton}
            aria-label="Scroll capabilities right"
            aria-controls="capabilities-cards"
            onClick={() => scrollCards(1)}
          >
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              focusable="false"
              className={styles.scrollIcon}
            >
              <path d="M5 12h14m0 0-7-7m7 7-7 7" />
            </svg>
          </button>
        </div>
        <div
          ref={cardsViewportRef}
          id="capabilities-cards"
          className={styles.cardsViewport}
          role="region"
          aria-label="Research capabilities"
          tabIndex={0}
        >
          <ul className={styles.cardsTrack}>
            {capabilitiesData.cards.map((card, index) => (
              <li
                className={styles.card}
                key={card.title}
                style={{ "--card-index": index } as CSSProperties}
              >
                <Image
                  src={card.image}
                  alt=""
                  aria-hidden="true"
                  fill
                  sizes="(max-width: 899px) 78vw, 30vw"
                  className={styles.cardImage}
                />
                <div className={styles.cardFade} aria-hidden="true" />
                <div className={styles.cardContent}>
                  <h3 className={styles.cardTitle}>{card.title}</h3>
                  <div className={styles.cardDetails}>
                    <p className={styles.cardDescription}>{card.description}</p>
                    <a
                      className={styles.readMore}
                      href={card.href}
                      aria-label={`Read more about ${card.title}`}
                    >
                      Read more <span aria-hidden="true"><svg aria-hidden="true" focusable="false" width="1em" height="1em" style={{display:"inline-block",verticalAlign:"-0.13em",flexShrink:0,pointerEvents:"none"}} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8"><path d="M3 12h18m-7-7 7 7-7 7"/></svg></span>
                    </a>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
