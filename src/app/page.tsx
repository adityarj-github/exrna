import { Hero } from "@/components/home/hero";
import { companyData, contactData } from "@/data";
import styles from "./page.module.css";

export default function Home() {
  return (
    <div className={styles.page}>
      <Hero />

      <main className={styles.main}>
        <section className={styles.overview} aria-labelledby="overview-heading">
          <h2 id="overview-heading" className={styles.title}>
            Company Overview
          </h2>

          <dl className={styles.facts}>
            {companyData.facts.map((fact) => (
              <div key={fact.label} className={styles.factItem}>
                <dt>{fact.label}</dt>
                <dd>
                  {fact.href ? (
                    <a href={fact.href}>{fact.value}</a>
                  ) : (
                    fact.value
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section className={styles.contact} aria-labelledby="contact-heading">
          <h2 id="contact-heading" className={styles.sectionTitle}>
            Research operations
          </h2>
          <address className={styles.address}>
            <span>{contactData.researchOperations.line1}</span>
            <span>{contactData.researchOperations.line2}</span>
            <span>
              {contactData.researchOperations.state}{" "}
              {contactData.researchOperations.postalCode}
            </span>
            <span>{contactData.researchOperations.country}</span>
          </address>

          <div className={styles.links}>
            <a className={styles.primaryLink} href={contactData.emailHref}>
              {contactData.email}
            </a>
            <a className={styles.secondaryLink} href={contactData.phoneHref}>
              {contactData.phone}
            </a>
          </div>
        </section>
      </main>
    </div>
  );
}
