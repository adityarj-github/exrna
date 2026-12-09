import { Fragment, type CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { heroData } from "@/data";
import styles from "./hero.module.css";

export function Hero() {
    const headingWords = heroData.heading.split(" ");
    const descriptionWords = heroData.description.split(" ");

    return (
        <section className={styles.hero} aria-labelledby="hero-heading">
            <Image
                src={heroData.backgroundImage}
                alt=""
                aria-hidden="true"
                fill
                priority
                sizes="100vw"
                className={styles.bgImage}
            />
            <div className={styles.overlay} aria-hidden="true" />

            <div className={styles.inner}>
                <div className={styles.leftBlock}>
                    <h1
                        id="hero-heading"
                        className={styles.heading}
                        aria-label={heroData.heading}
                    >
                        <span aria-hidden="true">
                            {headingWords.map((word, index) => {
                                const isAccent =
                                    word.replace(/[^a-zA-Z]/g, "") === heroData.accentWord;

                                return (
                                    <Fragment key={`${word}-${index}`}>
                                        <span
                                            className={`${styles.headingWord} ${isAccent ? styles.accentWord : ""
                                                }`}
                                            style={{ "--word-index": index } as CSSProperties}
                                        >
                                            {word}
                                        </span>
                                        {index < headingWords.length - 1 ? " " : ""}
                                    </Fragment>
                                );
                            })}
                        </span>
                    </h1>
                </div>

                <div className={styles.rightBlock}>
                    <p className={styles.description} aria-label={heroData.description}>
                        <span aria-hidden="true">
                            {descriptionWords.map((word, index) => (
                                <Fragment key={`${word}-${index}`}>
                                    <span
                                        className={styles.descWord}
                                        style={{ "--word-index": index } as CSSProperties}
                                    >
                                        {word}
                                    </span>
                                    {index < descriptionWords.length - 1 ? " " : ""}
                                </Fragment>
                            ))}
                        </span>
                    </p>

                    <div className={styles.actions}>
                        {heroData.ctas.map((cta) => (
                            <Link
                                key={cta.href}
                                href={cta.href}
                                className={
                                    cta.variant === "primary"
                                        ? styles.primaryBtn
                                        : styles.secondaryBtn
                                }
                            >
                                {cta.label}
                            </Link>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}

export default Hero;
