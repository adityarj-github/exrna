"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import styles from "./ScienceMicrobial.module.css";

export function MicrobialBackground() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const layer = ref.current;
    const section = layer?.parentElement;
    if (!layer || !section) return;
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const setFloating = (active: boolean) => {
        layer.dataset.floating = String(active);
      };
      const tween = gsap.fromTo(layer, { yPercent: -7 }, {
        yPercent: 7,
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top bottom",
          end: "bottom top",
          scrub: 0.65,
          onToggle: self => setFloating(self.isActive),
          onRefresh: self => setFloating(self.isActive),
        },
      });
      setFloating(Boolean(tween.scrollTrigger?.isActive));
      return () => { delete layer.dataset.floating; };
    });
    return () => media.revert();
  }, []);

  return (
    <div ref={ref} className={styles.parallax} aria-hidden="true">
      <div className={styles.floatingImage} />
    </div>
  );
}
