"use client";

import { useEffect, useRef } from "react";
import styles from "./HomeLoader.module.css";

// Coordinates measured on the 480 x 240 exRNA light wordmark.
const logoRays = [
  [87.5,175.7,70.6,202.6], [74.3,163.5,51.8,185.5],
  [64.9,146.7,37.8,162.7], [60.3,128.6,29.5,134.3],
  [61.4,109.4,29.9,106.9], [67.6,92.2,39.3,77.3],
  [77.8,77.4,55.1,54.9], [92.5,65.3,74.9,38.6],
  [109.4,57.8,101.3,26.9], [128,55.7,127.5,23.7],
  [146,57.8,153.5,27.1], [162.7,66,176.5,37.5],
  [177.3,79,200,56.6], [186.9,94,215.2,79.5]
] as const;

function LogoProgress() {
  return <div className={styles.logo}>
    <div className={styles.wordmark} />
    <svg viewBox="0 0 480 240" className={styles.rays} aria-hidden="true">
      {logoRays.map(([x,y,u,v],i) => (
        <g key={i}>
          <circle className={styles.seed} cx={x} cy={y} r="7.8"
            />
          <line className={styles.connector} x1={x} y1={y} x2={u} y2={v}
            pathLength="1" />
          <circle className={styles.tip} cx={u} cy={v} r="7.8"
            />
        </g>
      ))}
    </svg>
  </div>;
}

export default function HomeLoader() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const panel = ref.current;
    if (!panel) return;
    const photo = document.querySelector<HTMLImageElement>('section[aria-labelledby="hero-heading"] img');
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let alive = true, done = false;
    let loaded = document.readyState === "complete";
    let fonts = !document.fonts, decoded = !photo;
    const events = new AbortController();
    const options = {signal:events.signal};
    // The loader waits for assets only. The hero starts after the overlay exits.
    const overlay = panel;
    let fallback = 0;
    function release() {
      if (!alive || overlay.dataset.homeIntro === "ready") return;
      window.clearTimeout(fallback);
      overlay.removeEventListener("animationend", onExit);
      overlay.dataset.homeIntro = "ready";
    }
    function onExit(event: AnimationEvent) {
      if (event.target === overlay && done) release();
    }
    function finish() {
      if (!alive || done) return;
      done = true;
      events.abort();
      window.clearTimeout(timer);
      overlay.addEventListener("animationend", onExit);
      overlay.dataset.done = "true";
      overlay.setAttribute("aria-hidden","true");
      if (reduced || getComputedStyle(overlay).display === "none") release();
      else fallback = window.setTimeout(release, 600);
    }
    function check() {
      if (loaded && fonts && decoded) finish();
    }
    const timer = window.setTimeout(finish, 8000);
    if (photo) {
      const ready = () => {decoded=true; check();};
      if (photo.decode) photo.decode().then(ready,ready);
      else if (photo.complete) ready();
      else {
        photo.addEventListener("load",ready,options);
        photo.addEventListener("error",ready,options);
      }
    }
    document.fonts?.ready.then(() => {fonts=true; check();});
    window.addEventListener("load",() => {loaded=true;check();},options);
    check();
    return () => {alive=false;clearTimeout(timer);clearTimeout(fallback);
      overlay.removeEventListener("animationend",onExit);events.abort();};
  },[]);
  return <div className={styles.screen} data-home-intro="waiting" ref={ref} role="status" aria-label="Loading exRNA Therapeutics" data-lenis-prevent="">
    <div className={styles.mark} aria-hidden="true">
      <LogoProgress />
      <div className={styles.loadingText}>Loading...</div>
    </div>
  </div>;
}
