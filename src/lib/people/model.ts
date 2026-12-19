export type Person = {
  slug:string; name:string; focus:string; bio:string; photo:string;
  papers?:Paper[]; order:number; published:boolean; revision:string;
};
export const email = "info@exrna.com";
export const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export class Invalid extends Error {}
export function validate(raw:Person) {
  if (!raw || ![raw.slug,raw.name,raw.focus,raw.bio,raw.revision].every(x=>typeof x==="string")
      || !slugPattern.test(raw.slug) || raw.slug.length>90 || !raw.name.trim() || raw.name.length>140
      || !raw.focus.trim() || raw.focus.length>420 || !Number.isInteger(raw.order) || raw.order<0
      || raw.order>99999 || typeof raw.published!=="boolean") throw new Invalid("Check name, URL, summary and display order.");
  // Accept only these literal tags. No attributes, scripts, embedded resources or user URLs.
  if(raw.bio.length>60000 || raw.bio.replace(/<\/?(?:p|strong|em|h3|ul|ol|li|blockquote|br|s|u|code)>/g,"").includes("<")
     || !raw.bio.replace(/<[^>]*>/g,"").trim()) throw new Invalid("Enter a biography using the editor's basic formatting only.");
}
export function sortPeople(rows:Person[]){
  return rows.sort((a,b)=>a.order-b.order || a.name.localeCompare(b.name) || a.slug.localeCompare(b.slug));
}
export type Paper={id:string;year:string;title:string;journal:string;authors:string;pmid:string;doi:string;url:string};
export function cleanPapers(input:unknown):Paper[]{
  if(!Array.isArray(input)||input.length>1000||JSON.stringify(input).length>380000)throw new Invalid("The publication list is too large.");
  const ids=new Set<string>();
  return input.map((p:Paper)=>{
    if(!p||![p.id,p.year,p.title,p.journal,p.authors,p.pmid,p.doi,p.url].every(t=>typeof t==="string")
        ||!/^[a-zA-Z0-9-]{1,64}$/.test(p.id)||ids.has(p.id))throw new Invalid("Invalid or duplicate publication ID.");
    ids.add(p.id);
    const year=p.year.trim(),title=p.title.trim(),journal=p.journal.trim(),authors=p.authors.trim();
    const url=p.url.trim(),doi=p.doi.trim().replace(/^https?:\/\/(?:dx\.)?doi\.org\//i,""),pmid=p.pmid.trim();
    if(!/^(?:18|19|20)\d{2}$/.test(year)||!title||title.length>1200||!journal||journal.length>800||authors.length>2000)
      throw new Invalid("Enter a four-digit year, publication title and journal.");
    if(pmid&&!/^\d{1,10}$/.test(pmid))throw new Invalid("PubMed ID must contain digits only.");
    if(doi&&(!/^10\.\d{4,9}\/[^\s]+$/.test(doi)||doi.length>400))throw new Invalid("Check the DOI.");
    if(url){
      let valid=false;
      try{const parsed=new URL(url);valid=parsed.protocol==="https:"&&!parsed.username&&!parsed.password&&url.length<=2000}catch{}
      if(!valid)throw new Invalid("Enter an HTTPS article URL.");
    }
    return {id:p.id,year,title,journal,authors,pmid,doi,url};
  });
}
