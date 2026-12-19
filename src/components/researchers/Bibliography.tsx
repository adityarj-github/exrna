import type { Paper } from "@/lib/people/model";
import styles from "./ProfileDetails.module.css";
export function Bibliography({papers}:{papers:Paper[]}){
  const years=Array.from(new Set(papers.map(p=>p.year))).sort().reverse();
  return <section className={styles.history} id="bibliography">
    <h2>Research publications</h2>
    {years.map(year=>{
      const list=papers.filter(p=>p.year===year);
      return <details key={year} name="research-publications">
        <summary>{year} <span>({list.length})</span></summary>
        <ol>{list.map(p=><li key={p.id}>
          <strong>{p.title}</strong>{p.authors&&<p>{p.authors}</p>}<p>{p.journal}</p>
          <div style={{display:"flex",gap:"1rem",flexWrap:"wrap"}}>
            {p.pmid&&<a href={"https://pubmed.ncbi.nlm.nih.gov/"+p.pmid+"/"}>PubMed · {p.pmid} ↗</a>}
            {p.doi&&<a href={"https://doi.org/"+p.doi}>DOI ↗</a>}
            {p.url&&<a href={p.url}>Read article ↗</a>}
          </div>
        </li>)}</ol>
      </details>
    })}
  </section>
}
