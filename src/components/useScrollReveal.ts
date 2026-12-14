"use client";

// exRNA repeatable scroll reveals
import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export function useScrollReveal(
  ref: { readonly current: HTMLElement | null },
  setVisible: (value: boolean) => void,
  markMounted?: (value: boolean) => void
) {
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    media.add({ all: "all", reduce: "(prefers-reduced-motion: reduce)" }, ctx => {
      let previous: boolean | undefined;
      const show = (active: boolean) => {
        if (active === previous) return;
        previous = active;
        if (active) markMounted?.(true);
        setVisible(active);
      };
      if (ctx.conditions?.reduce) {
        show(true);
        return;
      }
      const sync = (trigger: ScrollTrigger) => show(trigger.isActive);
      const trigger = ScrollTrigger.create({
        trigger: node,
        start: "top bottom",
        end: "bottom top",
        onToggle: sync,
        onRefresh: sync,
      });
      sync(trigger);
      const resize = typeof ResizeObserver === "undefined" ? null :
        new ResizeObserver(() => trigger.refresh());
      resize?.observe(node);
      return () => {
        resize?.disconnect();
        trigger.kill();
      };
    });
    return () => media.revert();
  }, [ref, setVisible, markMounted]);
}
