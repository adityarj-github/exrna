"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { headerNavItems } from "@/data";
import styles from "./Header.module.css";

export function Header() {
  const headerRef = useRef<HTMLElement>(null);
  const pathname = usePathname();
  const [onLightBg, setOnLightBg] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    const bar = headerRef.current;
    if (!bar) return;
    const selector = 'section[aria-labelledby="hero-heading"], section[aria-labelledby="page-title"], [data-exrna-hero]';
    let hero: HTMLElement | null = null;
    let observer: IntersectionObserver | undefined;
    let lastHeight = -1;

    const sync = () => {
      const next = document.querySelector<HTMLElement>(selector);
      const height = Math.ceil(bar.getBoundingClientRect().height);
      if (next === hero && height === lastHeight) return;
      observer?.disconnect();
      hero = next;
      lastHeight = height;
      if (!next) {
        setOnLightBg(true);
        return;
      }
      const update = () => {
        const rect = next.getBoundingClientRect();
        setOnLightBg(rect.bottom < height || rect.top > 0);
      };
      update();
      observer = new IntersectionObserver(update, {
        rootMargin: "-" + height + "px 0px 0px 0px",
      });
      observer.observe(next);
    };

    sync();
    const size = new ResizeObserver(sync);
    size.observe(bar);
    // A streamed page can mount its hero after navigation.
    const changes = new MutationObserver((records) => {
      if (hero && !hero.isConnected) {
        sync();
        return;
      }
      if (!hero && records.some(record => record.addedNodes.length > 0)) sync();
    });
    changes.observe(document.body, { childList: true, subtree: true });
    return () => {
      observer?.disconnect();
      changes.disconnect();
      size.disconnect();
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
