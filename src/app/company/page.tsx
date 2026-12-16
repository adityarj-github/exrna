import { ResearchPeople } from "@/components/researchers/Researchers";
import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { PageMotion } from "@/components/PageMotion";
import styles from "./Company.module.css";

const description = "Founded in 2021, exRNA Therapeutics is a research-led biotechnology company operating from Bodh Gaya, Bihar. Our work spans nucleic-acid structure, oligonucleotide systems and microbial biology, supported by computational, molecular, cell-based and preclinical research capabilities.";

export const metadata: Metadata = {
  title: "About exRNA Therapeutics",
  description,
};

export default function CompanyPage() {
  return (
    <main>
      <PageHero
        backgroundImage="/company-hero.webp"
        imagePosition="73% 32%"
        heading="About exRNA Therapeutics"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Company" }]}
        description={description}
      />
      <PageMotion>
        <div className={styles.body}>
          <section aria-labelledby="our-research">
            <h2 id="our-research" data-reveal="0">Our research</h2>
            <p data-reveal="60">
              Our work spans three connected areas: nucleic-acid structure and higher-order organization,
              oligonucleotide systems, and beneficial microbial biology. Each is described at a conceptual
              level on our <a href="/science">science page</a>.
            </p>
            <p data-reveal="120">
              That research is supported by computational, molecular, cell-based and preclinical capabilities,
              together with the research records that accompany them. All work is at a research or preclinical stage.
            </p>
            <div className={styles.panel}>
              <h3 data-reveal="0">Responsible scientific communication</h3>
              <p data-reveal="60">
                We hold ourselves to a written standard for what may be said publicly about our research.
                It rules out therapeutic, comparative and outcome claims, and keeps research-stage detail,
                including molecular designs, materials, methods and results, outside our public materials.
              </p>
              <p data-reveal="120">
                That standard is published in this website&apos;s source rather than kept internal, so
                anyone can see the basis on which these pages are written.
              </p>
            </div>
          </section>
          <dl className={styles.facts} aria-label="Company details">
            <div><dt>Founded</dt><dd>2021</dd></div>
            <div>
              <dt>Address</dt>
              <dd>2nd Floor, Ashok Grande108, 3rd Main Road, 6th Cross, Opp to Elegant Fabrics, Ganganagar, Bengaluru, Karnataka 560032, India</dd>
            </div>
            <div>
              <dt>Research areas</dt>
              <dd>Nucleic-acid structure, oligonucleotide systems and microbial biology</dd>
            </div>
            <div><dt>Stage</dt><dd>Research and preclinical</dd></div>
            <div><dt>Enquiries</dt><dd><a href="mailto:admin@exrna.com">admin@exrna.com</a></dd></div>
          </dl>
        </div>
      </PageMotion>
    <ResearchPeople detailed />
    </main>
  );
}
