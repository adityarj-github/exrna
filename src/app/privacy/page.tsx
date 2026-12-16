import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { PageMotion } from "@/components/PageMotion";
import styles from "./Privacy.module.css";

const description = "This website is built to collect as little as possible. It has no analytics, no trackers, no advertising and no non-essential cookies.";
export const metadata: Metadata = { title: "Privacy notice | exRNA Therapeutics", description };

const address = "2nd Floor, Ashok Grande108, 3rd Main Road, 6th Cross, Opp to Elegant Fabrics, Ganganagar, Bengaluru, Karnataka 560032, India";
const email = <a href="mailto:admin@exrna.com">admin@exrna.com</a>;

const sections = [
  {
    id: "who", title: "Who this notice is from",
    content: <p>This notice applies to exRNA Therapeutics and to this website at <a href="https://www.exrna.com">https://www.exrna.com</a>. Our research operations are at {address}. If you have a question about anything here, write to {email}.</p>,
  },
  {
    id: "collection", title: "What this website collects",
    content: <>
      <p>Nothing. There is no analytics package, no tag manager, no advertising pixel, no social embed and no third-party script on any page. We do not set cookies, and because we set none there is no cookie banner to dismiss.</p>
      <p>Every asset on this site, including styles, images, icons and the small amount of JavaScript, is served from our own domain. Your browser is not asked to contact any other service in order to display these pages.</p>
    </>,
  },
  {
    id: "server-logs", title: "Server logs",
    content: <p>Like any website, this one is delivered by a hosting provider, which may record technical request information such as an IP address, the page requested, a timestamp and a browser user-agent string. These logs exist to keep the service running and secure. We do not use them to build profiles of visitors, and we do not combine them with any other information.</p>,
  },
  {
    id: "correspondence", title: "If you contact us",
    content: <>
      <p>When you email or call us, we receive whatever you choose to send, including your name, contact details, and the content of your message. We use that information only to respond to you and to keep a record of the correspondence.</p>
      <p>We keep enquiry correspondence for as long as it remains relevant to the reason it was sent, and then delete it. We do not sell it, we do not use it for marketing, and we do not add correspondents to any mailing list. Career expressions of interest are kept for a reasonable period in case a suitable opportunity opens, and you may ask us to delete yours at any time.</p>
      <p>Email is not a secure channel. Please do not send confidential or sensitive information in a first message.</p>
    </>,
  },
  {
    id: "sharing", title: "Sharing",
    content: <p>We do not share personal information with third parties for their own purposes. The only third parties that necessarily handle it are our hosting and email providers, acting on our behalf in order to deliver this website and our email service. We may disclose information where we are legally required to.</p>,
  },
  {
    id: "choices", title: "Your choices",
    content: <p>You may ask us what correspondence of yours we hold, ask for a copy, ask us to correct it, or ask us to delete it. Write to {email} and we will respond within a reasonable period. Because this site collects nothing on its own, in most cases the only information we hold about you is the correspondence you sent us.</p>,
  },
  {
    id: "children", title: "Children",
    content: <p>This website is intended for a professional and scientific audience. It is not directed at children, and we do not knowingly collect information from them.</p>,
  },
  {
    id: "changes", title: "Changes to this notice",
    content: <p>If we change how we handle personal information, we will update this page and the date shown above. If we ever introduce analytics or any other form of measurement, we will say so here before it is switched on.</p>,
  },
  {
    id: "contact", title: "Contact",
    content: <address>
      <p><strong>Email</strong> {email}</p>
      <p><strong>Phone</strong> <a href="tel:+917488879209">+91 74888 79209</a></p>
      <p><strong>Post</strong> {address}</p>
    </address>,
  },
];

export default function PrivacyPage() {
  return (
    <main>
      <PageHero heading="Privacy notice" description={description}
        backgroundImage="/privacy-hero.webp" imagePosition="75% 50%"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Privacy notice" }]} />
      <div className={styles.notice}>
        <p className={styles.date}>Last updated <time dateTime="2026-08-17">17 August 2026</time></p>
        <div className={styles.layout}>
          <nav aria-label="Privacy notice sections" className={styles.index}>
            <h2>On this page</h2>
            {sections.map(({id, title}) => <a key={id} href={"#" + id}>{title}</a>)}
          </nav>
          <PageMotion>
            {sections.map(({id, title, content}) => (
              <section key={id} id={id} className={styles.topic} aria-labelledby={id + "-title"}>
                <h2 id={id + "-title"} data-reveal="0">{title}</h2>
                {content}
              </section>
            ))}
          </PageMotion>
        </div>
      </div>
    </main>
  );
}
