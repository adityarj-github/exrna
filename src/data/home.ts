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

export interface CapabilityCard {
  title: string;
  description: string;
  href: string;
  image: string;
}

export interface CapabilitiesData {
  eyebrow: string;
  heading: string;
  description: string;
  cards: CapabilityCard[];
}

export interface ResearchPrinciple {
  title: string;
  description: string;
}

export interface ResearchPrinciplesData {
  eyebrow: string;
  heading: string;
  image: string;
  principles: ResearchPrinciple[];
}

export interface CnsQuestion {
  number: string;
  text: string;
}

export interface CnsBiologyData {
  eyebrow: string;
  headingMain: string;
  headingSub: string;
  lead: string;
  body: string;
  image: string;
  video: string;
  poster: string;
  areasLabel: string;
  disclaimer: string;
  questions: CnsQuestion[];
}

export interface MicrobialBiologyData {
  eyebrow: string;
  headingMain: string;
  headingSub: string;
  lead: string;
  body: string;
  poster: string;
  video: string;
  researchPoints: {
    title: string;
    description: string;
  }[];
  disclaimer: string;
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

export const capabilitiesData: CapabilitiesData = {
  eyebrow: "Capabilities",
  heading: "Our research capabilities",
  description:
    "Computational, molecular, cell-based and preclinical research capabilities, supported by documented research records.",
  cards: [
    {
      title: "Computational & sequence–structure analysis",
      description:
        "Computational analysis relating sequence information to structural possibility, used to frame research questions before laboratory work.",
      href: "https://exrna.com/capabilities.html#computational",
      image:
        "/exrna-capabilities-visuals-webp/01-computational-sequence-structure.webp",
    },
    {
      title: "Molecular characterization",
      description:
        "Characterization of molecular material to establish identity, composition and behaviour under defined research conditions.",
      href: "https://exrna.com/capabilities.html#characterization",
      image:
        "/exrna-capabilities-visuals-webp/02-molecular-characterization.webp",
    },
    {
      title: "Cell-based research",
      description:
        "Cell-based research used to observe molecular behaviour in a biological context rather than in isolation.",
      href: "https://exrna.com/capabilities.html#cell-based",
      image: "/exrna-capabilities-visuals-webp/03-cell-based-research.webp",
    },
    {
      title: "Preclinical evaluation",
      description:
        "Evaluation at a research and preclinical stage. No clinical or human-subject research is conducted or described.",
      href: "https://exrna.com/capabilities.html#preclinical",
      image: "/exrna-capabilities-visuals-webp/04-preclinical-evaluation.webp",
    },
    {
      title: "Research quality & documentation",
      description:
        "Documentation and record-keeping that allow an observation to be traced back to the conditions that produced it.",
      href: "https://exrna.com/capabilities.html#quality",
      image:
        "/exrna-capabilities-visuals-webp/05-research-quality-documentation.webp",
    },
  ],
};

export const researchPrinciplesData: ResearchPrinciplesData = {
  eyebrow: "Research principles",
  heading: "How we describe our work",
  image: "/research-principle.png",
  principles: [
    {
      title: "Research and preclinical stage",
      description:
        "All work described publicly is at a research or preclinical stage. We do not describe clinical activity, approved products or regulatory outcomes.",
    },
    {
      title: "No therapeutic or comparative claims",
      description:
        "Our public materials make no claim of therapeutic benefit, no comparison to any other approach or product, and no assertion about outcomes.",
    },
    {
      title: "Deliberate disclosure",
      description:
        "We describe our areas of research at a high level. Research-stage detail ,  including molecular designs, materials, methods and results ,  is not published.",
    },
    {
      title: "Careful language",
      description:
        "We aim to be precise about what is established and what is not. Where a question is unresolved, we describe it as unresolved.",
    },
  ],
};

export const cnsBiologyData: CnsBiologyData = {
  eyebrow: "Research area / 01",
  headingMain: "CNS & GENETICALLY",
  headingSub: "driven biology",
  lead: "Neurological and genetically driven disease biology is one of the areas we study. Our interest is in the molecular organization underneath it.",
  body: "Conditions with a genetic basis are, at some level, questions about sequence and about what the molecular machinery does with it. That is the level at which we work, and it is why this biology sits close to our RNA and oligonucleotide research rather than apart from it.",
  image: "/research-area.png",
  video: "/research-area-vdo-pingpong.mp4",
  poster: "/research-area-vdo.webp",
  areasLabel: "Primary area of research",
  disclaimer:
    "This is early-stage research. We are not describing a clinical programme, a candidate, a molecular target or a route into any tissue, and nothing on this page should be read as a claim about treating a neurological condition.",
  questions: [
    {
      number: "01",
      text: "How sequence-level differences relate to molecular behaviour",
    },
    {
      number: "02",
      text: "How higher-order organization varies between biological contexts",
    },
    {
      number: "03",
      text: "What can be characterized reliably, and what cannot yet be",
    },
  ],
};

export const microbialBiologyData: MicrobialBiologyData = {
  eyebrow: "Research area / 02",
  headingMain: "Microbial biology",
  headingSub: "as a research platform",
  lead: "We study beneficial microbial systems and the molecules they produce as serious preclinical research,  not as a consumer or wellness product.",
  body: "Microbial communities are productive molecular systems. They generate a wide range of outputs, respond to their environment, and maintain organization across scales far larger than a single cell, which makes them a useful place to ask questions about molecular organization.\n\nOur work here is characterization and biological investigation at a research and preclinical stage.",
  poster: "/research-area-vdo-a2.webp",
  video: "/research-area-vdo-a2-pingpong.mp4",
  researchPoints: [
    {
      title: "Characterization",
      description:
        "Establishing identity, composition and behaviour of microbial material under defined research conditions.",
    },
    {
      title: "Biological investigation",
      description:
        "Studying molecular outputs and how they behave in a controlled biological context.",
    },
    {
      title: "Candidate assessment",
      description:
        "Assessing which research candidates merit further study, on written criteria set in advance.",
    },
    {
      title: "Preclinical research",
      description:
        "Research-stage evaluation only. No clinical or human-subject work is conducted or described.",
    },
  ],
  disclaimer: "We publish no strain identity, no formulation and no product claim of any kind.",
};
