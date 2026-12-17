"use client";
import { useEffect, useRef } from "react";
const art = ["rnaw","cnsw","microw"];

// Both layers use the same UV coordinates. Clip the inner artwork to the
// original foreground, ignoring cast shadows and the pale background.
function interior(canvas:HTMLCanvasElement, outside:HTMLImageElement, inside:HTMLImageElement, index:number) {
  const ctx=canvas.getContext("2d",{willReadFrequently:true});
  if(!ctx) throw new Error("Canvas unavailable");
  const w=canvas.width=1100, h=canvas.height=770;
  ctx.drawImage(outside,0,0,w,h);
  const mask=ctx.getImageData(0,0,w,h).data;
  ctx.drawImage(inside,0,0,w,h);
  const frame=ctx.getImageData(0,0,w,h);
  for(let p=0;p<mask.length;p+=4){
    const r=mask[p],g=mask[p+1],b=mask[p+2];
    const coverage=index===0 ? (r-g-3)/18 : Math.max((g-r-29)/18,(b-r-54)/28,(185-r)/60);
    frame.data[p+3]*=Math.min(1,Math.max(0,coverage));
  }
  ctx.putImageData(frame,0,0);
}

export default function WorkWave({index}:{index:number}){
  const particles=useRef<HTMLCanvasElement>(null);
  const detail=useRef<HTMLCanvasElement>(null);
  // exRNA original card lens
  const lens=useRef<HTMLCanvasElement>(null);
  const name=art[index];
  const src="/"+name+".png?v=3";
  useEffect(()=>{
    const canvas=particles.current, inner=detail.current;
    const box=canvas?.parentElement, card=box?.parentElement;
    if(!canvas || !inner || !box || !card || !name)return;
    // Original pointer-driven particle split. Keep both layers mounted.
    let disposed=false, prepared=false, gathered=false, failed=false;
    let engine:{dispose():void}|undefined;
    const reveal=()=>{
      if(disposed || !prepared || !gathered)return;
      inner.style.opacity="1";
      inner.style.transform="translateY(0)";
    };
    const fallback=()=>{
      if(disposed)return;
      failed=true;
      if(lens.current)lens.current.style.display="none";
      canvas.style.opacity="0";
      inner.style.opacity="0";
      box.style.backgroundImage='url("'+src+'")';
    };
    const start=async()=>{
      const outer=new Image(), artImage=new Image();
      outer.src=src;
      artImage.src="/particles/"+name+"-inside.png";
      Promise.all([outer.decode(),artImage.decode()]).then(()=>{
        if(disposed || failed)return;
        if (lens.current && (index===0 || index===2)) {
          // Original surface behind particles, with the inner art in a local lens.
          interior(inner,outer,outer,index);
          interior(lens.current,outer,artImage,index);
        } else {
          interior(inner,outer,artImage,index);
        }
        prepared=true;
        reveal();
      }).catch(()=>{ /* The particle layer remains interactive. */ });
      if(window.matchMedia("(prefers-reduced-motion: reduce)").matches || !window.ResizeObserver){
        fallback();return;
      }
      try {
        const {mountGatherCloud}=await import("./workWave");
        if(disposed)return;
        engine=mountGatherCloud(canvas,{
          src,index,alignToImage:true,autoMotion:true,clickBurst:false,
          maxPoints:320000,mobilePoints:165000,pointSize:2.15,maxDpr:1.65,
          hoverRadius:112,scatterStrength:76,gatherDuration:1.25,drift: /* RNA half wave */ (index === 0 ? 0.5 : 1) * .014,
          onGathered:()=>{gathered=true;reveal()},onError:fallback
        });
      }catch{fallback()}
    };
    let io:IntersectionObserver|undefined;
    if(typeof IntersectionObserver==="undefined")fallback();
    else {
      io=new IntersectionObserver(entries=>{
        if(!entries.some(e=>e.isIntersecting))return;
        io?.disconnect();void start();
      });
      io.observe(box);
    }
    return ()=>{disposed=true;io?.disconnect();engine?.dispose()};
  },[index,src,name]);
  if(!name)return null;
  return <div aria-hidden="true" style={{position:"absolute",top:"clamp(12px, 1.2vw, 24px)",
    right:"1.5%",width:"97%",aspectRatio:"10 / 7",pointerEvents:"none",zIndex:0,
    backgroundSize:"100% 100%",maskImage:"linear-gradient(black 62%,transparent 98%)"}}>
    <canvas ref={detail} style={{position:"absolute",inset:0,width:"100%",height:"100%",opacity:0,transform:"translateY(12px)",transition:"opacity 700ms ease, transform 700ms ease-out"}} />
    {(index===0 || index===2) && <canvas ref={lens} data-work-lens="" style={{position:"absolute",inset:0,width:"100%",height:"100%",opacity:0,pointerEvents:"none"}} />}
    <canvas ref={particles} style={{position:"absolute",inset:0,width:"100%",height:"100%",opacity:1}} />
  </div>;
}
