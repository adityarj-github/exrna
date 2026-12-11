import { Reveal } from "@/components/Reveal";
import { CnsBiology } from "@/components/home/CnsBiology";
import { Hero } from "@/components/home/hero";
import { HowWeWork } from "@/components/home/HowWeWork";
import { MicrobialBiology } from "@/components/home/MicrobialBiology";
import { WhereWeWork } from "@/components/home/WhereWeWork";
import { companyData, contactData } from "@/data";
import styles from "./page.module.css";

export default function Home() {
  return (
    <div className={styles.page}>
      <Hero />
      <WhereWeWork />
      <HowWeWork />
      <CnsBiology />
      <MicrobialBiology />

      {/* <main className={styles.main}>
        <Reveal variant="up">
          <section
            className={styles.overview}
            aria-labelledby="overview-heading"
          >
            <Reveal variant="rna" delay={60}>
              <h2 id="overview-heading" className={styles.title}>
                Company Overview
              </h2>
            </Reveal>

            <dl className={styles.facts}>
              {companyData.facts.map((fact, index) => (
                <Reveal
                  key={fact.label}
                  variant="up"
                  delay={100 + index * 70}
                >
                  <div className={styles.factItem}>
                    <dt>{fact.label}</dt>
                    <dd>
                      {fact.href ? (
                        <a href={fact.href}>{fact.value}</a>
                      ) : (
                        fact.value
                      )}
                    </dd>
                  </div>
                </Reveal>
              ))}
            </dl>
          </section>
        </Reveal>

        <Reveal variant="up" delay={120}>
          <section className={styles.contact} aria-labelledby="contact-heading">
            <Reveal variant="rna" delay={160}>
              <h2 id="contact-heading" className={styles.sectionTitle}>
                Research operations
              </h2>
            </Reveal>

            <Reveal variant="up" delay={220}>
              <address className={styles.address}>
                <span>{contactData.researchOperations.line1}</span>
                <span>{contactData.researchOperations.line2}</span>
                <span>
                  {contactData.researchOperations.state}{" "}
                  {contactData.researchOperations.postalCode}
                </span>
                <span>{contactData.researchOperations.country}</span>
              </address>
            </Reveal>

            <Reveal variant="up" delay={280}>
              <div className={styles.links}>
                <a className={styles.primaryLink} href={contactData.emailHref}>
                  {contactData.email}
                </a>
                <a className={styles.secondaryLink} href={contactData.phoneHref}>
                  {contactData.phone}
                </a>
              </div>
            </Reveal>
          </section>
        </Reveal>
      </main> */}
    </div>
  );
}
