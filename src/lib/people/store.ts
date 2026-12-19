import "server-only";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { connection } from "next/server";
import { cache } from "react";
import { seeds } from "./seeds";
import { originalPapers } from "./papers";
import { cleanPapers, Invalid, sortPeople, validate, type Person } from "./model";

interface KV {
  get(key:string):Promise<string|null>;
  get(keys:string[],type:"json"):Promise<Map<string,Person|null>>;
  get(key:string,type:"arrayBuffer"):Promise<ArrayBuffer|null>;
  put(key:string,data:string|ArrayBuffer|Uint8Array):Promise<void>;
  list(opts:{prefix:string;cursor?:string}):Promise<{keys:{name:string}[];cursor?:string;list_complete:boolean}>;
}
type Bindings={RESEARCHERS:KV; EXRNA_ADMIN?:string; EXRNA_LOGIN:{limit:(v:{key:string})=>Promise<{success:boolean}>}};
export async function bindings(){
  const {env}=await getCloudflareContext({async:true});
  const cf=env as unknown as Bindings;
  if(!cf.RESEARCHERS)throw new Error("Missing RESEARCHERS KV binding");
  return cf;
}
const prefix="person:v1:";
export async function directory(kv:KV){
  const byKey=new Map(seeds.map(p=>[prefix+p.slug,p]));
  let cursor:string|undefined;
  do {
    const page=await kv.list({prefix,cursor});
    const keys=page.keys.map(k=>k.name);
    for(let i=0;i<keys.length;i+=100){
      const chunk=await kv.get(keys.slice(i,i+100),"json");
      for(const [key,row] of chunk)if(row){validate(row);byKey.set(key,row)}
    }
    cursor=page.list_complete?undefined:page.cursor;
  }while(cursor);
  return sortPeople([...byKey.values()].map(row=>({...row,papers:papersFor(row)})));
}
function papersFor(row:Person){
  return cleanPapers(row.papers ?? (row.slug==="vivek-kumar-dwivedi"?originalPapers:[]));
}
export const publicPeople=cache(async()=>{
  await connection();
  return (await directory((await bindings()).RESEARCHERS)).filter(p=>p.published);
});
export async function save(kv:KV,raw:Person,upload:unknown,remove:boolean){
  validate(raw);
  const key=prefix+raw.slug;
  const stored=await kv.get(key);
  const previous:Person|undefined=stored?JSON.parse(stored):seeds.find(p=>p.slug===raw.slug);
  if((previous?.revision??"")!==raw.revision)throw new Invalid("URL already used or profile changed. Reload and check the latest version.");
  const papers=raw.papers===undefined&&previous?papersFor(previous):papersFor(raw);
  let photo=remove?"":previous?.photo??"";
  if(upload){
    if(typeof upload!=="string" || upload.length>700000 || !/^data:image\/webp;base64,[a-zA-Z0-9+/]+=*$/.test(upload))
      throw new Invalid("Invalid portrait.");
    let bytes:Uint8Array;
    try{bytes=Uint8Array.from(atob(upload.split(",")[1]),x=>x.charCodeAt(0))}catch{throw new Invalid("Invalid photo data.")}
    const header=new TextDecoder().decode(bytes.slice(0,16));
    if(bytes.length>512000 || !header.startsWith("RIFF") || !/^WEBPVP8[ LX]/.test(header.slice(8)))throw new Invalid("Use a WebP photo under 500 KB.");
    const id=crypto.randomUUID();
    await kv.put("portrait:"+id,bytes);
    photo="/api/portraits/"+id;
  }
  const row:Person={papers,name:raw.name.trim(),slug:raw.slug,focus:raw.focus.trim(),bio:raw.bio,
    order:raw.order,published:raw.published,photo,revision:crypto.randomUUID()};
  await kv.put(key,JSON.stringify(row));
  return row;
}
