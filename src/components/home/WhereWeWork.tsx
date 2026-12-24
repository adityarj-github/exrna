"use client";

import { useScrollReveal } from "../useScrollReveal";
import WorkWave from "./WorkWave";
import Link from "next/link";
import { useRef, useState, type CSSProperties } from "react";
import { whereWeWorkData } from "@/data";
import styles from "./WhereWeWork.module.css";

// Load the shared particle renderer on demand.



export function WhereWeWork() {
  const sectionRef = useRef<HTMLElement>(null);
  const [isInView, setIsInView] = useState(false);

  const [cubesMounted, setCubesMounted] = useState(false);
  useScrollReveal(sectionRef, setIsInView, setCubesMounted);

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
            <span aria-hidden="true" className={styles.readMoreArrow}><svg aria-hidden="true" focusable="false" width="1em" height="1em" style={{display:"inline-block",verticalAlign:"-0.13em",flexShrink:0,pointerEvents:"none"}} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8"><path d="M3 12h18m-7-7 7 7-7 7"/></svg></span>
          </Link>
        </div>
      </div>

      <div className={styles.cardsViewport} role="region" aria-label="Research areas" tabIndex={0}>
        <div className={styles.cardsTrack}>
          {whereWeWorkData.cards.map((card, index) => {


            return (
              <article
                key={card.number}
                className={styles.card}
                style={{ "--card-index": index } as CSSProperties}
              >
                <WorkWave index={index} />
                <div className={styles.cardContent}>
                  <div className={styles.cardTop}>
                    <div className={styles.cardHeading}>
                      <div className={styles.cardMeta}>
                        <span className={styles.cardNumber}>{card.number}</span>
                        <span className={styles.cardLabel}>{card.label}</span>
                      </div>
                      <h3 className={styles.cardTitle}>{card.title}</h3>
                    </div>

                    <div aria-hidden="true" className={styles.thumbnail} style={{visibility:"hidden",pointerEvents:"none"}} />
                  </div>

                  <div className={styles.cardBottom}>
                    <p className={styles.cardDescription}>{card.description}</p>
                    <Link href={whereWeWorkData.cta.href} className={styles.cardReadMore}>
                      <span>{whereWeWorkData.cta.label}</span>
                      <span aria-hidden="true" className={styles.readMoreArrow}><svg aria-hidden="true" focusable="false" width="1em" height="1em" style={{display:"inline-block",verticalAlign:"-0.13em",flexShrink:0,pointerEvents:"none"}} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8"><path d="M3 12h18m-7-7 7 7-7 7"/></svg></span>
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
