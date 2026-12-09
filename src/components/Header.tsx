"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { headerNavItems } from "@/data";
import styles from "./Header.module.css";

function parseRgba(color: string): [number, number, number, number] | null {
  const match = color.match(
    /rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)/i
  );
  if (!match) return null;
  return [
    Number(match[1]),
    Number(match[2]),
    Number(match[3]),
    match[4] !== undefined ? Number(match[4]) : 1,
  ];
}

function isLightElementUnderPoint(
  headerEl: HTMLElement,
  x: number,
  y: number
): boolean {
  const elements = document.elementsFromPoint(x, y);
  const layers: [number, number, number, number][] = [];

  for (const node of elements) {
    if (headerEl.contains(node) || !(node instanceof HTMLElement)) {
      continue;
    }

    const themeOverride = node.dataset.headerTheme;
    if (themeOverride === "light") return true;
    if (themeOverride === "dark") return false;

    const rgba = parseRgba(getComputedStyle(node).backgroundColor);
    if (!rgba || rgba[3] <= 0.02) continue;

    layers.push(rgba);
    if (rgba[3] >= 0.99) break;
  }

  // Composite layers bottom-up over default white background
  let r = 255;
  let g = 255;
  let b = 255;

  for (let i = layers.length - 1; i >= 0; i -= 1) {
    const [lr, lg, lb, alpha] = layers[i];
    r = lr * alpha + r * (1 - alpha);
    g = lg * alpha + g * (1 - alpha);
    b = lb * alpha + b * (1 - alpha);
  }

  const luminance = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  return luminance > 0.55;
}

export function Header() {
  const headerRef = useRef<HTMLElement>(null);
  const pathname = usePathname();
  const [onLightBg, setOnLightBg] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    let rafId = 0;

    const detectBackground = () => {
      const headerEl = headerRef.current;
      if (!headerEl) return;

      const rect = headerEl.getBoundingClientRect();
      const sampleY = Math.max(1, Math.round(rect.top + rect.height / 2));
      const sampleX = Math.round(window.innerWidth * 0.5);

      const nextIsLight = isLightElementUnderPoint(headerEl, sampleX, sampleY);
      setOnLightBg((prev) => (prev === nextIsLight ? prev : nextIsLight));
    };

    const scheduleDetect = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        detectBackground();
      });
    };

    detectBackground();
    window.addEventListener("scroll", scheduleDetect, { passive: true });
    window.addEventListener("resize", scheduleDetect, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", scheduleDetect);
      window.removeEventListener("resize", scheduleDetect);
    };
  }, [pathname]);

  useEffect(() => {
    if (!isMenuOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsMenuOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isMenuOpen]);

  return (
    <header
      ref={headerRef}
      className={`${styles.header} ${onLightBg ? styles.onLightBg : ""}`}
      data-light-bg={onLightBg}
    >
      <div className={styles.inner}>
        <Link
          href="/"
          className={styles.logoLink}
          aria-label="exRNA Therapeutics home"
          onClick={() => setIsMenuOpen(false)}
        >
          <Image
            src="/exrna-logo-light.png"
            alt="exRNA Therapeutics"
            width={100}
            height={50}
            priority
            className={`${styles.logo} ${styles.logoLight}`}
          />
          <Image
            src="/exrna-logo.png"
            alt=""
            aria-hidden="true"
            width={100}
            height={50}
            priority
            className={`${styles.logo} ${styles.logoDark}`}
          />
        </Link>

        <button
          type="button"
          className={styles.menuButton}
          aria-label="Open navigation menu"
          aria-expanded={isMenuOpen}
          aria-controls="primary-navigation"
          onClick={() => setIsMenuOpen(true)}
        >
          <Image
            src="/humburger.svg"
            alt=""
            width={26}
            height={26}
            aria-hidden="true"
            className={styles.hamburgerIcon}
          />
        </button>

        <div
          className={`${styles.backdrop} ${isMenuOpen ? styles.backdropOpen : ""}`}
          aria-hidden="true"
          onClick={() => setIsMenuOpen(false)}
        />

        <nav
          id="primary-navigation"
          aria-label="Primary"
          className={`${styles.nav} ${isMenuOpen ? styles.navOpen : ""}`}
        >
          <div className={styles.drawerHeader}>
            <button
              type="button"
              className={styles.closeButton}
              aria-label="Close navigation menu"
              onClick={() => setIsMenuOpen(false)}
            >
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M6 6L18 18M18 6L6 18"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          </div>

          <ul className={styles.navList}>
            {headerNavItems.map((item, index) => (
              <li
                key={item.href}
                className={styles.navItem}
                style={{ "--nav-index": index } as CSSProperties}
              >
                <Link
                  href={item.href}
                  className={styles.navLink}
                  aria-label={item.label}
                  onClick={() => setIsMenuOpen(false)}
                >
                  <span className={styles.rnaLabel} aria-hidden="true">
                    {Array.from(item.label).map((char, index) => (
                      <span
                        key={`${item.label}-${index}`}
                        className={styles.rnaChar}
                        style={{ "--char-index": index } as CSSProperties}
                      >
                        {char === " " ? "\u00A0" : char}
                      </span>
                    ))}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
