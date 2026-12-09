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
  image: string;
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

export interface ProcessStep {
  number: string;
  title: string;
  description: string;
}

export interface HowWeWorkData {
  eyebrow: string;
  headingPrefix: string;
  headingMain: string;
  description: string;
  backgroundImage: string;
  steps: ProcessStep[];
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
      image: "/1st.png",
    },
    {
      number: "02",
      label: "Research area",
      title: "CNS & Genetically Driven Biology",
      description:
        "We study central nervous system, neurological, and genetically driven disease biology purely as foundational scientific research areas.",
      image: "/2nd-card.png",
    },
    {
      number: "03",
      label: "Supporting research",
      title: "Microbial Biology",
      description:
        "We investigate beneficial microbial systems and their molecular outputs as preclinical research platforms through biological characterization.",
      image: "/3rd card.png",
    },
  ],
};

export const howWeWorkData: HowWeWorkData = {
  eyebrow: "How we work",
  headingPrefix: "From question to",
  headingMain: "Preclinical research",
  description:
    "A high-level view of how a research question progresses. It is a conceptual sequence rather than a claim that every project reaches every stage.",
  backgroundImage: "/how-we-work.png",
  steps: [
    {
      number: "01",
      title: "Biological question",
      description:
        "A question is written down, along with what would count as an informative answer.",
    },
    {
      number: "02",
      title: "Target assessment",
      description:
        "Whether the question can be approached at the molecular level is assessed before any design work.",
    },
    {
      number: "03",
      title: "Oligonucleotide design",
      description:
        "Candidate architectures are designed on paper and in silico, weighing specificity against practicality.",
    },
    {
      number: "04",
      title: "Molecular evaluation",
      description:
        "Material is characterized for identity, composition and behaviour under defined conditions.",
    },
    {
      number: "05",
      title: "Functional investigation",
      description:
        "Behaviour is observed in a cell-based context rather than in isolation.",
    },
    {
      number: "06",
      title: "Preclinical research",
      description:
        "Research-stage evaluation. Findings are treated as provisional; no clinical or human-subject work is conducted.",
    },
  ],
};
