export interface HeroCta {
  label: string;
  href: string;
  variant: "primary" | "secondary";
}

export interface HeroData {
  heading: string;
  accentWord: string;
  description: string;
  backgroundImage: string;
  ctas: HeroCta[];
}

export const heroData: HeroData = {
  heading: "Precision at the RNA layer",
  accentWord: "RNA",
  description:
    "Advancing nucleic-acid structure, oligonucleotide systems, and microbial biology from foundational research through preclinical discovery.",
  backgroundImage: "/hero.webp",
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
