import { NextRequest, NextResponse } from "next/server";
import { createHmac, timingSafeEqual } from "node:crypto";
import { bindings, directory, save } from "@/lib/people/store";
import { email, Invalid } from "@/lib/people/model";
const cookie="exrna_people_session";
const mac=(key:string,text:string)=>createHmac("sha256",key).update(text).digest("hex");
const same=(a:string,b:string)=>a.length===64&&/^[a-f0-9]{64}$/.test(b)&&timingSafeEqual(Buffer.from(a),Buffer.from(b));
function reply(body:unknown,status=200){
  return NextResponse.json(body,{status,headers:{"Cache-Control":"private, no-store"}});
}
// exRNA login guard v3
// The native limiter is preferred. This bounded fallback covers only this isolate.
const windows=new Map<string,{until:number;hits:number}>();
function fallbackAllowed(ip:string){
  const now=Date.now();
  const entry=windows.get(ip);
  if(entry && entry.until>now){
    if(entry.hits>=5)return false;
    entry.hits++;
    return true;
  }
  if(windows.size>=4096){
    windows.forEach((v,k)=>{if(v.until<=now)windows.delete(k)});
    if(windows.size>=4096)return false;
  }
  windows.set(ip,{until:now+60000,hits:1});
  return true;
}
async function allowed(cf:Awaited<ReturnType<typeof bindings>>,ip:string){
  if(typeof cf.EXRNA_LOGIN?.limit==="function"){
    try{return (await cf.EXRNA_LOGIN.limit({key:ip})).success===true}
    catch{console.warn("EXRNA_LOGIN unavailable. Using per-isolate limit.")}
  }else if(windows.size===0){
    console.warn("EXRNA_LOGIN missing. Using per-isolate limit.");
  }
  return fallbackAllowed(ip);
}
export async function POST(req:NextRequest){
  const url=new URL(req.url);
  const local=["localhost","127.0.0.1","[::1]"].includes(url.hostname);
  if(req.headers.get("origin")!==url.origin || !req.headers.get("content-type")?.startsWith("application/json"))
    return reply({error:"Origin or content type rejected."},403);
  try{
    const cf=await bindings();
    const credential=typeof cf.EXRNA_ADMIN==="string"?cf.EXRNA_ADMIN.trim():"";
    const [mode,key="",digest=""]=credential.split(".");
    const valid=/^(live|local)\.[a-f0-9]{64}\.[a-f0-9]{64}$/.test(credential)
      && (mode==="live"||local);
    const options={httpOnly:true,secure:!local||url.protocol==="https:",sameSite:"strict" as const,path:"/api/admin"};
    const [exp="",nonce="",sig=""]=(req.cookies.get(cookie)?.value||"").split(".");
    const authed=valid&&Number(exp)>Date.now()&&same(mac(key,"session:"+exp+":"+nonce),sig);
    const limit=authed?1300000:4096;
    if(Number(req.headers.get("content-length"))>limit)return reply({error:"Request too large."},413);
    const stream=req.body?.getReader();
    if(!stream)return reply({error:"Missing data."},400);
    const decoder=new TextDecoder();
    let text="",size=0;
    for(;;){
      const chunk=await stream.read();
      if(chunk.done)break;
      size+=chunk.value.length;
      if(size>limit){await stream.cancel();return reply({error:"Request too large."},413)}
      text+=decoder.decode(chunk.value,{stream:true});
    }
    const body=JSON.parse(text+decoder.decode());
    if(body.action==="logout"){
      const res=reply({ok:true});res.cookies.set(cookie,"",{...options,maxAge:0});return res;
    }
    if(body.action!=="login"&&!authed)return reply({error:"Sign in to continue."},401);
    if(body.action==="login"){
      if(!await allowed(cf,req.headers.get("cf-connecting-ip")||"shared"))
        return reply({error:"Too many attempts. Wait a minute."},429);
      if(!valid){
        const code=!credential?"missing":mode==="local"&&!local?"local-only":"invalid format";
        console.error("EXRNA_ADMIN: "+code);
        return reply({error:"Admin credential unavailable. Check EXRNA_ADMIN on the production Worker."},503);
      }
      if(typeof body.password!=="string"||typeof body.email!=="string"||
         !same(mac(key,"password:"+body.password),digest)||body.email.trim().toLowerCase()!==email)
        return reply({error:"Incorrect email or password."},401);
      const res=reply({rows:await directory(cf.RESEARCHERS)});
      const expires=Date.now()+3600000, id=crypto.randomUUID();
      res.cookies.set(cookie,expires+"."+id+"."+mac(key,"session:"+expires+":"+id),{...options,maxAge:3600});
      return res;
    }
    if(body.action==="list")return reply({rows:await directory(cf.RESEARCHERS)});
    if(body.action==="save")return reply({row:await save(cf.RESEARCHERS,body.row,body.upload,body.remove)});
    return reply({error:"Unknown operation."},400);
  }catch(err){
    if(err instanceof Invalid)return reply({error:err.message},400);
    return reply({error:"Could not access the directory. Check KV or retry in a few seconds."},503);
  }
}
