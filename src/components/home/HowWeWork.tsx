"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import { howWeWorkData } from "@/data";
import styles from "./HowWeWork.module.css";

export function HowWeWork() {
  const railRef = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState(0);
  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;
    const measure = () => {
      const max = rail.scrollWidth - rail.clientWidth;
      const left = rail.scrollLeft;
      setEdges(max <= 1 ? 0 : (left > 1 ? 1 : 0) | (left < max - 1 ? 2 : 0));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(rail);
    if (rail.firstElementChild) observer.observe(rail.firstElementChild);
    rail.addEventListener("scroll", measure, { passive: true });
    return () => {
      observer.disconnect();
      rail.removeEventListener("scroll", measure);
    };
  }, []);

  function moveStep(direction: number) {
    const rail = railRef.current;
    if (!rail) return;
    const positions = Array.from(rail.querySelectorAll("li"), item => item.offsetLeft);
    const start = positions[0] ?? 0;
    const stops = positions.map(x => x - start);
    if (direction < 0) stops.reverse();
    const next = stops.find(x => (x - rail.scrollLeft) * direction > 2);
    rail.scrollTo({
      left: next ?? (direction < 0 ? 0 : rail.scrollWidth),
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  }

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

      <div className={styles.stepPanel}>
        {edges !== 0 && (
          <div className={styles.stepNav}>
            <button type="button" aria-label="Previous step" disabled={!(edges & 1)} onClick={() => moveStep(-1)}><svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12H4m7-7-7 7 7 7" /></svg></button>
            <button type="button" aria-label="Next step" disabled={!(edges & 2)} onClick={() => moveStep(1)}><svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h16m-7-7 7 7-7 7" /></svg></button>
          </div>
        )}
        <div ref={railRef} className={styles.stepsViewport}>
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
      </div>
    </section>
  );
}
