import { Bibliography } from "./Bibliography";
import { PageHero } from "@/components/PageHero";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { PageMotion } from "@/components/PageMotion";
import { publicPeople } from "@/lib/people/store";
import type { Person } from "@/lib/people/model";
import h from "./ProfileDetails.module.css";
import s from "./Researchers.module.css";

function Portrait({person}:{person:Person}){
  return <div className={s.art} aria-hidden="true">
    {person.photo ? <Image unoptimized fill src={person.photo} alt="" /> :
      person.name.replace(/^Dr\.?\s+/i,"").split(/\s+/).filter((_,i,a)=>i===0||i===a.length-1).map(w=>w[0]).join("").toUpperCase()}
  </div>;
}
export async function ResearchPeople({exclude,all=false}:{detailed?:boolean;exclude?:string;all?:boolean}){
  const people=(await publicPeople()).filter(p=>p.slug!==exclude);
  if(!people.length)return all?<section className={s.section}>No published profiles yet.</section>:null;
  return <section className={exclude?s.related:s.section} id="researchers" aria-labelledby="people-title">
    <PageMotion>
      <h2 id="people-title" data-reveal="0">{exclude?"Other researcher profiles":"Researcher profiles"}</h2>
      <div className={s.rows}>
        {(all?people:people.slice(0,3)).map((p,i)=><article className={s.row} key={p.slug} data-reveal={String((i%3)*50)}>
          <Portrait person={p}/>
          <div className={s.copy}><h3>{p.name}</h3><p title={p.focus}>{p.focus}</p>
            <Link prefetch={false} className={s.profileLink} href={"/company/researchers/"+p.slug}
              aria-label={"View profile of "+p.name}>View profile <span aria-hidden="true">↗</span></Link>
          </div>
        </article>)}
      </div>
      {!all&&<Link className={s.viewMore} href="/researchers" prefetch={false}>View more researchers <span aria-hidden="true">↗</span></Link>}
    </PageMotion>
  </section>
}
export async function profileTitle(slug:string){
  const person=(await publicPeople()).find(p=>p.slug===slug);
  return {title:person?person.name+" | exRNA Therapeutics":"Researcher profile",description:person?.focus};
}
export async function ResearchProfile({slug}:{slug:string}){
  const person=(await publicPeople()).find(p=>p.slug===slug);
  if(!person)notFound();
  return <main>
    <PageHero heading="Researcher profile" backgroundImage="/publications-hero.webp" imagePosition="72% 50%"
      description={person.focus} breadcrumbs={[{label:"Home",href:"/"},{label:"Company",href:"/company"},
      {label:"Researchers",href:"/researchers"},{label:person.name}]} />
    <div className={s.layout}>
      <article className={s.biography}>
        <PageMotion>
          <div className={s.identity} data-reveal="0"><Portrait person={person}/><h2>{person.name}</h2></div>
          <div className={h.history} dangerouslySetInnerHTML={{__html:person.bio}}/>
        </PageMotion>
      </article>
      <aside className={s.sidebar} aria-label="Researcher links">
        {!!person.papers?.length&&<div className={s.publications}><Bibliography papers={person.papers}/></div>}
        <ResearchPeople exclude={slug}/>
      </aside>
    </div>
  </main>;
}
