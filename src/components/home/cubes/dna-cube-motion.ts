/** A rotatable 3D wireframe cube and double helix, projected into SVG. */
export type DnaCubeOptions = {
  theme?: 'dark' | 'light';
  color?: string;
  accent?: string;
  cubeColor?: string;
  speed?: number;
  helixSpeed?: number;
  turns?: number;
  radius?: number;
  disturbance?: number;
  autoRotate?: boolean;
};
const NS = 'http://www.w3.org/2000/svg';
const W = 640, H = 600, HALF = 169, FOCAL = 880;
const N = 144, PAIRS = 36, STEP = N / PAIRS, TAU = Math.PI * 2;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const f = (n: number) => n.toFixed(2);
type V = { x: number; y: number; z: number };
type Node = { p: V; screen: V; d: V; v: V };
const zero = (): V => ({ x: 0, y: 0, z: 0 });
const newNode = (): Node => ({ p: zero(), screen: zero(), d: zero(), v: zero() });
function el<K extends keyof SVGElementTagNameMap>(tag: K, parent: SVGElement, attributes: Record<string, string | number> = {}) {
  const out = document.createElementNS(NS, tag);
  Object.entries(attributes).forEach(([k,v]) => out.setAttribute(k, String(v)));
  parent.appendChild(out); return out;
}
function line(a: V, b: V) { return `M${f(a.x)},${f(a.y)}L${f(b.x)},${f(b.y)}`; }
function path(points: V[]) { return points.map((v,i) => `${i ? 'L' : 'M'}${f(v.x)},${f(v.y)}`).join(' '); }
const corners: V[] = Array.from({length:8}, (_,i) => ({x: (i&1 ? 1 : -1)*HALF, y: (i&2 ? 1 : -1)*HALF, z: (i&4 ? 1 : -1)*HALF}));
const edges = corners.flatMap((_,i) => [1,2,4].filter(bit => !(i&bit)).map(bit => [i,i|bit] as [number,number]));
const faces: { indices: number[]; normal: V }[] = [
  {indices:[0,2,6,4],normal:{x:-1,y:0,z:0}}, {indices:[1,5,7,3],normal:{x:1,y:0,z:0}},
  {indices:[0,4,5,1],normal:{x:0,y:-1,z:0}}, {indices:[2,3,7,6],normal:{x:0,y:1,z:0}},
  {indices:[0,1,3,2],normal:{x:0,y:0,z:-1}}, {indices:[4,6,7,5],normal:{x:0,y:0,z:1}},
];
export function mountDnaCube(svg: SVGSVGElement, options: DnaCubeOptions = {}) {
  const {theme='dark',speed=0.28,helixSpeed=0.85,turns=3,radius=96,disturbance=78,autoRotate=true} = options;
  const primary = options.color ?? (theme === 'dark' ? '#2cc7e7' : '#087c9e');
  const accent = options.accent ?? (theme === 'dark' ? '#b1efff' : '#32aec9');
  const cage = options.cubeColor ?? (theme === 'dark' ? '#81b5d0' : '#48788e');
  svg.setAttribute('viewBox',`0 0 ${W} ${H}`);
  svg.setAttribute('preserveAspectRatio','xMidYMid meet');
  const root = el('g',svg,{fill:'none','stroke-linecap':'round','stroke-linejoin':'round','pointer-events':'none','aria-hidden':'true'});
  const rear = el('g',root,{'data-layer':'cube-back'});
  const planes = faces.map(() => el('path',rear,{fill:cage,stroke:'none',opacity:0}));
  const hiddenEdges = edges.map(() => el('path',rear,{stroke:cage,'stroke-width':0.9,'stroke-dasharray':'3 5'}));
  const middle = el('g',root,{'data-layer':'dna'});
  const rungGroup = el('g',middle), strandGroup = el('g',middle), beadGroup = el('g',middle);
  const chains = [0,1].map(() => Array.from({length:N+1},newNode));
  const basePaths = chains.map((_,i) => el('path',strandGroup,{stroke:i?accent:primary,'stroke-width':1.15,opacity:0.52}));
  const segments = chains.map((_,i) => Array.from({length:N/4},() => el('path',strandGroup,{stroke:i?accent:primary,'stroke-width':2})));
  const rungs = Array.from({length:PAIRS+1},() => [el('path',rungGroup,{stroke:primary}),el('path',rungGroup,{stroke:accent})]);
  const beads = chains.map((_,i) => Array.from({length:PAIRS+1},() => el('circle',beadGroup,{fill:i?accent:primary,stroke:'none',r:1.6})));
  const front = el('g',root,{'data-layer':'cube-front'});
  const frontEdges = edges.map(() => el('path',front,{stroke:cage,'stroke-width':1.25}));
  const vertices = corners.map(() => el('circle',front,{fill:cage,stroke:'none',r:2.4}));
  const media = window.matchMedia('(prefers-reduced-motion: reduce)');
  let reduced=media.matches, visible=true, disposed=false, frame=0,timeout=0,last=0,elapsed=0;
  let yaw=0.64,pitch=-0.39, targetYaw=yaw,targetPitch=pitch;
  let cy=Math.cos(yaw),sy=Math.sin(yaw),cx=Math.cos(pitch),sx=Math.sin(pitch);
  const FRAME_INTERVAL = 1000 / 30;
  let scrolling = false;
  let scrollTimer: number | null = null;
  let pointer: {x:number;y:number}|null=null;
  let drag: {id:number;x:number;y:number}|null=null;
  const oldCursor=svg.style.cursor;
  svg.style.cursor='grab';
  function rotate(v:V):V { const x=v.x*cy+v.z*sy, z=-v.x*sy+v.z*cy; return {x,y:v.y*cx-z*sx,z:v.y*sx+z*cx}; }
  function inverse(v:V):V { const y=v.y*cx+v.z*sx, z=-v.y*sx+v.z*cx; return {x:v.x*cy-z*sy,y,z:v.x*sy+z*cy}; }
  function project(v:V):V { const r=rotate(v), s=FOCAL/(FOCAL-r.z); return {x:W/2+r.x*s,y:H/2+r.y*s,z:r.z}; }
  function drawCube() {
    const projected=corners.map(project);
    const facing=faces.map(face => {const n=rotate(face.normal); const center=rotate({x:face.normal.x*HALF,y:face.normal.y*HALF,z:face.normal.z*HALF}); return n.x*(-center.x)+n.y*(-center.y)+n.z*(FOCAL-center.z)>0;});
    planes.forEach((plane,i) => {plane.setAttribute('d',path(faces[i].indices.map(j=>projected[j]))+'Z');plane.setAttribute('opacity',facing[i]?'0':'0.025');});
    edges.forEach(([a,b],i)=>{
      const isFront=faces.some((face,j)=>facing[j]&&face.indices.includes(a)&&face.indices.includes(b));
      const d=line(projected[a],projected[b]);
      hiddenEdges[i].setAttribute('d',d);hiddenEdges[i].setAttribute('opacity',isFront?'0':'0.23');
      frontEdges[i].setAttribute('d',d);frontEdges[i].setAttribute('opacity',isFront?'0.68':'0');
    });
    vertices.forEach((v,i)=>{const p=projected[i];v.setAttribute('cx',f(p.x));v.setAttribute('cy',f(p.y));v.setAttribute('opacity',f(0.25+0.65*clamp((p.z+260)/520,0,1)));});
  }
  function geometry(node:Node,u:number,side:number,dt:number) {
    // The helix axis and its elastic offsets are in cube-local 3D coordinates.
    const phase=u*turns*TAU+elapsed*helixSpeed+side*Math.PI;
    const r=55*(0.89+0.11*Math.sin(u*Math.PI));
    const along=(u-0.5)*272;
    const a=0.26, transverse=r*Math.cos(phase)+6*Math.sin(u*TAU);
    node.p={x:transverse*Math.cos(a)+along*Math.sin(a),y:along*Math.cos(a)-transverse*Math.sin(a),z:r*Math.sin(phase)};
    const q=project(node.p);let target=zero();
    if(pointer&&!drag&&!reduced&&disturbance>0){
      const dx=q.x-pointer.x,dy=q.y-pointer.y,dist=Math.hypot(dx,dy),k=clamp(1-dist/Math.max(1,radius),0,1);
      if(k>0){const angle=dist>0.01?Math.atan2(dy,dx):phase;const s=disturbance*k*k*(3-2*k)*(FOCAL-q.z)/FOCAL;target=inverse({x:Math.cos(angle)*s,y:Math.sin(angle)*s,z:5*k*Math.sin(phase)});}
    }
    if(reduced){node.d=zero();node.v=zero();}
    else {const count=Math.max(1,Math.ceil(dt*120)),h=dt/count;for(let i=0;i<count;i++)for(const key of ['x','y','z'] as const){node.v[key]+=((target[key]-node.d[key])*145-node.v[key]*19)*h;node.d[key]+=node.v[key]*h;}}
    // Keep every displaced point inside the actual cube, not just a screen mask.
    const limit=HALF-8;
    node.screen=project({x:clamp(node.p.x+node.d.x,-limit,limit),y:clamp(node.p.y+node.d.y,-limit,limit),z:clamp(node.p.z+node.d.z,-limit,limit)});
  }
  function render(dt:number){
    cy=Math.cos(yaw);sy=Math.sin(yaw);cx=Math.cos(pitch);sx=Math.sin(pitch);
    drawCube();
    chains.forEach((chain,side)=>{
      chain.forEach((n,i)=>geometry(n,i/N,side,dt));
      basePaths[side].setAttribute('d',path(chain.map(n=>n.screen)));
      segments[side].forEach((segment,j)=>{const pts=chain.slice(j*4,j*4+5).map(n=>n.screen),d=clamp((pts[2].z+180)/360,0,1);segment.setAttribute('d',path(pts));segment.setAttribute('opacity',f(.35+.65*d));segment.setAttribute('stroke-width',f(1.0+1.65*d));});
    });
    for(let j=0;j<=PAIRS;j++){
      const p=chains[0][j*STEP].screen,q=chains[1][j*STEP].screen;
      const mid=(k:number):V=>({x:p.x+(q.x-p.x)*k,y:p.y+(q.y-p.y)*k,z:p.z+(q.z-p.z)*k});
      rungs[j][0].setAttribute('d',line(p,mid(.48)));rungs[j][1].setAttribute('d',line(mid(.52),q));
      [p,q].forEach((v,i)=>{const depth=clamp((v.z+180)/360,0,1),b=beads[i][j],r=rungs[j][i];b.setAttribute('cx',f(v.x));b.setAttribute('cy',f(v.y));b.setAttribute('r',f(.8+1.2*depth));b.setAttribute('opacity',f(.45+.55*depth));r.setAttribute('stroke-width',f(.85+.65*depth));r.setAttribute('opacity',f(.32+.45*depth));});
    }
  }
  function stop(){if(frame)cancelAnimationFrame(frame);if(timeout)window.clearTimeout(timeout);frame=0;timeout=0;last=0;}
  function start(){if(!frame&&!timeout&&!disposed&&visible&&!reduced&&!scrolling){last=0;frame=requestAnimationFrame(tick);}}
  function handleScroll(){scrolling=true;stop();if(scrollTimer!==null)window.clearTimeout(scrollTimer);scrollTimer=window.setTimeout(()=>{scrolling=false;scrollTimer=null;start();},180);}
  function tick(now:number){frame=0;if(disposed||!visible||reduced)return;if(scrolling)return;if(last&&now-last<FRAME_INTERVAL){timeout=window.setTimeout(()=>{timeout=0;frame=requestAnimationFrame(tick);},FRAME_INTERVAL-(now-last));return;}const dt=last?clamp((now-last)/1000,0,.035):1/60;last=now;elapsed+=dt;if(autoRotate&&!drag)targetYaw+=dt*speed;const easing=1-Math.exp(-12*dt);yaw+=(targetYaw-yaw)*easing;pitch+=(targetPitch-pitch)*easing;render(dt);frame=requestAnimationFrame(tick);}
  function position(e:PointerEvent){const matrix=svg.getScreenCTM();return matrix?new DOMPoint(e.clientX,e.clientY).matrixTransform(matrix.inverse()):null;}
  function move(e:PointerEvent){
    if(drag&&e.pointerId===drag.id){const scale=svg.getBoundingClientRect().width/W;targetYaw+=(e.clientX-drag.x)/Math.max(.2,scale)*.009;targetPitch=clamp(targetPitch+(e.clientY-drag.y)/Math.max(.2,scale)*.009,-1.25,1.25);drag.x=e.clientX;drag.y=e.clientY;pointer=null;if(reduced){yaw=targetYaw;pitch=targetPitch;render(0);}return;}
    if(e.pointerType==='touch'||reduced||drag)return;const p=position(e);pointer=p?{x:p.x,y:p.y}:null;
  }
  function down(e:PointerEvent){if(e.button!==0||drag)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY};pointer=null;svg.style.cursor='grabbing';svg.setPointerCapture(e.pointerId);}
  function up(e:PointerEvent){if(!drag||e.pointerId!==drag.id)return;drag=null;svg.style.cursor='grab';if(svg.hasPointerCapture(e.pointerId))svg.releasePointerCapture(e.pointerId);}
  function leave(){pointer=null;}
  function motionChange(){reduced=media.matches;pointer=null;if(reduced){stop();render(0);}else start();}
  const observer=typeof IntersectionObserver!=='undefined'?new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)start();else{leave();stop();}}):null;
  observer?.observe(svg);
  window.addEventListener("scroll",handleScroll,{passive:true});
  svg.addEventListener('pointerdown',down);svg.addEventListener('pointermove',move);svg.addEventListener('pointerup',up);svg.addEventListener('pointercancel',up);svg.addEventListener('lostpointercapture',up);svg.addEventListener('pointerleave',leave);media.addEventListener('change',motionChange);
  render(0);start();
  return ()=>{disposed=true;stop();observer?.disconnect();window.removeEventListener("scroll",handleScroll);if(scrollTimer!==null)window.clearTimeout(scrollTimer);svg.removeEventListener('pointerdown',down);svg.removeEventListener('pointermove',move);svg.removeEventListener('pointerup',up);svg.removeEventListener('pointercancel',up);svg.removeEventListener('lostpointercapture',up);svg.removeEventListener('pointerleave',leave);media.removeEventListener('change',motionChange);if(drag&&svg.hasPointerCapture(drag.id))svg.releasePointerCapture(drag.id);svg.style.cursor=oldCursor;root.remove();};
}
