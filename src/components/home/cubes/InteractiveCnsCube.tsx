"use client";

import { useEffect, useRef, type CSSProperties } from 'react';
import { mountCnsCube, type CnsCubeOptions } from './cns-cube-motion';

type Props = CnsCubeOptions & { className?: string; style?: CSSProperties; label?: string };

export default function InteractiveCnsCube({
  theme='dark', color, accent, cubeColor, speed=0.28, helixSpeed=0.85,
  signalSpeed=0.8, radius=96, disturbance=65, autoRotate=true,
  className, style, label='Animated cerebral network and genetic helix in a rotatable cube',
}: Props) {
  const ref=useRef<SVGSVGElement>(null);
  useEffect(()=>{
    if(!ref.current)return;
    return mountCnsCube(ref.current,{theme,color,accent,cubeColor,speed,helixSpeed,signalSpeed,radius,disturbance,autoRotate});
  },[theme,color,accent,cubeColor,speed,helixSpeed,signalSpeed,radius,disturbance,autoRotate]);
  return <svg ref={ref} role="img" aria-label={label} className={className}
    viewBox="0 0 640 600" xmlns="http://www.w3.org/2000/svg"
    style={{display:'block',width:'100%',height:'auto',background:'transparent',overflow:'hidden',touchAction:'none',userSelect:'none',...style}} />;
}
