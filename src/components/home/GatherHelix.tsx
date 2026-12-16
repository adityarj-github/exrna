"use client";

import { useEffect, useRef } from "react";
import { mountGatherCloud } from "./gatherEngine";

export function GatherHelix() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const host = canvas?.closest("section");
    if (!canvas || !host) return;
    const loader = host.previousElementSibling;
    let cloud: ReturnType<typeof mountGatherCloud> | undefined;
    const observer = new MutationObserver(start);
    function start() {
      if (!canvas || !host || cloud || loader?.getAttribute("data-home-intro") === "waiting") return;
      observer.disconnect();
      try {
        cloud = mountGatherCloud(canvas, host);
      } catch (error) {
        host.querySelector("img")?.setAttribute("data-helix-ready","true");
        console.error("Hero particles unavailable",error);
      }
    }
    if (loader) observer.observe(loader,{attributes:true,attributeFilter:["data-home-intro"]});
    start();
    return () => { observer.disconnect(); cloud?.dispose(); };
  }, []);
  return (
    <canvas ref={ref} aria-hidden="true" style={{
      position: "absolute", inset: 0, width: "100%", height: "100%",
      display: "block", pointerEvents: "none"
    }} />
  );
}
