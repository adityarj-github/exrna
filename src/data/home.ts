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
