import Image from "next/image";
import { Reveal } from "@/components/Reveal";
import styles from "./ResearchCTA.module.css";

type ResearchCTAProps = {
  label?: string;
  heading?: string;
  description?: string;
  actions?: readonly { label: string; href: string }[];
};

export function ResearchCTA({ label, heading, description, actions }: ResearchCTAProps) {
  return (
    <section className={styles.section} aria-labelledby="research-cta-title">
      <Reveal variant="left" className={styles.frame}>
        <Image
          src="/exrna-research-team.png"
          width={2172}
          height={724}
          sizes="(max-width: 899px) 96vw, 49vw"
          alt="A group of scientists in a laboratory"
          className={styles.photo}
        />
      </Reveal>
      <div className={styles.copy}>
        <Reveal>
          {label && <p className={styles.contactLabel}>{label}</p>}
          <h2 id="research-cta-title" className={styles.title}>{heading ?? "Advancing research through molecular precision."}</h2>
          <p className={styles.description}>{description ?? "Read the science, talk to the company, or look at how we work."}</p>
        </Reveal>
        <Reveal delay={120} className={actions ? styles.customActions : styles.actions}>
          {actions ? actions.map(({ href, label }, index) => (
            <a key={href} href={href} className={index === 0 ? styles.primary : undefined}>
              {label}
            </a>
          )) : (
            <>
              <a className={styles.primary} href="/science.html">Explore our science</a>
              <a href="/contact.html">Contact exRNA</a>
              <a href="/careers.html">Explore careers</a>
            </>
          )}
        </Reveal>
      </div>
    </section>
  );
}
