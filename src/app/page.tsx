import { CnsBiology } from "@/components/home/CnsBiology";
import { Hero } from "@/components/home/hero";
import { HowWeWork } from "@/components/home/HowWeWork";
import { MicrobialBiology } from "@/components/home/MicrobialBiology";
import { WhereWeWork } from "@/components/home/WhereWeWork";
import styles from "./page.module.css";

export default function Home() {
  return (
    <div className={styles.page}>
      <Hero />
      <WhereWeWork />
      <HowWeWork />
      <CnsBiology />
      <MicrobialBiology />
    </div>
  );
}
