"use client";

import { useScrollReveal } from "./useScrollReveal";
import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import styles from "./Reveal.module.css";

interface RevealProps {
  children: ReactNode;
  variant?: "up" | "left" | "scale" | "rna";
  delay?: number;
  className?: string;
}

export function Reveal({
  children,
  variant = "up",
  delay = 0,
  className = "",
}: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useScrollReveal(ref, setIsVisible);

  return (
    <div
      ref={ref}
      className={`${styles.reveal} ${styles[variant]} ${
        isVisible ? styles.visible : ""
      } ${className}`}
      style={{ "--reveal-delay": `${delay}ms` } as CSSProperties}
    >
      {children}
    </div>
  );
}
