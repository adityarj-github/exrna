"use client";
import {useEffect, useRef} from "react";
const images = ["/rnaw.png","/cnsw.png?v=3","/microw.png?v=3"];

export default function WorkWave({index}:{index:number}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const image = useRef<HTMLDivElement>(null);
  const src = images[index];
  useEffect(() => {
    const canvas = ref.current;
    const layer = image.current;
    if (!canvas || !layer || !src) return;
    let disposed = false;
    let controller: {dispose():void} | undefined;
    const reveal = () => {
      if (disposed) return;
      layer.style.opacity = "1";
      layer.style.transform = "translateY(0)";
    };
    const fallback = () => { if (!disposed) { canvas.style.opacity = "0"; reveal(); } };
    if (!window.IntersectionObserver || !window.ResizeObserver ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      layer.style.transition = "none";
      fallback();
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || disposed) return;
      observer.disconnect();
      import("./workWave").then(({mountGatherCloud}) => {
        if (disposed) return;
        canvas.style.opacity = ".78";
        controller = mountGatherCloud(canvas,{
          src,index,alignToImage:true,autoMotion:true,clickBurst:false,
          maxPoints:320000,mobilePoints:145000,pointSize:1.18,maxDpr:1.5,
          hoverRadius:112,scatterStrength:76,gatherDuration:1.25,drift:.014,
          onGathered:reveal,onError:fallback
        });
      }).catch(fallback);
    });
    observer.observe(canvas);
    return () => { disposed=true; observer.disconnect(); controller?.dispose(); };
  },[index,src]);
  if (!src) return null;
  return <div aria-hidden="true" style={{
    position:"absolute",top:0,right:0,width:"100%",aspectRatio:"10 / 7",
    pointerEvents:"none",zIndex:0,
    maskImage:"linear-gradient(black 60%,transparent 100%)"
  }}>
    <div ref={image} style={{
      position:"absolute",inset:0,backgroundImage:"url("+src+")",backgroundSize:"100% 100%",
      opacity:0,transform:"translateY(12px)",transition:"opacity 700ms ease, transform 700ms ease-out"
    }} />
    <noscript><div style={{position:"absolute",inset:0,backgroundImage:"url("+src+")",backgroundSize:"100% 100%"}} /></noscript>
    <canvas ref={ref} style={{position:"relative",display:"block",width:"100%",height:"100%",opacity:.78}} />
  </div>;
}
