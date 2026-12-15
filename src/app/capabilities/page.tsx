import { CapabilityPrinciples } from "./CapabilityPrinciples";
import { CapabilitiesTogether } from "./CapabilitiesTogether";
import { CapabilitiesGrid } from "./CapabilitiesGrid";
import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";

const description =
  "Computational, molecular, cell-based and preclinical research capabilities, described in broad terms and supported by documented research records.";

export const metadata: Metadata = {
  title: "Our research capabilities | exRNA Therapeutics",
  description,
};

export default function CapabilitiesPage() {
  return (
    <main>
      <PageHero
        backgroundImage="/capabilities-hero.png"
        imagePosition="70% 50%"
        heading="Our research capabilities"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Capabilities" }]}
        description={description}
      />
      <CapabilitiesGrid />
      <CapabilitiesTogether />
      <CapabilityPrinciples />
    </main>
  );
}
