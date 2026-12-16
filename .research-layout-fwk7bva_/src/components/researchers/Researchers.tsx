import { Bibliography, ProfileDetails } from "./ProfileDetails";
import { PageHero } from "@/components/PageHero";
import Link from "next/link";
import Image from "next/image";
import { existsSync } from "node:fs";
import { PageMotion } from "@/components/PageMotion";
import s from "./Researchers.module.css";

const people = [
  {slug: "vivek-kumar-dwivedi", name: "Dr. Vivek Kumar Dwivedi", initials: "VD", focus: "M.Sc. & Ph.D"},
  {slug: "md-zeyaullah", name: "Md Zeyaullah", initials: "MZ", focus: "Senior Research Scientist | Molecular Biology, Nanotechnology, Oligonucleotide Therapeutics & R&D Innovation"},
  {slug: "rohit-kumar", name: "Dr. Rohit Kumar", initials: "RK", focus: "CHIEF SCIENTIST VV BIOTECH PVT.LTD"},
];

function Portrait({ person }: { person: typeof people[number] }) {
  const file = ["webp", "jpg", "jpeg", "png"].map(ext => "/researchers/" + person.slug + "." + ext)
    .find(path => existsSync(process.cwd() + "/public" + path));
  return (
    <div className={s.art} aria-hidden="true">
      {file ? <Image src={file} alt="" fill sizes="100px" /> : person.initials}
    </div>
  );
}

export function ResearchPeople({ detailed = false, exclude }: { detailed?: boolean; exclude?: string }) {
  return (
    <section className={s.section} id="researchers" aria-labelledby="people-title">
      <PageMotion>
        <h2 id="people-title" data-reveal="0">
          {exclude ? "Other researcher profiles" : detailed ? "Researcher profiles" : "Researcher profiles"}
        </h2>
        <div className={s.cards}>
          {people.filter(p => p.slug !== exclude).map((person, i) => (
            <article className={s.card} key={person.slug} data-reveal={String(i * 55)}>
              <Portrait person={person} />
              <h3>{person.name}</h3>
              <p>{person.focus}</p>
              
              <Link className={s.action} href={"/company/researchers/" + person.slug}
                aria-label={"View profile of " + person.name}>View profile <span aria-hidden="true">↗</span></Link>
            </article>
          ))}
        </div>
        {detailed && <Link className={s.action} href="/science/publications">Publications ↗</Link>}
      </PageMotion>
    </section>
  );
}

export function PublicationsPage() {
  return (
    <main>
      <PageHero heading="Publications" backgroundImage="/publications-hero.webp"
        imagePosition="72% 50%"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Science", href: "/science" }, { label: "Publications" }]}
        description="Researcher profiles" />
      <ResearchPeople detailed={false} />
      <section className={s.section} id="references">
        <PageMotion>
          <h2 data-reveal="0">Dr. Vivek Kumar Dwivedi</h2>
          <Bibliography />
        </PageMotion>
      </section>
    </main>
  );
}

export function ResearchProfile({ slug }: { slug: string }) {
  const person = people.find(p => p.slug === slug);
  if (!person) throw new Error("Unknown researcher");
  return (
    <main>
      <PageHero heading="Researcher profile" backgroundImage="/publications-hero.webp"
        imagePosition="72% 50%" description={person.focus}
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Company", href: "/company" },
          { label: "Researchers", href: "/company#researchers" }, { label: person.name }]} />
      <section className={s.section}>
        <PageMotion>
          <div className={s.identity} data-reveal="0">
            <Portrait person={person} />
            <h2>{person.name}</h2>
          </div>
          <ProfileDetails slug={slug} />
        </PageMotion>
      </section>
      <ResearchPeople exclude={slug} />
    </main>
  );
}
