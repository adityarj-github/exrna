import { ResearchCTA } from "@/components/home/ResearchCTA";
import { ScienceCapabilities } from "./ScienceCapabilities";
import { ScienceMicrobial } from "./ScienceMicrobial";
import { ScienceCns } from "./ScienceCns";
import { RnaStructure } from "./RnaStructure";
import { ScienceAreas } from "./ScienceAreas";
import type { Metadata } from "next";
import { PageMotion } from "@/components/PageMotion";
import styles from "./ProgrammeQuestion.module.css";
import { PageHero } from "@/components/PageHero";

const description =
  "Our research sits where sequence information becomes molecular shape, and where molecular shape becomes behaviour. This page describes that work conceptually.";

export const metadata: Metadata = {
  title: "Science | exRNA Therapeutics",
  description,
};

export default function SciencePage() {
  return (
    <main>
      <PageHero
        backgroundImage="/science-hero.png"
        imagePosition="62% 48%"
        heading="Working at the RNA layer"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Science" }]}
        description={description}
      />
      <PageMotion>
        <section className={styles.question} aria-labelledby="programme-question">
          <h2 id="programme-question" data-reveal="0">The question underneath the programme</h2>
          <p data-reveal="75">
            A nucleic acid can be written down as a string of letters. That description is accurate and almost entirely insufficient. The same string folds, pairs with itself and with its neighbours, and takes on shapes that persist or change depending on its surroundings. Behaviour follows from that arrangement at least as much as from the letters themselves.
          </p>
          <p data-reveal="140">
            Our programme is organized around the space between those two descriptions: what can be read from sequence alone, what only emerges once organization is taken into account, and where the boundary between them sits. That question is what we mean by working at the RNA layer, and it is why our other areas of research sit close to it rather than apart from it.
          </p>
        </section>
      </PageMotion>
      <ScienceAreas />
      <RnaStructure />
      <ScienceCns />
      <ScienceMicrobial />
      <ScienceCapabilities />
      
      <ResearchCTA
        heading="Questions about the research"
        description="If you are a researcher, prospective collaborator or student with a question about our areas of work, we are glad to hear from you."
        actions={[
          { label: "Email us", href: "mailto:admin@exrna.com" },
          { label: "Contact details", href: "https://exrna.com/contact.html" },
        ]}
      />
    </main>
  );
}
