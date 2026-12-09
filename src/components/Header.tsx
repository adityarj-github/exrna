"use client";

import { useEffect, useState, type CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { headerNavItems } from "@/data";
import styles from "./Header.module.css";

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
          aria-label={isMenuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={isMenuOpen}
          aria-controls="primary-navigation"
          onClick={() => setIsMenuOpen((prev) => !prev)}
        >
          <span className={styles.menuBar} />
          <span className={styles.menuBar} />
        </button>

        <nav
          id="primary-navigation"
          aria-label="Primary"
          className={`${styles.nav} ${isMenuOpen ? styles.navOpen : ""}`}
        >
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
