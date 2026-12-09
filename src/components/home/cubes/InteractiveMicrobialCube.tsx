"use client";

import { useEffect, useRef, type CSSProperties } from 'react';
import { mountMicrobialCube, type MicrobialCubeOptions } from './microbial-cube-motion';

type Props = MicrobialCubeOptions & { className?: string; style?: CSSProperties; label?: string };

export default function InteractiveMicrobialCube({
  theme='dark', color, accent, cubeColor, speed=0.28, microbeSpeed=0.85,
  signalSpeed=0.8, radius=96, disturbance=65, autoRotate=true,
  className, style, label='Animated microbial cells and flagella in a rotatable cube',
}: Props) {
  const ref=useRef<SVGSVGElement>(null);
  useEffect(()=>{
    if(!ref.current)return;
    return mountMicrobialCube(ref.current,{theme,color,accent,cubeColor,speed,microbeSpeed,signalSpeed,radius,disturbance,autoRotate});
  },[theme,color,accent,cubeColor,speed,microbeSpeed,signalSpeed,radius,disturbance,autoRotate]);
  return <svg ref={ref} role="img" aria-label={label} className={className}
    viewBox="0 0 640 600" xmlns="http://www.w3.org/2000/svg"
    style={{display:'block',width:'100%',height:'auto',background:'transparent',overflow:'hidden',touchAction:'none',userSelect:'none',...style}} />;
}
