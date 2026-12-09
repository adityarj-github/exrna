/** Stylized microbial cells and flagella in a rotatable SVG cube. */
export type MicrobialCubeOptions = {
  theme?: 'dark' | 'light';
  color?: string;
  accent?: string;
  cubeColor?: string;
  speed?: number;
  microbeSpeed?: number;
  signalSpeed?: number;
  radius?: number;
  disturbance?: number;
  autoRotate?: boolean;
};
const NS = 'http://www.w3.org/2000/svg';
const W = 640, H = 600, HALF = 155, FOCAL = 880;
const TAU = Math.PI * 2;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const f = (n: number) => n.toFixed(2);
type V = { x: number; y: number; z: number };
type Node = { screen: V; d: V; v: V };
const zero = (): V => ({ x: 0, y: 0, z: 0 });
const newNode = (): Node => ({ screen: zero(), d: zero(), v: zero() });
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
export function mountMicrobialCube(svg: SVGSVGElement, options: MicrobialCubeOptions = {}) {
  const {theme='dark',speed=0.28,microbeSpeed=0.85,signalSpeed=0.8,radius=96,disturbance=65,autoRotate=true} = options;
  const primary = options.color ?? (theme === 'dark' ? '#2cc7e7' : '#087c9e');
  const accent = options.accent ?? (theme === 'dark' ? '#b1efff' : '#32aec9');
  const cage = options.cubeColor ?? (theme === 'dark' ? '#81b5d0' : '#48788e');
  svg.setAttribute('viewBox',`0 0 ${W} ${H}`);
  svg.setAttribute('preserveAspectRatio','xMidYMid meet');
  const root = el('g',svg,{fill:'none','stroke-linecap':'round','stroke-linejoin':'round','pointer-events':'none','aria-hidden':'true'});
  const rear = el('g',root,{'data-layer':'cube-back'});
  const planes = faces.map(() => el('path',rear,{fill:cage,stroke:'none',opacity:0}));
  const hiddenEdges = edges.map(() => el('path',rear,{stroke:cage,'stroke-width':0.9,'stroke-dasharray':'3 5'}));
  const middle = el('g',root,{'data-layer':'microbes'});
  const membranes = el('g',middle,{'data-layer':'cell-membranes'});
  const signalGroup = el('g',middle,{'data-layer':'signals'});
  const interiors = el('g',middle,{'data-layer':'cell-interiors'});
  type Curve = {nodes: Node[]; at:(u:number,t:number)=>V; paths: SVGPathElement[]; signal?: SVGCircleElement; phase:number; width:number; opacity:number; pieces:number};
  const curves: Curve[]=[];
  function addCurve(parent:SVGElement, at:(u:number,t:number)=>V, n:number, color:string, width:number, opacity:number, pulse=false, phase=0){
    const pieces=Math.ceil(n/10), count=pieces*10;
    const curve:Curve={nodes:Array.from({length:count+1},newNode),at,paths:Array.from({length:pieces},()=>el('path',parent,{stroke:color})),width,opacity,pieces,phase};
    if(pulse)curve.signal=el('circle',signalGroup,{fill:accent,stroke:'none',r:2.8});
    curves.push(curve);return curve;
  }
  const tails = el('g',middle,{'data-layer':'flagella'});
  type Cell = { center:V; half:number; r:number; yaw:number; pitch:number; phase:number; tail:number };
  const cells:Cell[] = [
    {center:{x:-20,y:-34,z:18},half:47,r:32,yaw:-.35,pitch:-.49,phase:.6,tail:44},
    {center:{x:66,y:62,z:13},half:29,r:22,yaw:-.21,pitch:.64,phase:2.5,tail:32},
    {center:{x:68,y:-87,z:-28},half:19,r:16,yaw:-.72,pitch:.32,phase:4.1,tail:26},
  ];
  // Each capsule and its flagella share a moving local frame.
  function transform(c:Cell,v:V,t:number):V {
    const q=t*microbeSpeed;
    const yaw=c.yaw+.19*Math.sin(q*.62+c.phase),pitch=c.pitch+.15*Math.cos(q*.73+c.phase);
    const x=v.x*Math.cos(pitch)-v.y*Math.sin(pitch),y=v.x*Math.sin(pitch)+v.y*Math.cos(pitch);
    return {x:c.center.x+Math.cos(yaw)*x+Math.sin(yaw)*v.z+5*Math.sin(q*.7+c.phase),
      y:c.center.y+y+5*Math.cos(q*.91+c.phase),
      z:c.center.z-Math.sin(yaw)*x+Math.cos(yaw)*v.z+4*Math.sin(q*.83+c.phase)};
  }
  // Capsule with cylindrical middle and rounded hemispherical ends.
  function surface(c:Cell,u:number,phi:number,t:number,scale=1):V {
    const capLength=Math.PI*c.r/2;
    const distance=u*(2*capLength+2*c.half);
    let x:number,r:number;
    if(distance<capLength){const a=distance/c.r-Math.PI/2;x=-c.half+c.r*Math.sin(a);r=c.r*Math.cos(a);}
    else if(distance<capLength+2*c.half){x=distance-capLength-c.half;r=c.r;}
    else {const a=(distance-capLength-2*c.half)/c.r;x=c.half+c.r*Math.sin(a);r=c.r*Math.cos(a);}
    const a=phi+.09*Math.sin(t*microbeSpeed+c.phase);
    return transform(c,{x:x*scale,y:r*Math.cos(a)*scale,z:r*Math.sin(a)*scale},t);
  }
  for(const [i,c] of cells.entries()){
    const large=i===0;
    for(let j=0;j<(large?12:10);j++){
      const phi=j*TAU/(large?12:10);
      addCurve(membranes,(u,t)=>surface(c,u,phi,t),50,primary,j%3===0?1.45:1.05,.95);
    }
    // Circumferential contours describe the cell wall in three dimensions.
    for(let j=1;j<=(large?13:9);j++){
      const u=j/(large?14:10);
      addCurve(membranes,(v,t)=>surface(c,u,v*TAU,t),40,primary,j%3===0?1.1:.75,j%3===0?.85:.55);
    }
    // A loosely coiled nucleoid inside the translucent bacterial envelope.
    addCurve(interiors,(u,t)=>{
      const a=u*TAU*2.8+c.phase+.28*Math.sin(t*microbeSpeed*.5);
      return transform(c,{x:(u-.5)*(2*c.half+c.r*.8),y:c.r*.46*Math.cos(a),z:c.r*.46*Math.sin(a)},t);
    },60,accent,1.65,.95,true,i*.29);
    if(large){
      // A secondary envelope contour and short hairlike pili.
      for(let j=0;j<4;j++)addCurve(interiors,(u,t)=>surface(c,u,j*TAU/4+.26,t,.86),50,accent,.7,.45);
      for(let j=0;j<12;j++){
        const u=.19+j*.62/11,phi=j*2.399963;
        addCurve(membranes,(v,t)=>{
          const a=surface(c,u,phi,t),b=surface(c,u,phi,t,1.22);
          return {x:a.x+(b.x-a.x)*v,y:a.y+(b.y-a.y)*v,z:a.z+(b.z-a.z)*v};
        },10,accent,.85,.68);
      }
    }
    // Flagella undulate continuously rather than applying a distortion to a picture.
    const count=large?3:2;
    for(let j=0;j<count;j++){
      const angle=j*TAU/count+c.phase;
      const sign=i===0?-1:i===1?1:-1;
      addCurve(tails,(u,t)=>{
        const a=u*TAU*1.5-t*microbeSpeed*2.8+angle;
        const taper=Math.sin(u*Math.PI/2);
        const wave=c.r*.46*taper;
        return transform(c,{x:sign*(c.half+c.r+c.tail*u),y:wave*Math.cos(a)+Math.cos(angle)*10*u,z:wave*Math.sin(a)+Math.sin(angle)*10*u},t);
      },60,j===0?accent:primary,j===0?1.65:1.15,.94);
    }
  }
  // Small coccoid cells illustrate microbial diversity without asserting a species.
  const cocci:Cell[] = [
    {center:{x:-75,y:63,z:58},half:0,r:14,yaw:0,pitch:0,phase:1.4,tail:0},
    {center:{x:-97,y:89,z:50},half:0,r:11,yaw:0,pitch:0,phase:2.0,tail:0},
    {center:{x:-64,y:95,z:70},half:0,r:10,yaw:0,pitch:0,phase:2.6,tail:0},
  ];
  for(const c of cocci){
    for(let j=0;j<6;j++)addCurve(membranes,(u,t)=>surface(c,u,j*TAU/6,t),30,primary,1.1,.85);
    for(let j=1;j<4;j++)addCurve(membranes,(u,t)=>surface(c,j/4,u*TAU,t),30,accent,.85,.64);
  }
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
  function geometry(node:Node,base:V,dt:number,phase:number){
    const q=project(base);let target=zero();
    if(pointer&&!drag&&!reduced&&disturbance>0){
      const dx=q.x-pointer.x,dy=q.y-pointer.y,dist=Math.hypot(dx,dy),k=clamp(1-dist/Math.max(1,radius),0,1);
      if(k>0){const angle=dist>0.01?Math.atan2(dy,dx):phase;const s=disturbance*k*k*(3-2*k)*(FOCAL-q.z)/FOCAL;target=inverse({x:Math.cos(angle)*s,y:Math.sin(angle)*s,z:5*k*Math.sin(phase)});}
    }
    if(reduced){node.d=zero();node.v=zero();}
    else {const count=Math.max(1,Math.ceil(dt*120)),h=dt/count;for(let i=0;i<count;i++)for(const key of ['x','y','z'] as const){node.v[key]+=((target[key]-node.d[key])*145-node.v[key]*19)*h;node.d[key]+=node.v[key]*h;}}
    const limit=HALF-8;
    node.screen=project({x:clamp(base.x+node.d.x,-limit,limit),y:clamp(base.y+node.d.y,-limit,limit),z:clamp(base.z+node.d.z,-limit,limit)});
  }
  function render(dt:number){
    cy=Math.cos(yaw);sy=Math.sin(yaw);cx=Math.cos(pitch);sx=Math.sin(pitch);
    drawCube();
    for(const curve of curves){
      const count=curve.nodes.length-1;
      curve.nodes.forEach((n,i)=>geometry(n,curve.at(i/count,elapsed),dt,i*.21));
      curve.paths.forEach((segment,j)=>{
        const pts=curve.nodes.slice(j*10,j*10+11).map(n=>n.screen),d=clamp((pts[5].z+155)/310,0,1);
        segment.setAttribute('d',path(pts));segment.setAttribute('opacity',f(curve.opacity*(.24+.76*d)));segment.setAttribute('stroke-width',f(curve.width*(.68+.67*d)));
      });
      if(curve.signal){
        const progress=((elapsed*signalSpeed*.32+curve.phase)%1+1)%1, index=progress*count,i=Math.min(count-1,Math.floor(index)),k=index-i;
        const a=curve.nodes[i].screen,b=curve.nodes[i+1].screen,depth=clamp((a.z+155)/310,0,1);
        curve.signal.setAttribute('cx',f(a.x+(b.x-a.x)*k));curve.signal.setAttribute('cy',f(a.y+(b.y-a.y)*k));curve.signal.setAttribute('r',f(1.35+depth*1.65));curve.signal.setAttribute('opacity',f((.25+.75*depth)*Math.min(1,progress*12,(1-progress)*12)));
      }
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
