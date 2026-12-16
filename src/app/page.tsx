import { ResearchCTA } from "@/components/home/ResearchCTA";
import { CnsBiology } from "@/components/home/CnsBiology";
import { About } from "@/components/home/About";
import { Capabilities } from "@/components/home/Capabilities";
import HomeLoader from "./HomeLoader";
import { Hero } from "@/components/home/hero";
import { HowWeWork } from "@/components/home/HowWeWork";
import { MicrobialBiology } from "@/components/home/MicrobialBiology";
import { ResearchPrinciples } from "@/components/home/ResearchPrinciples";
import { WhereWeWork } from "@/components/home/WhereWeWork";
import styles from "./page.module.css";

export default function Home() {
  return (
    <div className={styles.page}>
      <HomeLoader />
      <Hero />
      <About />
      <HowWeWork />
      <WhereWeWork />
      <div className={styles.researchPair}>
        <CnsBiology />
        <MicrobialBiology />
      </div>
      <Capabilities />
      <ResearchPrinciples />
      
      <ResearchCTA />
    </div>
  );
}
