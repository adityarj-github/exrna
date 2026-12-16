import Image from "next/image";
import styles from "./SiteFooter.module.css";

const explore = ["Home", "Science", "Capabilities"];
const company = ["Company", "Careers", "Contact"];
const legal = ["Privacy", "Terms", "Disclaimer"];

function links(labels: string[]) {
  return labels.map((label) => (
    <li key={label}>
      <a href={`https://exrna.com/${label === "Home" ? "index" : label.toLowerCase()}.html`}>
        {label}
      </a>
    </li>
  ));
}

export function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <div className={styles.grid}>
        <div className={styles.brand}>
          <a className={styles.logo} href="/" aria-label="exRNA Therapeutics home">
            <Image src="/exrna-logo-light.png" width={148} height={74} alt="exRNA Therapeutics" />
          </a>
          <p>A research-led biotechnology company working on RNA biology, oligonucleotide systems and microbial research.</p>
          <address>
            2nd Floor, Ashok Grande108, 3rd Main Road, 6th Cross,<br />
            Opp to Elegant Fabrics, Ganganagar, Bengaluru, Bengaluru, Karnataka 560032, India
          </address>
        </div>
        <nav aria-label="Explore">
          <h2>Explore</h2>
          <ul>{links(explore)}</ul>
        </nav>
        <nav aria-label="Company">
          <h2>Company</h2>
          <ul>{links(company)}</ul>
        </nav>
        <nav aria-label="Research">
          <h2>Research</h2>
          <ul>
            <li><a href="/company#researchers">Researchers</a></li>
            <li><a href="/company/researchers/vivek-kumar-dwivedi">Dr. Vivek Kumar Dwivedi</a></li>
            <li><a href="/company/researchers/md-zeyaullah">Md Zeyaullah</a></li>
            <li><a href="/company/researchers/rohit-kumar">Dr. Rohit Kumar</a></li>
            
          </ul>
        </nav>
        <div className={styles.contact}>
          <h2>Contact</h2>
          <ul>
            <li><a href="mailto:admin@exrna.com">admin@exrna.com</a></li>
            <li><a href="tel:+917488879209">+91 74888 79209</a></li>
          </ul>
        </div>
      </div>
      <p className={styles.notice}>
        All work described on this site is at a research or preclinical stage. Nothing on this site is a medical claim, an offer, or a description of an approved product.
      </p>
      <div className={styles.bottom}>
        <p>© 2026 exRNA Therapeutics. All rights reserved.</p>
        <nav aria-label="Copyright and policies">
          <ul>{legal.map((label) => label === "Disclaimer" ? <li key={label}><a href="/disclaimer">{label}</a></li> : label === "Terms" ? <li key={label}><a href="/terms">{label}</a></li> : label === "Privacy" ? <li key={label}><a href="/privacy">{label}</a></li> : links([label]))}</ul>
        </nav>
      </div>
    </footer>
  );
}
