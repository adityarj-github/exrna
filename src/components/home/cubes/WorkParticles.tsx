"use client";

import { useEffect, useRef, type CSSProperties } from "react";

type Props = {
  className?: string; style?: CSSProperties; label?: string; color?: string;
  accent?: string; speed?: number; turns?: number; [key: string]: unknown;
};
type Draw = (now: number) => void;
const active = new Set<Draw>();
let frame = 0;
function tick(now: number) {
  frame = 0;
  active.forEach(draw => draw(now));
  if (active.size) frame = requestAnimationFrame(tick);
}
function schedule(draw: Draw, enabled: boolean) {
  if (enabled) active.add(draw); else active.delete(draw);
  if (active.size && !frame) frame = requestAnimationFrame(tick);
  if (!active.size && frame) { cancelAnimationFrame(frame); frame = 0; }
}

function model(kind: number, turns: number) {
  const points: number[] = [];
  const tau = 2*Math.PI, sin = Math.sin, cos = Math.cos;
  const add = (x:number,y:number,z:number,k=0) => points.push(x,y,z,k);
  if (kind === 0) {
    // Fine helical rails, paired rungs and bead-like junctions.
    for(let i=0;i<=720;i++){
      const t=i/720, a=(t-.5)*tau*turns+.27, y=(t-.5)*1.58;
      for(const side of [-1,1]){
        for(let j=0;j<2;j++){
          const p=j*tau/2+i*.018, r=side*(.224+.008*cos(p));
          add(r*cos(a),y+.007*sin(p),r*sin(a),side>0?.08:.58);
        }
        if(i%30===0){
          for(let j=0;j<38;j++){
            const r=side*(.012+.209*j/37);
            add(r*cos(a),y,r*sin(a),side>0?.17:.63);
          }
          for(let j=0;j<16;j++){
            const p=tau*j/16;
            add(side*.224*cos(a)+.024*cos(p),y+.024*sin(p),side*.224*sin(a),.66);
          }
        }
      }
    }
  } else if (kind===1) {
    // Lateral cortex, Sylvian fissure, cerebellar folia and brainstem.
    const brainPaths = [
      "20 108 9 100 9 82 16 73 13 60 22 47 32 44 34 32 46 25 57 25 66 15 81 14 92 18 104 10 120 15 126 20 140 17 153 26 158 35 170 36 180 49 179 60 190 68 194 84 188 95 193 112 178 124 163 119 150 126 138 117 125 122 112 126 107 136 90 134 75 140 58 130 60 116 48 110 31 123 20 108",
      "60 116 59 100 76 99 82 92 101 76 128 94 135 74",
      "32 44 30 57 46 53 47 66 47 77 31 72 27 84 22 94 33 104 44 99",
      "16 73 19 67 25 63 31 65",
      "57 25 46 43 69 40 62 56 57 71 75 73 69 84 63 95 46 82 43 91",
      "92 18 92 33 75 31 77 48 78 61 98 59 88 76",
      "126 20 129 34 107 29 106 43 105 53 119 57 110 72",
      "89 46 94 43 92 34 99 32",
      "158 35 159 50 141 40 136 55 132 68 118 57 125 46",
      "179 60 167 72 157 51 150 64 145 74 158 78 149 89",
      "188 95 175 92 180 76 165 79",
      "163 119 168 112 162 99 174 102",
      "75 121 75 112 86 104 98 105 114 106 124 92 137 99 146 104 143 114 152 111",
      "91 134 88 116 109 122 114 111",
      "121 128 132 124 149 132 162 125 178 132 165 153 148 155 133 159 121 147 121 128",
      "126 134 138 137 153 134 165 131",
      "129 141 140 144 154 141 163 137",
      "135 148 143 150 154 146 158 144",
      "96 139 105 145 104 154 114 158 121 162 119 172 124 180 129 181 134 179 137 176 134 165 127 156 119 144 116 139 116 135 116 132"
    ];
    let seed=442;
    const random=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296;
    brainPaths.forEach((path,index)=>{
      const coords=path.split(" ").map(Number);
      const outer=index===0 || index===14 || index===18;
      for(let i=2;i<coords.length;i+=6){
        for(let n=0;n<80;n++){
          const u=n/80,v=1-u;
          const curve=(j:number)=>v*v*v*coords[j-2]+3*v*v*u*coords[j]+3*v*u*u*coords[j+2]+u*u*u*coords[j+4];
          const x=(curve(i)-101)/118,y=(96-curve(i+1))/118;
          const z=.32*Math.sqrt(Math.max(0,1-1.32*x*x-2.4*(y-.19)**2));
          add(x,y,outer?0:z,outer?.67:.12);
          add(x+(random()-.5)*.042,y+(random()-.5)*.042,outer?.015:z+.01,.05);
        }
      }
    });
  } else {
    // Three capsules with fine membranes, coiled cores and trailing filaments.
    for (let cell=0;cell<3;cell++) {
      const cx=[-.24,.46,-.205][cell],cy=[.37,.145,-.41][cell];
      const a=[.61,1.09,.48][cell],scale=[.98,.84,.8][cell];
      function local(x:number,y:number,z:number,k:number) {
        add(cx+scale*(x*cos(a)-y*sin(a)),cy+scale*(x*sin(a)+y*cos(a)),scale*z+.09-cell*.09,k);
      }
      for(let j=0;j<8;j++) for(let i=0;i<=126;i++){
        const q=(i-63)/63, end=Math.max(0,(Math.abs(q)-.54)/.46)*Math.PI*.5;
        const x=.254*Math.max(-1,Math.min(1,q/.54))+Math.sign(q)*.146*sin(end);
        const p=tau*j/8+.105*sin(6*x+j*.2), r=.146*cos(end);
        local(x,r*cos(p),r*sin(p),j%4===0 ? .62 : .04);
      }
      for(let j=0;j<1;j++) for(let i=0;i<175;i++){
        const t=i/174,p=t*21+j*Math.PI;
        local(.56*(t-.5),.051*sin(p)+.017*cos(9*t),.051*cos(p),.78);
      }
      for(let j=-1;j<=1;j++) for(let i=0;i<96;i++){
        const t=i/95;
        local(-.38-(.31-.024*Math.abs(j))*t,.055*sin(8*t+j*.68)*t+j*(.019+.043*t),.03*cos(t*7+j),1.2+t);
      }
      for(let j=0;j<20;j++) for(let i=0;i<7;i++){
        const p=j*2.39996,r=.141+.0045*i;
        local(.49*((j*13%20)/19-.5)+.001*i,r*cos(p),r*sin(p),.22);
      }
    }
  }
  if(kind!==1){
    let seed=717;
    const noise=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296-.5;
    for(let n=0;n<points.length;n+=4){
      const jitter=(n%12===0 ? .009 : (kind===2 ? .019 : .025));
      points[n]+=noise()*jitter;
      points[n+1]+=noise()*jitter;
    }
  }
  return new Float32Array(points);
}

const vertex = `#version 300 es
precision highp float;
layout(location=0) in vec4 point;
uniform vec4 motion;
uniform float opacityScale;
uniform vec4 cursor;
uniform vec2 fit;
out float shade;
out float alpha;
void main(){
  vec3 p=point.xyz;
  if(point.w>1.) p.y+=.037*(point.w-1.2)*sin(11.*point.w-motion.y*4.);
  float a=motion.x;
  p.xz=mat2(cos(a),sin(a),-sin(a),cos(a))*p.xz;
  float b=motion.z;
  p.xy=mat2(cos(b),sin(b),-sin(b),cos(b))*p.xy;
  float id=float(gl_VertexID);
  vec2 rnd=fract(sin(vec2(id,id+57.2)*vec2(19.73,74.9))*43758.54)-.5;
  vec2 q=p.xy*(1.+.16*p.z)+rnd*.72*cursor.w;
  vec2 d=q-cursor.xy;
  float f=cursor.z*(1.-smoothstep(.015,.42,length(d)));
  q+=f*(.145*normalize(d+vec2(.001))+.12*rnd);
  gl_Position=vec4(q*fit,0.,1.);
  gl_PointSize=clamp(motion.w*(1.+.38*p.z+.23*f),1.,5.);
  shade=clamp(min(point.w,.6)-.24*p.z,0.,1.);
  alpha=opacityScale*clamp(.55+.48*p.z+.14*f,.14,.94);
}`;
const fragment = `#version 300 es
precision mediump float;
uniform vec3 ink;
uniform vec3 dark;
in float shade;
in float alpha;
out vec4 outColor;
void main(){
  float a=alpha*(1.-smoothstep(.21,.5,length(gl_PointCoord-.5)));
  outColor=vec4(mix(ink,dark,shade)*a,a);
}`;
function rgb(s:string) {
  const n=/^#[0-9a-f]{6}$/i.test(s)?parseInt(s.slice(1),16):0x087c9e;
  return [(n>>16)/255,((n>>8)&255)/255,(n&255)/255];
}

const workPalette = [
  ["#397ED0", "#2952A2"],
  ["#138D94", "#075E74"],
  ["#8A66BD", "#594397"],
] as const;
function Particles({kind,className,style,label,speed=.28,turns=1.85}:Props & {kind:number}) {
  const [color,accent]=workPalette[kind];
  const ref=useRef<HTMLCanvasElement>(null);
  useEffect(()=>{
    const canvas=ref.current;
    if (!canvas) return;
    const data=model(kind,turns);
    const gl=canvas.getContext("webgl2",{alpha:true,antialias:false,depth:false});
    const tilt=[-.58,0,.04][kind];
    if (!gl) {
      const ctx=canvas.getContext("2d");
      if(!ctx) return;
      canvas.width=canvas.height=420;
      ctx.translate(210,210); ctx.rotate(-tilt); ctx.fillStyle=color; ctx.globalAlpha=[.45,.62,.42][kind];
      for(let i=0;i<data.length;i+=4) ctx.fillRect(data[i]*204,-data[i+1]*204,1.65,1.65);
      return;
    }
    const program=gl.createProgram()!;
    for(const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]] as const){
      const shader=gl.createShader(type)!;
      gl.shaderSource(shader,source); gl.compileShader(shader);
      gl.attachShader(program,shader); gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS)){
      console.error(gl.getProgramInfoLog(program)); gl.deleteProgram(program); return;
    }
    const buffer=gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0,4,gl.FLOAT,false,0,0);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    gl.useProgram(program);
    const uniform=(name:string)=>gl.getUniformLocation(program,name);
    const motion=uniform("motion"), cursor=uniform("cursor"), fit=uniform("fit");
    gl.uniform1f(uniform("opacityScale"),[.79,1,.76][kind]);
    gl.uniform3fv(uniform("ink"),rgb(color)); gl.uniform3fv(uniform("dark"),rgb(accent));
    const media=matchMedia("(prefers-reduced-motion: reduce)");
    let visible=false,last=0,t=0,x=0,y=0,tx=0,ty=0,h=0,target=0,spin=0,drag=false,start=0;
    let size=1;
    function draw(now:number){
      const dt=last?Math.min(.08,(now-last)/1000):0;
      if(last && dt<.022 && !target && !media.matches) return;
      last=now;
      if(!media.matches) t+=dt;
      const k=1-Math.exp(-dt*12);
      x+=(tx-x)*k; y+=(ty-y)*k; h+=(target-h)*k;
      const yaw = kind === 1
        ? .16*Math.sin(t*speed*2.5)+.1*x*h+.12*Math.sin(spin)
        : kind === 2 ? .35*Math.sin(t*speed*2)+.16*x*h+.25*Math.sin(spin)
        : t*speed+spin+.32*x*h;
      gl!.uniform4f(motion,yaw,t,tilt+.14*y*h,Math.max(1.25,size*.0063));
      gl!.uniform4f(cursor,x,y,media.matches?0:h,media.matches?0:Math.max(0,1-t/1.1)**3);
      gl!.clear(gl!.COLOR_BUFFER_BIT);
      gl!.drawArrays(gl!.POINTS,0,data.length/4);
    }
    function sync(){
      last=0;
      const show=visible && !document.hidden;
      schedule(draw,show && !media.matches);
      if(show) draw(performance.now());
    }
    function resize(){
      const w=canvas!.clientWidth, height=canvas!.clientHeight;
      const d=Math.min(devicePixelRatio||1,1.65,600/Math.max(1,w,height));
      canvas!.width=Math.max(1,Math.round(w*d)); canvas!.height=Math.max(1,Math.round(height*d));
      size=Math.min(canvas!.width,canvas!.height);
      gl!.viewport(0,0,canvas!.width,canvas!.height);
      gl!.uniform2f(fit,size/canvas!.width,size/canvas!.height);
      sync();
    }
    function move(e:PointerEvent){
      const r=canvas!.getBoundingClientRect(), m=Math.max(1,Math.min(r.width,r.height));
      tx=(2*(e.clientX-r.left)-r.width)/m; ty=(r.height-2*(e.clientY-r.top))/m;
      if(!target){x=tx;y=ty;}
      target=1;
      if(drag){spin+=(e.clientX-start)*.014;start=e.clientX;}
    }
    function end(){drag=false;target=0;}
    const ro=new ResizeObserver(resize);
    const io=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();});
    resize(); ro.observe(canvas); io.observe(canvas);
    const controller=new AbortController(), opts={signal:controller.signal};
    canvas.addEventListener("pointermove",move,opts);
    canvas.addEventListener("pointerdown",e=>{
      move(e);
      if(e.pointerType==="mouse"){start=e.clientX;drag=true;canvas.setPointerCapture(e.pointerId);}
    },opts);
    canvas.addEventListener("pointerup",e=>{drag=false;if(e.pointerType!=="mouse") end();},opts);
    canvas.addEventListener("pointerleave",end,opts);
    canvas.addEventListener("pointercancel",end,opts);
    media.addEventListener("change",sync,opts);
    document.addEventListener("visibilitychange",sync,opts);
    return ()=>{controller.abort();schedule(draw,false);io.disconnect();ro.disconnect();gl.deleteBuffer(buffer);gl.deleteProgram(program);};
  },[kind,color,accent,speed,turns]);
  return <canvas ref={ref} aria-hidden="true" className={className} title={label}
    style={{display:"block",width:"100%",height:"auto",aspectRatio:"1",...style,pointerEvents:"auto",touchAction:"auto"}} />;
}
export function Dna(props:Props){return <Particles {...props} kind={0}/>;}
export function Cns(props:Props){return <Particles {...props} kind={1}/>;}
export function Microbial(props:Props){return <Particles {...props} kind={2}/>;}
