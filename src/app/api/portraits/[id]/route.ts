import { bindings } from "@/lib/people/store";
export async function GET(_:Request,{params}:{params:Promise<{id:string}>}){
  const {id}=await params;
  if(!/^[0-9a-f-]{36}$/.test(id))return new Response(null,{status:404});
  const photo=await (await bindings()).RESEARCHERS.get("portrait:"+id,"arrayBuffer");
  return photo?new Response(photo,{headers:{"Content-Type":"image/webp","X-Content-Type-Options":"nosniff",
    "Cache-Control":"public, max-age=86400, immutable"}}):new Response(null,{status:404,headers:{"Cache-Control":"no-store"}});
}
