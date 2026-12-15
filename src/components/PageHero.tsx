import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { PageMotion } from "./PageMotion";
import styles from "./PageHero.module.css";

export type PageHeroProps = {
  backgroundImage: string | StaticImageData;
  heading: string;
  description: string;
  breadcrumbs: readonly { label: string; href?: string }[];
  imagePosition?: string;
};

export function PageHero({
  backgroundImage,
  heading,
  description,
  breadcrumbs,
  imagePosition = "center",
}: PageHeroProps) {
  return (
    <PageMotion>
      <section className={styles.hero} data-header-theme="dark" aria-labelledby="page-title">
        <div className={styles.parallax} data-parallax="">
          <Image
          src={backgroundImage}
          alt=""
          fill
          priority
          sizes="100vw"
          className={styles.image}
          style={{ objectPosition: imagePosition }}
          />
        </div>
        <div className={styles.content}>
          <h1 data-reveal="0" id="page-title" className={styles.heading}>{heading}</h1>
          {breadcrumbs.length > 0 && (
            <nav data-reveal="95" className={styles.trail} aria-label="Breadcrumb">
              <ol>
                {breadcrumbs.map(({ label, href }, index) => {
                  const current = index === breadcrumbs.length - 1;
                  return (
                    <li key={index}>
                      {index > 0 && (
                        <svg aria-hidden="true" width="14" height="14" viewBox="0 0 16 16">
                          <path d="m6 3 5 5-5 5" fill="none" stroke="currentColor"
                            strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      )}
                      {href && !current ? (
                        <Link href={href}>{label}</Link>
                      ) : (
                        <span aria-current={current ? "page" : undefined}>{label}</span>
                      )}
                    </li>
                  );
                })}
              </ol>
            </nav>
          )}
        </div>
      </section>
      <div className={styles.intro} data-header-theme="light">
        <p data-reveal="0">{description}</p>
      </div>
    </PageMotion>
  );
}
