"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import styles from "./PixelDnaParticles.module.css";

type PixelDnaParticlesProps = {
  src?: string;
  className?: string;
  particleGap?: number;
  particleSize?: number;
  hoverRadius?: number;
  repelStrength?: number;
  floatAmplitude?: number;
  settleEase?: number;
  maxWidth?: number;
  maxHeight?: number | string;
};

type Particle = {
  baseX: number;
  baseY: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  alpha: number;
  phase: number;
  phase2: number;
};

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

const reduceMotion = () => {
  if (typeof window === "undefined" || !("matchMedia" in window)) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
};

export default function PixelDnaParticles({
  src = "/images/rna-oligonucleotide.png",
  className,
  particleGap = 5,
  particleSize = 3.2,
  hoverRadius = 120,
  repelStrength = 1.8,
  floatAmplitude = 1.35,
  settleEase = 0.075,
  maxWidth = 1100,
  maxHeight = 720,
}: PixelDnaParticlesProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const frameRef = useRef<number | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const imageRef = useRef<HTMLImageElement | null>(null);
  const mouseRef = useRef({ x: -9999, y: -9999, active: false });
  const mountedRef = useRef(false);
  const [loaded, setLoaded] = useState(false);

  const wrapperStyle = useMemo<React.CSSProperties>(
    () => ({
      maxWidth: typeof maxWidth === "number" ? `${maxWidth}px` : maxWidth,
      maxHeight: typeof maxHeight === "number" ? `${maxHeight}px` : maxHeight,
    }),
    [maxWidth, maxHeight]
  );

  useEffect(() => {
    mountedRef.current = true;
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.onload = () => {
      if (!mountedRef.current) return;
      imageRef.current = image;
      setLoaded(true);
    };
    image.src = src;

    return () => {
      mountedRef.current = false;
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    };
  }, [src]);

  useEffect(() => {
    if (!loaded || !canvasRef.current || !imageRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const offscreen = document.createElement("canvas");
    const offscreenCtx = offscreen.getContext("2d", { willReadFrequently: true });
    if (!offscreenCtx) return;

    const img = imageRef.current;
    const prefersReducedMotion = reduceMotion();

    const buildParticles = () => {
      const rect = canvas.getBoundingClientRect();
      const width = Math.max(1, Math.floor(rect.width));
      const height = Math.max(1, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const fitScale = Math.min((width * 0.92) / img.width, (height * 0.92) / img.height);
      const drawWidth = Math.max(1, Math.floor(img.width * fitScale));
      const drawHeight = Math.max(1, Math.floor(img.height * fitScale));
      const offsetX = Math.floor((width - drawWidth) / 2);
      const offsetY = Math.floor((height - drawHeight) / 2);

      offscreen.width = drawWidth;
      offscreen.height = drawHeight;
      offscreenCtx.clearRect(0, 0, drawWidth, drawHeight);
      offscreenCtx.drawImage(img, 0, 0, drawWidth, drawHeight);
      const data = offscreenCtx.getImageData(0, 0, drawWidth, drawHeight).data;

      const nextParticles: Particle[] = [];
      const centerX = width / 2;
      const centerY = height / 2;

      for (let y = 0; y < drawHeight; y += particleGap) {
        for (let x = 0; x < drawWidth; x += particleGap) {
          const index = (y * drawWidth + x) * 4;
          const alpha = data[index + 3];
          if (alpha < 24) continue;

          const r = data[index];
          const g = data[index + 1];
          const b = data[index + 2];
          const a = alpha / 255;
          const targetX = offsetX + x;
          const targetY = offsetY + y;
          const spread = prefersReducedMotion ? 0 : Math.max(width, height) * 0.22;
          const angle = Math.random() * Math.PI * 2;
          const radius = Math.random() * spread;

          nextParticles.push({
            baseX: targetX,
            baseY: targetY,
            x: prefersReducedMotion ? targetX : centerX + Math.cos(angle) * radius,
            y: prefersReducedMotion ? targetY : centerY + Math.sin(angle) * radius,
            vx: 0,
            vy: 0,
            color: `rgb(${r}, ${g}, ${b})`,
            alpha: clamp(a, 0.18, 1),
            phase: Math.random() * Math.PI * 2,
            phase2: Math.random() * Math.PI * 2,
          });
        }
      }

      particlesRef.current = nextParticles;
    };

    const render = (time: number) => {
      const rect = canvas.getBoundingClientRect();
      const width = rect.width;
      const height = rect.height;
      const particles = particlesRef.current;
      const mouse = mouseRef.current;
      const t = time * 0.001;
      const floatX = prefersReducedMotion ? 0 : floatAmplitude;
      const floatY = prefersReducedMotion ? 0 : floatAmplitude * 0.65;
      const ease = prefersReducedMotion ? 0.18 : settleEase;

      ctx.clearRect(0, 0, width, height);
      ctx.save();
      ctx.globalCompositeOperation = "source-over";

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        const targetX = p.baseX + Math.sin(t * 1.5 + p.phase) * floatX;
        const targetY = p.baseY + Math.cos(t * 1.2 + p.phase2) * floatY;

        if (mouse.active) {
          const dx = p.x - mouse.x;
          const dy = p.y - mouse.y;
          const distance = Math.hypot(dx, dy);
          if (distance < hoverRadius) {
            const force = (1 - distance / hoverRadius) * repelStrength;
            const angle = Math.atan2(dy || 0.001, dx || 0.001);
            p.vx += Math.cos(angle) * force * 0.75;
            p.vy += Math.sin(angle) * force * 0.75;
            p.vx += (Math.random() - 0.5) * force * 0.22;
            p.vy += (Math.random() - 0.5) * force * 0.22;
          }
        }

        p.vx += (targetX - p.x) * ease;
        p.vy += (targetY - p.y) * ease;
        p.vx *= 0.86;
        p.vy *= 0.86;
        p.x += p.vx;
        p.y += p.vy;

        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x, p.y, particleSize, particleSize);
      }

      ctx.restore();
      frameRef.current = requestAnimationFrame(render);
    };

    const handleMove = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouseRef.current.x = event.clientX - rect.left;
      mouseRef.current.y = event.clientY - rect.top;
      mouseRef.current.active = true;
    };

    const handleLeave = () => {
      mouseRef.current.active = false;
      mouseRef.current.x = -9999;
      mouseRef.current.y = -9999;
    };

    buildParticles();
    if (frameRef.current) cancelAnimationFrame(frameRef.current);
    frameRef.current = requestAnimationFrame(render);

    const resizeObserver = new ResizeObserver(() => {
      buildParticles();
    });
    resizeObserver.observe(canvas);
    canvas.addEventListener("pointermove", handleMove);
    canvas.addEventListener("pointerleave", handleLeave);

    return () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
      resizeObserver.disconnect();
      canvas.removeEventListener("pointermove", handleMove);
      canvas.removeEventListener("pointerleave", handleLeave);
    };
  }, [loaded, particleGap, particleSize, hoverRadius, repelStrength, floatAmplitude, settleEase]);

  return (
    <div className={[styles.wrapper, className || ""].join(" ").trim()} style={wrapperStyle}>
      <canvas ref={canvasRef} className={styles.canvas} aria-label="Animated pixel DNA illustration" />
      {!loaded ? <div className={styles.fallback}>Loading DNA visual…</div> : null}
    </div>
  );
}
