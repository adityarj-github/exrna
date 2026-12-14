"use client";

/* exRNA principles replay */
import { useEffect as usePrinciplesEffect, useRef as usePrinciplesRef } from "react";
import principlesGsap from "gsap";
import { ScrollTrigger as PrinciplesTrigger } from "gsap/ScrollTrigger";
import { researchPrinciplesData } from "@/data";
import styles from "./ResearchPrinciples.module.css";

export function ResearchPrinciples() {
  const principlesRoot = usePrinciplesRef<HTMLElement>(null);
  usePrinciplesEffect(() => {
    const root = principlesRoot.current;
    if (!root) return;
    principlesGsap.registerPlugin(PrinciplesTrigger);
    const media = principlesGsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const play = () => root.classList.add(styles.playPrinciples);
      const reset = () => root.classList.remove(styles.playPrinciples);
      const trigger = PrinciplesTrigger.create({
        trigger: root,
        start: "top bottom",
        end: "bottom top",
        onEnter: play,
        onEnterBack: play,
        onLeave: reset,
        onLeaveBack: reset,
      });
      if (trigger.isActive) play();
      return () => { trigger.kill(); reset(); };
    });
    return () => media.revert();
  }, []);

  return (
    <section ref={principlesRoot}
      className={styles.section}
      aria-labelledby="research-principles-heading"
    >
      <div className={styles.layout}>
        <div className={styles.content}>
          <p className={styles.eyebrow}>{researchPrinciplesData.eyebrow}</p>
          <h2
            id="research-principles-heading"
            className={styles.heading}
          >
            {researchPrinciplesData.heading}
          </h2>
          <ul className={styles.principles}>
            {researchPrinciplesData.principles.map((principle) => (
              <li className={styles.principle} key={principle.title}>
                <h3 className={styles.principleTitle}>{principle.title}</h3>
                <p className={styles.principleDescription}>
                  {principle.description}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
