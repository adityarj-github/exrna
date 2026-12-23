"use client";
import {useEffect,useRef,useState,type FormEvent} from "react";
import {EditorContent,useEditor} from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "next/image";
import {sortPeople,type Person,type Paper} from "@/lib/people/model";
import s from "./admin.module.css";

type Result={rows?:Person[];row?:Person;error?:string};
async function api(action:string,fields:Record<string,unknown>={}):Promise<Result>{
  try{
    const r=await fetch("/api/admin/researchers",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action,...fields}),cache:"no-store"});
    return await r.json();
  }catch{return {error:"Connection failed. Please try again."}}
}
async function portrait(file:File){
  if(!["image/png","image/jpeg","image/webp"].includes(file.type)||file.size>8*1024*1024)throw Error();
  const bitmap=await createImageBitmap(file);
  const canvas=document.createElement("canvas");
  canvas.width=canvas.height=640;
  const side=Math.min(bitmap.width,bitmap.height);
  const ctx=canvas.getContext("2d");
  if(!ctx){bitmap.close();throw Error()}
  ctx.drawImage(bitmap,(bitmap.width-side)/2,(bitmap.height-side)*.32,side,side,0,0,640,640);
  bitmap.close();
  const result=canvas.toDataURL("image/webp",.86);
  if(!result.startsWith("data:image/webp")||result.length>680000)throw Error();
  return result;
}
function Photo({row}:{row:Person}){
  return <span className={s.photo}>{row.photo?<Image src={row.photo} alt="" width={64} height={64} unoptimized/>:row.name.replace(/^Dr\. /,"").slice(0,1)||"+"}</span>
}
function Edit({initial,cancel,saved}:{initial:Person;cancel:()=>void;saved:(p:Person)=>void}){
  const [row,set]=useState(initial),[upload,setUpload]=useState(""),[busy,lock]=useState(false),[message,notify]=useState("");
  const [preview,setPreview]=useState(initial.bio);
  const editor=useEditor({onUpdate:({editor})=>setPreview(editor.getHTML()),immediatelyRender:false,extensions:[StarterKit.configure({heading:{levels:[3]},link:false,codeBlock:false,horizontalRule:false})],
    content:row.bio,editorProps:{attributes:{"aria-label":"Biography",role:"textbox","aria-multiline":"true"}}});
  const slug=(name:string)=>name.normalize("NFKD").toLowerCase().replace(/[\u0300-\u036f]/g,"").replace(/^dr\.?\s+/,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,90);
  async function save(e:FormEvent){
    e.preventDefault();
    if(!editor||editor.isEmpty){notify("Add a biography.");return}
    lock(true);
    const r=await api("save",{row:{...row,bio:editor.getHTML()},upload,remove:!row.photo});
    lock(false);
    if(r.row)saved(r.row);else notify(r.error||"Unable to save.");
  }
  return <div className={s.split}><form onSubmit={save} className={s.panel}>
    <h2>{initial.revision?"Edit researcher":"Add researcher"}</h2>
    <fieldset disabled={busy}>
      <div className={s.line}><Photo row={{...row,photo:upload||row.photo}}/>
        <label>Portrait · JPEG, PNG or WebP up to 8 MB
          <input type="file" accept="image/png,image/jpeg,image/webp" onChange={async e=>{
            const file=e.target.files?.[0];if(!file)return;
            e.target.value="";lock(true);notify("");
            try{setUpload(await portrait(file))}catch{notify("Choose a valid smaller image.")}finally{lock(false)}
          }}/>
        </label>
        {(row.photo||upload)&&<button type="button" onClick={()=>{setUpload("");set({...row,photo:""})}}>Remove photo</button>}
      </div>
      <div className={s.fields}>
        <label>Full name<input required maxLength={140} value={row.name} onChange={e=>set({...row,name:e.target.value,slug:initial.revision?row.slug:slug(e.target.value)})}/></label>
        <label>Profile URL ending<input required disabled={!!initial.revision} maxLength={90} pattern="[a-z0-9]+(-[a-z0-9]+)*" value={row.slug} onChange={e=>set({...row,slug:e.target.value})}/></label>
      </div>
      <label>Title or short summary<textarea rows={2} required maxLength={420} value={row.focus} onChange={e=>set({...row,focus:e.target.value})}/></label>
      <div>Biography</div>
      {editor&&<div className={s.toolbar}>{[
        {label:"Bold",run:()=>editor.chain().focus().toggleBold().run()},
        {label:"Italic",run:()=>editor.chain().focus().toggleItalic().run()},
        {label:"Underline",run:()=>editor.chain().focus().toggleUnderline().run()},
        {label:"Heading",run:()=>editor.chain().focus().toggleHeading({level:3}).run()},
        {label:"Bullets",run:()=>editor.chain().focus().toggleBulletList().run()},
        {label:"Numbered list",run:()=>editor.chain().focus().toggleOrderedList().run()},
        {label:"Undo",run:()=>editor.chain().focus().undo().run()},
        {label:"Redo",run:()=>editor.chain().focus().redo().run()}
      ].map(t=><button key={t.label} type="button" onClick={t.run}>{t.label}</button>)}</div>}
      <EditorContent className={s.editor} editor={editor}/>
      <div className={s.line}>
        <label>Display order<input type="number" min={0} max={99999} required value={row.order} onChange={e=>set({...row,order:Number(e.target.value)})}/></label>
        <label><input type="checkbox" checked={row.published} onChange={e=>set({...row,published:e.target.checked})}/> Published</label>
      </div>
      <p role="alert">{message}</p>
      <div className={s.line}><button className={s.primary} disabled={!editor}>{busy?"Working…":row.published?"Save and publish":"Save as draft"}</button>
        <button type="button" onClick={cancel}>Cancel</button></div>
    </fieldset>
  </form>
  <aside className={s.preview}>
    <span className={s.kicker}>Profile preview</span>
    <Photo row={{...row,photo:upload||row.photo}}/>
    <h2>{row.name||"Researcher name"}</h2>
    <p>{row.focus||"Title or short summary"}</p>
    <div className={s.previewText} dangerouslySetInnerHTML={{__html:preview}}/>
    <small>{row.papers?.length??0} publications</small>
    <p>Manage publications after saving the profile.</p>
  </aside></div>
}
type Tab="Overview"|"Researchers"|"Publications";
const paths={
  Overview:"M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
  Researchers:"M16 21v-2a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v2 M9 3a4 4 0 1 1 0 8 4 4 0 1 1 0-8 M16 3a4 4 0 0 1 0 8 M18 14q4 1 4 6",
  Publications:"M12 6Q7 2 2 4v15q5-2 10 2 5-4 10-2V4q-5-2-10 2v15",
};
function Icon({name}:{name:Tab}){
  return <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round"><path d={paths[name]}/></svg>
}
type Selection={person:Person;paper?:Paper};
function PaperEditor({selection,rows,close,saved}:{selection:Selection;rows:Person[];close:()=>void;saved:(p:Person)=>void}){
  const dialog=useRef<HTMLDialogElement>(null);
  const [owner,choose]=useState(selection.person);
  const [paper,set]=useState<Paper>(()=>selection.paper??{id:crypto.randomUUID(),title:"",journal:"",year:String(new Date().getFullYear()),authors:"",pmid:"",url:"",doi:""});
  const [busy,lock]=useState(false),[error,notify]=useState("");
  useEffect(()=>{const d=dialog.current;d?.showModal();return()=>d?.close()},[]);
  async function commit(remove:boolean){
    if(remove&&!confirm("Remove this publication from "+owner.name+"?"))return;
    const papers=owner.papers??[];
    const updated=remove?papers.filter(p=>p.id!==paper.id):selection.paper?papers.map(p=>p.id===paper.id?paper:p):[paper,...papers];
    lock(true);
    const r=await api("save",{row:{...owner,papers:updated}});
    lock(false);
    if(r.row)saved(r.row);else notify(r.error||"Save failed.");
  }
  return <dialog data-lenis-prevent="" ref={dialog} className={s.modal} aria-labelledby="paper-title" onCancel={e=>{e.preventDefault();if(!busy)close()}}>
    <form onSubmit={e=>{e.preventDefault();void commit(false)}}>
      <fieldset disabled={busy}>
        <div className={s.line}><h2 id="paper-title">{selection.paper?"Edit publication":"Add publication"}</h2><button type="button" onClick={close} aria-label="Close">✕</button></div>
        <label>Researcher<select disabled={!!selection.paper} value={owner.slug} onChange={e=>choose(rows.find(r=>r.slug===e.target.value)!)}>
          {rows.map(r=><option key={r.slug} value={r.slug}>{r.name}</option>)}
        </select></label>
        <label>Publication title<textarea required rows={2} maxLength={1200} value={paper.title} onChange={e=>set({...paper,title:e.target.value})}/></label>
        <label>Authors (optional)<input maxLength={2000} value={paper.authors} onChange={e=>set({...paper,authors:e.target.value})}/></label>
        <label>Journal, volume and pages<input required maxLength={800} value={paper.journal} onChange={e=>set({...paper,journal:e.target.value})}/></label>
        <div className={s.fields}>
          <label>Year<input required inputMode="numeric" pattern="[0-9]{4}" maxLength={4} value={paper.year} onChange={e=>set({...paper,year:e.target.value})}/></label>
          <label>PubMed ID (optional)<input inputMode="numeric" maxLength={10} value={paper.pmid} onChange={e=>set({...paper,pmid:e.target.value})}/></label>
        </div>
        <label>DOI (optional)<input placeholder="10.…" value={paper.doi} onChange={e=>set({...paper,doi:e.target.value})}/></label>
        <label>Article URL (optional)<input type="url" placeholder="https://" value={paper.url} onChange={e=>set({...paper,url:e.target.value})}/></label>
        <p>{owner.published?"Saving updates this public profile.":"This profile is a draft. Its papers will appear when published."}</p>
        {error&&<p role="alert">{error}</p>}
        <div className={s.line}>
          <button className={s.primary}>{busy?"Saving…":"Save publication"}</button>
          {selection.paper&&<button type="button" className={s.danger} onClick={()=>void commit(true)}>Remove publication</button>}
        </div>
      </fieldset>
    </form>
  </dialog>
}
export default function PeopleAdmin(){
  const [rows,setRows]=useState<Person[]|null>(null),[editing,edit]=useState<Person|null>(null);
  const [message,notify]=useState(""),[busy,lock]=useState(true);
  const [tab,select]=useState<Tab>("Overview"),[query,search]=useState(""),[owner,filter]=useState(""),[year,chooseYear]=useState("");
  const [visibility,show]=useState("all");
  const [selection,open]=useState<Selection|null>(null);
  useEffect(()=>{let live=true;void api("list").then(r=>{if(live){setRows(r.rows??null);lock(false);if(r.error&&r.error!=="Sign in to continue.")notify(r.error)}});return()=>{live=false}},[]);
  async function login(e:FormEvent<HTMLFormElement>){
    e.preventDefault();const fields=new FormData(e.currentTarget);lock(true);
    const result=await api("login",Object.fromEntries(fields));
    setRows(result.rows??null);notify(result.error||"");lock(false);
  }
  if(!rows)return <main className={s.main}><div className={s.login}>
    <form className={s.panel} onSubmit={login}>
      <span className={s.kicker}>exRNA Therapeutics</span><h1>Admin sign in</h1>
      <label>Email<input type="email" name="email" autoComplete="username" required/></label>
      <label>Password<input type="password" name="password" autoComplete="current-password" required/></label>
      {message&&<p role="alert">{message}</p>}
      <button className={s.primary} disabled={busy}>{busy?"Please wait…":"Sign in"}</button>
      <a href="/">Return to website ↗</a>
    </form></div></main>;
  const papers=rows.flatMap(person=>(person.papers??[]).map(paper=>({person,paper}))).sort((a,b)=>Number(b.paper.year)-Number(a.paper.year));
  const years=Array.from(new Set(papers.map(x=>x.paper.year)));
  const q=query.toLowerCase().trim();
  const filtered=rows.filter(r=>(visibility==="all"||r.published===(visibility==="published"))&&(r.name+" "+r.focus).toLowerCase().includes(q));
  const results=papers.filter(({person, paper:p})=>(!owner||owner===person.slug)&&(!year||year===p.year)&&[person.name,p.title,p.journal,p.authors,p.doi,p.pmid].join(" ").toLowerCase().includes(q));
  function go(next:Tab,slug=""){
    if(editing&&!confirm("Leave this editor and discard unsaved changes?"))return;
    select(next);show("all");edit(null);search("");filter(slug);chooseYear("");notify("");
  }
  function saved(p:Person){
    setRows(prev=>sortPeople([...(prev??[]).filter(x=>x.slug!==p.slug),p]));
    if(selection){filter(p.slug);chooseYear("");search("")}
    edit(null);open(null);notify("Saved. Public updates can take a minute or longer.");
  }
  function start(p:Person){go("Researchers");edit(p)}
  return <main className={s.main}>
    <div className={s.shell}>
      <aside className={s.sidebar}>
        <a className={s.brand} href="/"><Image src="/brand/exrna-admin-logo.webp" alt="exRNA Therapeutics" width={400} height={200} unoptimized /></a>
        <small>Research administration</small>
        <nav aria-label="Administration">{(Object.keys(paths) as Tab[]).map(t=><button key={t} aria-current={tab===t?"page":undefined} onClick={()=>go(t)}><Icon name={t}/>{t}</button>)}</nav>
        <a target="_blank" rel="noreferrer" href="/researchers">Public directory ↗</a>
        <div className={s.account}><small>info@exrna.com</small>
          <button onClick={async()=>{if(editing&&!confirm("Discard unsaved changes and sign out?"))return;const r=await api("logout");if(!r.error){edit(null);setRows(null);select("Overview");search("");filter("");chooseYear("")}notify(r.error||"")}}>Sign out</button></div>
      </aside>
      <div className={s.wrap}>
        <div className={s.line}><div><span className={s.kicker}>Workspace / {tab}</span>
          <h1>{editing?"Profile editor":tab==="Overview"?"Research directory":tab}</h1></div>
          {!editing&&(tab==="Publications"?<button disabled={!rows.length} className={s.primary} onClick={()=>open({person:rows.find(r=>r.slug===owner)??rows[0]})}>+ Add publication</button>:
          <button className={s.primary} onClick={()=>start({name:"",slug:"",focus:"",photo:"",bio:"",order:Math.min(99999,(rows.at(-1)?.order??0)+10),revision:"",published:false,papers:[]})}>+ Add researcher</button>)}
        </div>
        {message&&<p role="status">{message}</p>}
        {editing?<Edit initial={editing} cancel={()=>edit(null)} saved={saved}/>:<>
          {tab==="Overview"&&<div className={s.stats}>
            <button onClick={()=>go("Researchers")}>Researchers<b>{rows.length}</b></button>
            <button onClick={()=>{go("Researchers");show("published")}}>Published profiles<b>{rows.filter(r=>r.published).length}</b></button>
            <button onClick={()=>go("Publications")}>Publications<b>{papers.length}</b></button>
          </div>}
          {tab==="Overview"?<div className={s.overview}>
            <section className={s.list}>
              <div className={s.line}><h2>Company profiles</h2><button onClick={()=>go("Researchers")}>Manage all ↗</button></div>
              {rows.filter(r=>r.published).slice(0,3).map(r=><div key={r.slug} className={s.line}>
                <Photo row={r}/><div className={s.grow}><strong>{r.name}</strong><p>{r.focus}</p></div>
                <button onClick={()=>start(r)}>Edit</button>
              </div>)}
              {!rows.some(r=>r.published)&&<p>Publish a profile to feature it on Company.</p>}
            </section>
            <section className={s.list}>
              <div className={s.line}><h2>Latest papers</h2><button disabled={!rows.length} onClick={()=>{go("Publications");open({person:rows[0]})}}>+ Add publication</button></div>
              {papers.slice(0,3).map(({person,paper})=><div key={person.slug+":"+paper.id} className={s.line}>
                <div className={s.grow}><small>{paper.year} · {person.name}</small><p>{paper.title}</p></div>
                <button onClick={()=>{go("Publications",person.slug);open({person,paper})}}>Edit</button>
              </div>)}
              {!papers.length&&<p>Start by adding a paper to a researcher.</p>}
            </section>
          </div>:tab==="Researchers"?<section className={s.list}>
            <div className={s.line}><h2>Researchers</h2><input type="search" aria-label="Search researchers" placeholder="Search by name or title" value={query} onChange={e=>search(e.target.value)}/></div>
            <div className={s.line}><p>The first three published profiles appear on Company.</p>
              <select aria-label="Filter profiles" style={{width:"auto"}} value={visibility} onChange={e=>show(e.target.value)}><option value="all">All profiles</option><option value="published">Published</option><option value="draft">Drafts</option></select></div>
            {filtered.map(p=><div className={s.line} key={p.slug}>
              <Photo row={p}/><div className={s.grow}><strong>{p.name}</strong><p>{p.focus}</p></div>
              <small className={p.published?s.badge:undefined}>{p.published?"Published":"Draft"} · {p.order}</small>
              <button onClick={()=>go("Publications",p.slug)}>{p.papers?.length??0} papers</button>
              <button onClick={()=>start(p)}>Edit profile</button>
            </div>)}
            {!filtered.length&&<p>No matching researchers.</p>}
          </section>:<section className={s.list}>
            <div className={s.filters}>
              <input type="search" placeholder="Search titles, authors, DOI or PMID" aria-label="Search publications" value={query} onChange={e=>search(e.target.value)}/>
              <select aria-label="Researcher" value={owner} onChange={e=>filter(e.target.value)}><option value="">All researchers</option>{rows.map(r=><option key={r.slug} value={r.slug}>{r.name}</option>)}</select>
              <select aria-label="Year" value={year} onChange={e=>chooseYear(e.target.value)}><option value="">All years</option>{years.map(y=><option key={y}>{y}</option>)}</select>
            </div>
            <p>{results.length} {results.length===1?"publication":"publications"}</p>
            {results.map(({person,paper})=><div key={person.slug+":"+paper.id} className={s.line}>
              <small className={s.badge}>{paper.year}</small>
              <div className={s.grow}><strong>{paper.title}</strong><p>{paper.journal}</p><small>{person.name}</small></div>
              <button onClick={()=>open({person,paper})}>Edit</button>
            </div>)}
            {!results.length&&<p>No papers match these filters. Add a publication or change the selection.</p>}
          </section>}
        </>}
        {selection&&<PaperEditor rows={rows} selection={selection} close={()=>open(null)} saved={saved}/>}
      </div>
    </div>
  </main>
}
