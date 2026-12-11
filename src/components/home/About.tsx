import { companyData } from "@/data";
import styles from "./About.module.css";

export function About() {
  return (
    <section className={styles.section} aria-labelledby="about-company-heading">
      <div className={styles.content}>
        <p className={styles.eyebrow}>About</p>
        <h2 id="about-company-heading" className={styles.heading}>
          {companyData.name}
        </h2>
        <p className={styles.description}>{companyData.description}</p>
        <dl className={styles.facts}>
          {companyData.facts.map((fact) => (
            <div className={styles.fact} key={fact.label}>
              <dt className={styles.factLabel}>{fact.label}</dt>
              <dd className={styles.factValue}>
                {fact.href ? (
                  <a href={fact.href}>{fact.value}</a>
                ) : (
                  fact.value
                )}
              </dd>
            </div>
          ))}
        </dl>
        <a className={styles.companyLink} href={companyData.aboutHref}>
          More about the company <span aria-hidden="true">→</span>
        </a>
      </div>
    </section>
  );
}
