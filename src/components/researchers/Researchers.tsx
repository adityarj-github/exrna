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

export function ResearchPeople({ exclude }: { detailed?: boolean; exclude?: string }) {
  return (
    <section className={exclude ? s.related : s.section} id="researchers" aria-labelledby="people-title">
      <PageMotion>
        <h2 id="people-title" data-reveal="0">{exclude ? "Other researcher profiles" : "Researcher profiles"}</h2>
        <div className={s.rows}>
          {people.filter(p => p.slug !== exclude).map((p, index) => (
            <article className={s.row} key={p.slug} data-reveal={String(index * 50)}>
              <Portrait person={p} />
              <div className={s.copy}>
                <h3>{p.name}</h3>
                <p title={p.focus}>{p.focus}</p>
                <Link className={s.profileLink} href={"/company/researchers/" + p.slug}
                  aria-label={"View profile of " + p.name}>View profile <span aria-hidden="true">↗</span></Link>
              </div>
            </article>
          ))}
        </div>
      </PageMotion>
    </section>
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
      <div className={s.layout}>
        <article className={s.biography}>
          <PageMotion>
            <div className={s.identity} data-reveal="0">
              <Portrait person={person} />
              <h2>{person.name}</h2>
            </div>
            <ProfileDetails slug={slug} />
          </PageMotion>
        </article>
        <aside className={s.sidebar} aria-label="Researcher links">
          {slug === "vivek-kumar-dwivedi" && <div className={s.publications}><Bibliography /></div>}
          <ResearchPeople exclude={slug} />
        </aside>
      </div>
    </main>
  );
}
