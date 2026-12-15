"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import styles from "./ScienceCns.module.css";

export function NeuralHelix() {
  const photo = useRef<HTMLImageElement>(null);
  const layer = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const image = photo.current;
    const canvas = layer.current;
    if (!image || !canvas) return;
    let cancelled = false;
    let cloud: { dispose(): void } | undefined;
    const show = () => {
      if (!cancelled) image.dataset.ready = "true";
    };
    const fallback = () => {
      if (cancelled) return;
      canvas.style.visibility = "hidden";
      show();
    };
    if (!window.IntersectionObserver || !window.ResizeObserver ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      fallback();
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      import("./neuralEngine").then(({ mountNeuralCloud }) => {
        if (cancelled) return;
        cloud = mountNeuralCloud(canvas, image, show, fallback);
      }).catch(fallback);
    }, { rootMargin: "240px 0px" });
    observer.observe(canvas);
    return () => {
      cancelled = true;
      observer.disconnect();
      cloud?.dispose();
    };
  }, []);

  return (
    <div className={styles.frame}>
      <Image
        ref={photo}
        src="/science-cns.png"
        alt="An abstract molecular helix connected to a branching neural network"
        width={1536}
        height={1024}
        unoptimized
        className={styles.photo}
      />
      <canvas ref={layer} className={styles.particles} aria-hidden="true" />
    </div>
  );
}
