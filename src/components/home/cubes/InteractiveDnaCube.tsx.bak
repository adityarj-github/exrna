"use client";

import { useEffect, useRef, type CSSProperties } from 'react';
import { mountDnaCube, type DnaCubeOptions } from './dna-cube-motion';

type Props = DnaCubeOptions & { className?: string; style?: CSSProperties; label?: string };

export default function InteractiveDnaCube({
  theme='dark', color, accent, cubeColor, speed=0.28, helixSpeed=0.85,
  turns=3, radius=96, disturbance=78, autoRotate=true,
  className, style, label='Animated DNA double helix inside a rotatable cube',
}: Props) {
  const ref = useRef<SVGSVGElement>(null);
  useEffect(() => {
    if (!ref.current) return;
    return mountDnaCube(ref.current, {theme,color,accent,cubeColor,speed,helixSpeed,turns,radius,disturbance,autoRotate});
  }, [theme,color,accent,cubeColor,speed,helixSpeed,turns,radius,disturbance,autoRotate]);
  return <svg ref={ref} role="img" aria-label={label} className={className}
    viewBox="0 0 640 600" xmlns="http://www.w3.org/2000/svg"
    style={{display:'block',width:'100%',height:'auto',background:'transparent',overflow:'hidden',touchAction:'none',userSelect:'none',...style}} />;
}
