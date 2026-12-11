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
  description: string;
  aboutHref: string;
  facts: CompanyFact[];
}

export const companyData: CompanyInfo = {
  name: "exRNA Therapeutics",
  founded: "2021",
  operatingFrom: "Bodh Gaya, Bihar",
  researchAreas:
    "Nucleic-acid structure, oligonucleotide systems and microbial biology",
  stage: "Research and preclinical",
  enquiries: contactData.email,
  enquiriesHref: contactData.emailHref,
  description:
    "Founded in 2021, exRNA Therapeutics is a research-led biotechnology company operating from Bodh Gaya, Bihar. Our work spans nucleic-acid structure, oligonucleotide systems and microbial biology, supported by computational, molecular, cell-based and preclinical research capabilities.",
  aboutHref: "https://exrna.com/company.html",
  facts: [
    {
      label: "Founded",
      value: "2021",
    },
    {
      label: "Operating from",
      value: "Bodh Gaya, Bihar",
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
