import { contactData } from "./contact";

export interface CompanyFact {
  label: string;
  value: string;
  href?: string;
}

export interface CompanyInfo {
  name: string;
  founded: string;
  operatingFrom: string;
  researchAreas: string;
  stage: string;
  enquiries: string;
  enquiriesHref: string;
  facts: CompanyFact[];
}

export const companyData: CompanyInfo = {
  name: "exRNA Therapeutics",
  founded: "2021",
  operatingFrom: contactData.researchOperations.formatted,
  researchAreas:
    "Nucleic-acid structure, oligonucleotide systems and microbial biology",
  stage: "Research and preclinical",
  enquiries: contactData.email,
  enquiriesHref: contactData.emailHref,
  facts: [
    {
      label: "Founded",
      value: "2021",
    },
    {
      label: "Operating from",
      value: contactData.researchOperations.formatted,
    },
    {
      label: "Research areas",
      value:
        "Nucleic-acid structure, oligonucleotide systems and microbial biology",
    },
    {
      label: "Stage",
      value: "Research and preclinical",
    },
    {
      label: "Enquiries",
      value: contactData.email,
      href: contactData.emailHref,
    },
  ],
};
