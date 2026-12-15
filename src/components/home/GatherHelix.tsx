"use client";

import { useEffect, useRef } from "react";
import { mountGatherCloud } from "./gatherEngine";

export function GatherHelix() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const host = canvas?.closest("section");
    if (!canvas || !host) return;
    const cloud = mountGatherCloud(canvas, host);
    return () => cloud.dispose();
  }, []);
  return (
    <canvas ref={ref} aria-hidden="true" style={{
      position: "absolute", inset: 0, width: "100%", height: "100%",
      display: "block", pointerEvents: "none"
    }} />
  );
}
