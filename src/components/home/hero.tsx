"use client";

import { GatherHelix } from "./GatherHelix";
import { Fragment, useEffect, useRef, type CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { heroData } from "@/data";
import styles from "./hero.module.css";

gsap.registerPlugin(ScrollTrigger);

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);

  const headingWords = heroData.heading.split(" ");
  const eyebrowWords = heroData.eyebrow.split(" ");
  const descriptionWords = heroData.description.split(" ");

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReducedMotion || !sectionRef.current || !bgRef.current) {
      return;
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: "bottom top",
          scrub: 0.6,
        },
      });

      tl.to(
        bgRef.current,
        {
          yPercent: -10,
          scale: 1.08,
          ease: "none",
        },
        0
      )
        .to(
          "[data-hero-exit='left']",
          {
            x: -28,
            rotationX: 55,
            rotationZ: -4,
            opacity: 0,
            stagger: 0.02,
            ease: "power1.in",
          },
          0
        )
        .to(
          "[data-hero-exit='strand']",
          {
            x: -14,
            y: -10,
            rotationX: 45,
            opacity: 0,
            stagger: 0.008,
            ease: "power1.in",
          },
          0.04
        )
        .to(
          "[data-hero-exit='actions']",
          {
            y: -16,
            opacity: 0,
            ease: "power1.in",
          },
          0.1
        );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className={styles.hero}
      aria-labelledby="hero-heading"
    >
      <div ref={bgRef} className={styles.bgParallax} aria-hidden="true">
        <Image
          src={heroData.backgroundImage}
          alt=""
          aria-hidden="true"
          fill
          priority
          sizes="100vw"
          className={styles.bgImage}
        />
        <GatherHelix />
      </div>
      <div className={styles.overlay} aria-hidden="true" />

      <div className={styles.inner}>
        <div className={styles.leftBlock}>
          <div className={styles.headingGroup}>
            <h1
              id="hero-heading"
              className={styles.heading}
              aria-label={heroData.heading}
            >
              <span aria-hidden="true">
                {headingWords.map((word, index) => {
                  const isAccent =
                    word.replace(/[^a-zA-Z]/g, "") === heroData.accentWord;

                  return (
                    <Fragment key={`${word}-${index}`}>
                      <span
                        className={styles.wordExitLeft}
                        data-hero-exit="left"
                      >
                        <span
                          className={`${styles.headingWord} ${isAccent ? styles.accentWord : ""
                            }`}
                          style={{ "--word-index": index } as CSSProperties}
                        >
                          {word}
                        </span>
                      </span>
                      {index < headingWords.length - 1 ? " " : ""}
                    </Fragment>
                  );
                })}
              </span>
            </h1>

            <p className={styles.eyebrow} aria-label={heroData.eyebrow}>
              <span aria-hidden="true">
                {eyebrowWords.map((word, index) => (
                  <Fragment key={`${word}-${index}`}>
                    <span
                      className={styles.wordExitLeft}
                      data-hero-exit="left"
                    >
                      <span
                        className={styles.eyebrowWord}
                        style={{ "--word-index": index } as CSSProperties}
                      >
                        {word}
                      </span>
                    </span>
                    {index < eyebrowWords.length - 1 ? " " : ""}
                  </Fragment>
                ))}
              </span>
            </p>
          </div>

          <ul className={styles.metaList} aria-label="Company details">
            {heroData.meta.map((item, index) => (
              <li key={item} data-hero-exit="left">
                <span
                  className={styles.metaItem}
                  style={{ "--meta-index": index } as CSSProperties}
                >
                  {item}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className={styles.rightBlock}>
          <p className={styles.description} aria-label={heroData.description}>
            <span aria-hidden="true">
              {descriptionWords.map((word, index) => (
                <Fragment key={`${word}-${index}`}>
                  <span
                    className={styles.wordExitStrand}
                    data-hero-exit="strand"
                  >
                    <span
                      className={styles.descWord}
                      style={{ "--word-index": index } as CSSProperties}
                    >
                      {word}
                    </span>
                  </span>
                  {index < descriptionWords.length - 1 ? " " : ""}
                </Fragment>
              ))}
            </span>
          </p>

          <div className={styles.actionsExit} data-hero-exit="actions">
            <div className={styles.actions}>
              {heroData.ctas.map((cta) => (
                <Link
                  key={cta.href}
                  href={cta.href}
                  className={
                    cta.variant === "primary"
                      ? styles.primaryBtn
                      : styles.secondaryBtn
                  }
                >
                  {cta.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Hero;

/* exRNA interior v1 */
