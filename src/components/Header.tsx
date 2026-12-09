"use client";

import { useEffect, useState, type CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { headerNavItems } from "@/data";
import styles from "./Header.module.css";
import { text } from "stream/consumers";

const SCROLL_THRESHOLD = 24;

export function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > SCROLL_THRESHOLD);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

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
      className={`${styles.header} ${isScrolled ? styles.scrolled : ""}`}
      data-scrolled={isScrolled}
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
          <svg
            width="28"
            height="28"
            viewBox="0 0 28 28"
            fill="none"
            aria-hidden="true"
            className={styles.rnaIcon}
          >
            <path
              d="M3 8.5C7 4.5 11 12.5 15 8.5C19 4.5 22 10.5 25 8.5"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
            />
            <path
              d="M3 19.5C7 23.5 11 15.5 15 19.5C19 23.5 22 17.5 25 19.5"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
            />
            <line
              x1="8.5"
              y1="9"
              x2="8.5"
              y2="19"
              stroke="var(--primary)"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
            <line
              x1="15"
              y1="8.5"
              x2="15"
              y2="19.5"
              stroke="var(--primary)"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
            <line
              x1="21.5"
              y1="9"
              x2="21.5"
              y2="19"
              stroke="var(--primary)"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </svg>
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
            {headerNavItems.map((item) => (
              <li key={item.href} className={styles.navItem}>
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
