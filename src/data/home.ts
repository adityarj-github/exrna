export interface HeroCta {
  label: string;
  href: string;
  variant: "primary" | "secondary";
}

export interface HeroData {
  eyebrow: string;
  heading: string;
  accentWord: string;
  description: string;
  backgroundImage: string;
  meta: string[];
  ctas: HeroCta[];
}

export interface ResearchCard {
  number: string;
  label: string;
  title: string;
  description: string;
}

export interface WhereWeWorkData {
  eyebrow: string;
  heading: string;
  description: string;
  cta: {
    label: string;
    href: string;
  };
  cards: ResearchCard[];
}

export const heroData: HeroData = {
  eyebrow: "Research-led biotechnology",
  heading: "Precision at the RNA layer",
  accentWord: "RNA",
  description:
    "Advancing nucleic-acid structure, oligonucleotide systems, and microbial biology from foundational research through preclinical discovery.",
  backgroundImage: "/hero.webp",
  meta: [
    "Founded in 2021",
    "Bengaluru, India",
    "Research & Preclinical stage",
  ],
  ctas: [
    {
      label: "Explore our science",
      href: "/science",
      variant: "primary",
    },
    {
      label: "Meet exRNA",
      href: "/company",
      variant: "secondary",
    },
  ],
};

export const whereWeWorkData: WhereWeWorkData = {
  eyebrow: "Scientific position",
  heading: "Where we work",
  description:
    "RNA and oligonucleotide research is our primary focus. Two further areas of research sit alongside it.",
  cta: {
    label: "Read more",
    href: "/science",
  },
  cards: [
    {
      number: "01",
      label: "Primary focus",
      title: "RNA & Oligonucleotide Systems",
      description:
        "We study nucleic-acid sequence and higher-order organization, designing and evaluating oligonucleotide architectures as integrated molecular systems.",
    },
    {
      number: "02",
      label: "Research area",
      title: "CNS & Genetically Driven Biology",
      description:
        "We study central nervous system, neurological, and genetically driven disease biology purely as foundational scientific research areas.",
    },
    {
      number: "03",
      label: "Supporting research",
      title: "Microbial Biology",
      description:
        "We investigate beneficial microbial systems and their molecular outputs as preclinical research platforms through biological characterization.",
    },
  ],
};
