"use client";

import { useEffect, useRef } from "react";

interface PixelDnaCanvasProps {
  variant: number;
  className?: string;
}

interface FloatingParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  accent: boolean;
}

export function PixelDnaCanvas({ variant, className }: PixelDnaCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let width = 0;
    let height = 0;
    let animationId = 0;
    let isVisible = true;
    const pixelSize = 5;

    const floatingParticles: FloatingParticle[] = Array.from(
      { length: 28 },
      (_, index) => ({
        x: ((index * 37) % 100) / 100,
        y: ((index * 61 + variant * 19) % 100) / 100,
        vx: (((index % 5) - 2) * 0.00022) || 0.00018,
        vy: (((index % 3) - 1) * 0.00016) || -0.00014,
        size: index % 4 === 0 ? pixelSize + 1 : pixelSize - 1,
        alpha: 0.18 + (index % 4) * 0.12,
        accent: index % 3 === 0,
      })
    );

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(rect.width, 1);
      height = Math.max(rect.height, 1);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawPixel = (
      x: number,
      y: number,
      size: number,
      color: string,
      alpha: number
    ) => {
      const snappedX = Math.round(x / pixelSize) * pixelSize;
      const snappedY = Math.round(y / pixelSize) * pixelSize;
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.fillRect(snappedX, snappedY, size, size);
    };

    const renderFrame = (timeMs: number) => {
      const t = timeMs * 0.0012;
      ctx.clearRect(0, 0, width, height);

      // Subtle pixel grid backdrop
      ctx.globalAlpha = 0.06;
      ctx.fillStyle = "#081A2B";
      const gridGap = 24;
      for (let gx = 12; gx < width; gx += gridGap) {
        for (let gy = 12; gy < height; gy += gridGap) {
          ctx.fillRect(gx, gy, 2, 2);
        }
      }

      // Floating ambient DNA micro-pixels
      for (const p of floatingParticles) {
        if (!prefersReducedMotion) {
          p.x = (p.x + p.vx + 1) % 1;
          p.y = (p.y + p.vy + 1) % 1;
        }
        drawPixel(
          p.x * width,
          p.y * height,
          p.size,
          p.accent ? "#48D7CC" : "#081A2B",
          p.alpha
        );
      }

      const nodes = 34;
      const startX = width * 0.1;
      const endX = width * 0.9;
      const spanX = endX - startX;
      const centerY = height * 0.54;
      const amplitude = height * (variant === 1 ? 0.24 : 0.2);
      const tilt = variant === 0 ? -0.14 : variant === 1 ? 0.1 : -0.06;

      for (let i = 0; i < nodes; i++) {
        const progress = i / (nodes - 1);
        const x = startX + progress * spanX;
        const baseY = centerY + (progress - 0.5) * height * tilt;
        const phase = progress * Math.PI * 3.4 - t + variant * 1.3;

        const sinVal = Math.sin(phase);
        const cosVal = Math.cos(phase);

        const yA = baseY + sinVal * amplitude;
        const yB = baseY - sinVal * amplitude;

        const depthA = (cosVal + 1) * 0.5;
        const depthB = 1 - depthA;

        // Pixelated base-pair rungs every 2nd node
        if (i % 2 === 0) {
          const steps = 6;
          for (let s = 1; s < steps; s++) {
            const ry = yA + ((yB - yA) * s) / steps;
            drawPixel(x, ry, 3, "#081A2B", 0.22);
          }
        }

        // Strand A (navy / cyan)
        drawPixel(
          x,
          yA,
          depthA > 0.55 ? pixelSize + 2 : pixelSize,
          "#081A2B",
          0.35 + depthA * 0.6
        );

        // Strand B (primary teal / navy)
        drawPixel(
          x,
          yB,
          depthB > 0.55 ? pixelSize + 2 : pixelSize,
          variant === 2 && i % 3 === 0 ? "#081A2B" : "#48D7CC",
          0.45 + depthB * 0.55
        );
      }

      ctx.globalAlpha = 1;
    };

    resize();

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    intersectionObserver.observe(canvas);

    if (prefersReducedMotion) {
      renderFrame(0);
    } else {
      const loop = (now: number) => {
        if (isVisible) {
          renderFrame(now);
        }
        animationId = window.requestAnimationFrame(loop);
      };
      animationId = window.requestAnimationFrame(loop);
    }

    return () => {
      window.cancelAnimationFrame(animationId);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
    };
  }, [variant]);

  return <canvas ref={canvasRef} className={className} aria-hidden="true" />;
}
