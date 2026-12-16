import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { PageMotion } from "@/components/PageMotion";
import styles from "./Contact.module.css";

const description = "We prefer email for anything that needs a considered answer. There is no contact form on this site. The email links below open your email app.";
const email = "admin@exrna.com";
const mail = `mailto:${email}`;
const phone = "tel:+917488879209";

export const metadata: Metadata = { title: "Get in touch | exRNA Therapeutics", description };

export default function ContactPage() {
  return (
    <main>
      <PageHero
        heading="Get in touch"
        description={description}
        backgroundImage="/contact-hero.webp"
        imagePosition="74% 50%"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Contact" }]}
      />
      <PageMotion>
        <div className={styles.content}>
          <section className={styles.layout} aria-labelledby="contact-details">
            <div className={styles.details}>
              <h2 id="contact-details">Contact details</h2>
              <dl>
                <div>
                  <dt>Email</dt>
                  <dd><a href={mail}>{email}</a></dd>
                </div>
                <div>
                  <dt>Phone</dt>
                  <dd><a href={phone}>+91 74888 79209</a></dd>
                </div>
                <div>
                  <dt>Research operations</dt>
                  <dd><address>2nd Floor, Ashok Grande108, 3rd Main Road, 6th Cross, Opp to Elegant Fabrics, Ganganagar, Bengaluru, Karnataka 560032, India</address></dd>
                </div>
              </dl>
              <div className={styles.actions}>
                <a href={mail}>Email us</a>
                <a href={phone}>Call us</a>
              </div>
            </div>
            <div className={styles.enquiries}>
              <article data-reveal="0">
                <h3>General and research enquiries</h3>
                <p>Questions about our areas of work, potential collaboration, or the company itself. Please include enough context in your first message for us to route it to the right person.</p>
                <a href={mail}>{email}</a>
              </article>
              <article data-reveal="60">
                <h3>Careers</h3>
                <p>Expressions of interest are welcome at any time, whether or not a role is open. A short note about your background and interests is the best place to start.</p>
                <a href={mail + "?subject=Expression%20of%20interest"}>Send an expression of interest</a>
              </article>
              <p data-reveal="100"><strong>Please do not send confidential information</strong> in a first message. Email is not a secure channel, and we would rather agree an appropriate route before anything sensitive is exchanged. We are unable to discuss research-stage detail, study designs or results.</p>
            </div>
          </section>
          <section className={styles.expect} aria-labelledby="expect">
            <h2 id="expect" data-reveal="0">What to expect</h2>
            <p data-reveal="50">Please include enough context in your first message for us to route it to the right person. We are unable to discuss research-stage detail, study designs or results.</p>
            <p data-reveal="100">Nothing sent to us is used for marketing, and we do not add correspondents to any mailing list. Our handling of the information you send is described in the <a href="/privacy">privacy notice</a>.</p>
          </section>
        </div>
      </PageMotion>
    </main>
  );
}
