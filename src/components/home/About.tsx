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
          Know more <span aria-hidden="true"><svg aria-hidden="true" focusable="false" width="1em" height="1em" style={{display:"inline-block",verticalAlign:"-0.13em",flexShrink:0,pointerEvents:"none"}} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8"><path d="M3 12h18m-7-7 7 7-7 7"/></svg></span>
        </a>
      </div>
    </section>
  );
}
