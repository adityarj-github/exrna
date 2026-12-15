"use client";

import { useEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export function PageMotion({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const image = root.querySelector<HTMLElement>("[data-parallax]");
      if (image && image.parentElement) {
        gsap.fromTo(image, { yPercent: 0 }, {
          yPercent: 14,
          ease: "none",
          scrollTrigger: {
            trigger: image.parentElement,
            start: "top top",
            end: "bottom top",
            scrub: 0.45,
            invalidateOnRefresh: true,
          },
        });
      }

      if (!("IntersectionObserver" in window)) return;
      const animations = new Map<Element, Animation>();
      const observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
          const el = entry.target;
          animations.get(el)?.cancel();
          animations.delete(el);
          if (!entry.isIntersecting) continue;
          const animation = el.animate(
            [{ opacity: 0, transform: "translateY(16px)" },
             { opacity: 1, transform: "translateY(0)" }],
            { duration: 700, delay: Number(el.getAttribute("data-reveal") || 0),
              easing: "cubic-bezier(.22, 1, .36, 1)", fill: "backwards" }
          );
          animations.set(el, animation);
        }
      });
      root.querySelectorAll("[data-reveal]").forEach(el => observer.observe(el));
      return () => {
        observer.disconnect();
        animations.forEach(animation => animation.cancel());
      };
    });
    return () => media.revert();
  }, []);

  return <div ref={ref}>{children}</div>;
}
