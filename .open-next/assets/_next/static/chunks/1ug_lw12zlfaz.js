(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,12770,a=>{"use strict";let b=(a,b,c)=>Math.max(b,Math.min(c,a)),c=(a,b)=>"number"==typeof a&&Number.isFinite(a)?a:b,d=a=>{let b=Math.imul(0x6d2b79f5^a,0x45d9f3b);return(((b=Math.imul(b^b>>>16,0x45d9f3b))^b>>>16)>>>0)/0x100000000};function e(a,b,c){let d=document.createElement("canvas");d.width=b,d.height=c;let e=d.getContext("2d",{willReadFrequently:!0});if(!e)throw Error("Canvas image sampling unavailable.");return e.drawImage(a,0,0,b,c),e.getImageData(0,0,b,c).data}let f=`#version 300 es
precision highp float;
layout(location=0) in vec3 aPosition;
layout(location=1) in vec4 aColor;
uniform float uTime,uGather,uDepth,uDrift,uHover,uRadius,uScatter,uPointSize,uBurst,uFlipY,uFlipZ;
uniform vec2 uFit,uViewport,uPointer,uAngles;
out vec3 vColor;
out float vAlpha;
float hash(float n) { return fract(sin(n*127.1+311.7)*43758.5453123); }
void main(){
  float id=float(gl_VertexID)+1.;
  vec3 rnd=vec3(hash(id),hash(id+31.37),hash(id+173.));
  vec3 p=aPosition;
  p.y*=uFlipY;
  p.z=clamp(p.z*uDepth*uFlipZ,-2.3,2.3);
  float gather=1.-pow(1.-clamp(uGather,0.,1.),3.);
  // A coherent wave travels along the strand. Keep the edges anchored.
  vec2 uv=vec2(p.x*uFit.x,p.y*uFit.y);
  float edge=1.-smoothstep(.83,1.,max(abs(uv.x),abs(uv.y)));
  float phase=4.3*p.x+2.1*p.y-2.05*uTime;
  float crest=sin(phase)+.3*sin(phase*1.63+.75*uTime);
  float amplitude=uDrift*edge*smoothstep(.5,1.,uGather)*(.95+.24*p.z);
  p.xy+=amplitude*(vec2(-.37,.93)*crest+vec2(.13,.07)*cos(phase));
  vec3 cloudOffset=(rnd-.5)*vec3(2.4,1.7,2.);
  p+=cloudOffset*(1.-gather+uBurst*.50);
  float cy=cos(uAngles.x),sy=sin(uAngles.x),cx=cos(uAngles.y),sx=sin(uAngles.y);
  p=vec3(cy*p.x+sy*p.z,p.y,-sy*p.x+cy*p.z);
  p=vec3(p.x,cx*p.y-sx*p.z,sx*p.y+cx*p.z);
  float perspective=1./max(.55,1.-p.z*.17);
  // At rest the particles share the reference image's exact UV projection.
  vec2 ndc=p.xy*uFit*mix(perspective,1.,gather);
  vec2 along=normalize(vec2(1.,.45));
  vec2 across=vec2(-along.y,along.x);
  vec2 projected=ndc*uViewport*.5;
  vec2 d=projected-uPointer*uViewport*.5;
  // Push across the DNA's diagonal, with ripples that travel out from the split.
  vec2 local=vec2(dot(d,along),dot(d,across))/uRadius;
  float distanceFromPointer=length(local*vec2(1.,1.2));
  float envelope=1.-smoothstep(0.,1.35,distanceFromPointer);
  float side=tanh(local.y*30.+p.z*.5);
  float ripple=.86+.14*sin(distanceFromPointer*17.-uTime*10.);
  vec2 pushed=(across*side*ripple+along*local.x*.19)*envelope*uHover*uScatter;
  // Keep offscreen ends from being pulled into view near the canvas border.
  vec2 edgePx=(1.-abs(ndc))*uViewport*.5;
  float edgeRoom=min(edgePx.x,edgePx.y);
  float edgeBlend=smoothstep(0.,uRadius*.55,edgeRoom);
  float safeTravel=min(1.,max(0.,edgeRoom)/max(1.,length(pushed)));
  ndc+=pushed*edgeBlend*safeTravel*2./uViewport;
  gl_Position=vec4(ndc,0.,1.);
  float light=max(aColor.r,max(aColor.g,aColor.b));
  gl_PointSize=clamp(uPointSize*perspective*(.73+rnd.x*.54)*(.88+light*.30),1.,8.);
  vColor=pow(max(aColor.rgb,vec3(0.)),vec3(1.));
  vAlpha=aColor.a*(.28+.72*smoothstep(.015,.45,light))*(.28+.72*gather);
}`,g=`#version 300 es
precision mediump float;
in vec3 vColor;
in float vAlpha;
out vec4 fragColor;
void main(){
  float r=length(gl_PointCoord-.5);
  float coverage=1.-smoothstep(.29,.50,r);
  fragColor=vec4(vColor,vAlpha*coverage);
}`;function h(a,b,c){let d=a.createShader(b);if(!d)throw Error("Could not allocate WebGL shader.");if(a.shaderSource(d,c),a.compileShader(d),!a.getShaderParameter(d,a.COMPILE_STATUS)){let b=a.getShaderInfoLog(d);throw a.deleteShader(d),Error(b||"Shader compilation failed.")}return d}a.s(["mountNeuralCloud",0,function(a,i,j,k){let l={clickBurst:!1,alignToImage:!0,maxPoints:54e4,mobilePoints:165e3,pointSize:1.18,hoverRadius:112,scatterStrength:76,autoMotion:!0,drift:.016,gatherDuration:2.3,onError:k},m=!1,n=new AbortController,o=!1,p=0,q=0,r=0,s=!1,t=!1,u=Math.round(b(c(l.maxPoints,262144),2e3,1e6)),v=Math.round(b(c(l.mobilePoints,9e4),1e3,u)),w=c(l.mobileBreakpoint,720),x=b(c(l.maxDpr,1.75),.75,2.5),y=b(c(l.pointSize,1.13),.2,3),z=b(c(l.depth,1),0,3),A=b(c(l.drift,.015),0,.25),B=Math.max(1,c(l.hoverRadius,120)),C=Math.max(0,c(l.scatterStrength,140)),D=Math.max(0,c(l.gatherDuration,2.3)),E=b(c(l.scale,.94),.1,2),F=!1!==l.autoMotion,G=window.matchMedia("(prefers-reduced-motion: reduce)"),H={x:0,y:0,targetX:0,targetY:0,hover:0,active:0},I=0,J=1,K=1,L=1,M=0,N=0,O=null,P=null,Q=null,R=null,S=null,T=null,U=null,V=null,W=null,X={};function Y(){p&&cancelAnimationFrame(p),p=0,r=0}function Z(a){if(!o){let b=a instanceof Error?a:Error(String(a));aj(),l.onError?.(b)}}function $(){if(o||!T)return;let b=a.getBoundingClientRect();J=Math.max(1,b.width),K=Math.max(1,b.height),L=Math.min(window.devicePixelRatio||1,x,J<w?1.5:x);let c=Math.max(1,Math.round(J*L)),d=Math.max(1,Math.round(K*L));if((a.width!==c||a.height!==d)&&(a.width=c,a.height=d),T.viewport(0,0,c,d),s){let a=J<w?v:u;a!==N&&_(a),ab()}}function _(a){T&&V&&P&&(O=function(a,c,f){let g=a.naturalWidth/a.naturalHeight,h=Math.max(1,Math.min(f,Math.floor(Math.sqrt(f*g)))),i=Math.max(1,Math.floor(f/h)),j=document.createElement("canvas");j.width=h,j.height=i;let k=j.getContext("2d");k.scale(h/1536,i/1024),k.beginPath(),k.moveTo(0,580),k.lineTo(212,693),k.bezierCurveTo(304,550,352,568,480,606),k.bezierCurveTo(593,637,592,456,700,461),k.lineTo(900,443),k.lineTo(950,362),k.lineTo(679,368),k.lineTo(580,330),k.lineTo(618,289),k.lineTo(724,333),k.lineTo(797,284),k.lineTo(739,196),k.lineTo(677,0),k.lineTo(1536,0),k.lineTo(1536,535),k.lineTo(1392,518),k.lineTo(1220,507),k.bezierCurveTo(1160,552,1228,603,1295,675),k.bezierCurveTo(1343,725,1318,799,1390,867),k.lineTo(1536,953),k.lineTo(1536,1007),k.lineTo(1347,914),k.bezierCurveTo(1287,872,1278,699,1190,652),k.lineTo(1079,528),k.lineTo(958,728),k.lineTo(717,979),k.lineTo(721,829),k.lineTo(820,787),k.lineTo(653,812),k.lineTo(602,749),k.lineTo(525,734),k.bezierCurveTo(403,897,273,826,229,823),k.bezierCurveTo(139,940,72,962,0,982),k.closePath(),k.fill();let l=k.getImageData(0,0,h,i).data,m=e(a,h,i),n=c?e(c,h,i):null,o=new Float32Array(h*i*7),p=0;for(let a=0;a<i;a++)for(let c=0;c<h;c++){let e=a*h+c,f=4*e,j=m[f],k=b(Math.max((190-j)/66,(j-203)/42,(m[f+1]-j-26)/46),0,1),q=m[f+3]*l[f+3]/65025*k*k*(3-2*k);if(q<.025)continue;let r=m[f]/255,s=m[f+1]/255,t=m[f+2]/255,u=Math.max(r,s,t),v=n?n[f]/255:Math.pow(u,.7);o[p++]=((c+.5+(d(3*e+1)-.5)*.85)/h*2-1)*g,o[p++]=1-(a+.5+(d(3*e+2)-.5)*.85)/i*2,o[p++]=(v-.5)*1.2+(d(3*e+3)-.5)*.045,o[p++]=r,o[p++]=s,o[p++]=t,o[p++]=q}return{data:o.subarray(0,p),aspect:g,columns:h}}(P,Q,a),N=a,M=O.data.length/7,T.bindBuffer(T.ARRAY_BUFFER,V),T.bufferData(T.ARRAY_BUFFER,O.data,T.STATIC_DRAW),l.onReady?.(M))}function aa(a){if(p=0,o||!T||!U||!W||!O||!s||!t||document.hidden)return;let c=r?Math.min((a-r)/1e3,.05):1/60;r=a;let d=G.matches;d||(q+=c);let e=1-Math.exp(-(9*c));H.x+=(H.targetX-H.x)*e,H.y+=(H.targetY-H.y)*e,H.hover+=((d?0:H.active)-H.hover)*e,I*=Math.exp(-(3.1*c));let f=d?0:q,g=J/K,h="cover"!==l.fit,i=l.alignToImage?1:(h?Math.min(1,O.aspect/g):Math.max(1,O.aspect/g))*E,k=l.alignToImage?1:(h?Math.min(1,g/O.aspect):Math.max(1,g/O.aspect))*E,n=J*i/O.columns;T.clear(T.COLOR_BUFFER_BIT),T.useProgram(U),T.bindVertexArray(W);let u=(a,b)=>T.uniform1f(X[a],b),v=(a,b,c)=>T.uniform2f(X[a],b,c);u("uTime",f),u("uGather",d||0===D?1:Math.min(1,q/D)),u("uDepth",z),u("uDrift",d||!F?0:A),u("uHover",H.hover),u("uRadius",Math.min(B,Math.max(42,.17*J))),u("uScatter",Math.min(C,.14*J)),u("uBurst",d?0:I),u("uPointSize",b(n*y,.78,3.4)*L),u("uFlipY",l.flipY?-1:1),u("uFlipZ",l.flipZ?-1:1),v("uFit",i/O.aspect,k),v("uViewport",J,K),v("uPointer",H.x,H.y),v("uAngles",0,0),T.drawArrays(T.POINTS,0,M),T.bindVertexArray(null),!m&&(d||q>=D)&&(m=!0,j());let w=q<D+.15||H.hover>.005||I>.005;!d&&(F||w||H.active)?p=requestAnimationFrame(aa):r=0}function ab(){o||!s||!t||document.hidden||p||(p=requestAnimationFrame(aa))}function ac(c){let d=a.getBoundingClientRect();H.targetX=b((c.clientX-d.left)/Math.max(1,d.width)*2-1,-1,1),H.targetY=b(1-(c.clientY-d.top)/Math.max(1,d.height)*2,-1,1),!H.active&&H.hover<.03&&(H.x=H.targetX,H.y=H.targetY),H.active=1,ab()}function ad(){H.active=0,ab()}function ae(a){ac(a),!1===l.clickBurst||G.matches||(I=1,ab())}function af(a){"mouse"!==a.pointerType&&ad()}function ag(){document.hidden?Y():ab()}function ah(){G.matches&&(H.active=0,H.hover=0,I=0,q=D),ab()}function ai(a){a.preventDefault(),Z(Error("WebGL context lost."))}function aj(){o||(o=!0,n.abort(),Y(),R?.disconnect(),S?.disconnect(),a.removeEventListener("pointermove",ac),a.removeEventListener("pointerleave",ad),a.removeEventListener("pointercancel",ad),a.removeEventListener("pointerdown",ae),a.removeEventListener("pointerup",af),a.removeEventListener("webglcontextlost",ai),window.removeEventListener("resize",$),document.removeEventListener("visibilitychange",ag),G.removeEventListener("change",ah),T&&(V&&T.deleteBuffer(V),W&&T.deleteVertexArray(W),U&&T.deleteProgram(U)),P=null,Q=null,O=null)}try{if(!(T=a.getContext("webgl2",{alpha:!0,antialias:!1,premultipliedAlpha:!0,powerPreference:"high-performance",depth:!1,stencil:!1})))throw Error("WebGL 2 is not available on this device.");let b=h(T,T.VERTEX_SHADER,f),c=h(T,T.FRAGMENT_SHADER,g);if(!(U=T.createProgram()))throw Error("Could not allocate WebGL program.");if(T.attachShader(U,b),T.attachShader(U,c),T.linkProgram(U),T.deleteShader(b),T.deleteShader(c),!T.getProgramParameter(U,T.LINK_STATUS))throw Error(T.getProgramInfoLog(U)||"Shader link failed.");for(let a of["uTime","uGather","uDepth","uDrift","uHover","uRadius","uScatter","uPointSize","uBurst","uFlipY","uFlipZ","uFit","uViewport","uPointer","uAngles"])X[a]=T.getUniformLocation(U,a);if(V=T.createBuffer(),W=T.createVertexArray(),!V||!W)throw Error("Could not allocate point buffer.");T.bindVertexArray(W),T.bindBuffer(T.ARRAY_BUFFER,V),T.enableVertexAttribArray(0),T.vertexAttribPointer(0,3,T.FLOAT,!1,28,0),T.enableVertexAttribArray(1),T.vertexAttribPointer(1,4,T.FLOAT,!1,28,12),T.bindVertexArray(null),T.disable(T.DEPTH_TEST),T.enable(T.BLEND),T.blendFuncSeparate(T.SRC_ALPHA,T.ONE_MINUS_SRC_ALPHA,T.ONE,T.ONE_MINUS_SRC_ALPHA),T.clearColor(0,0,0,0),$(),(R=new ResizeObserver(()=>{try{$()}catch(a){Z(a)}})).observe(a),(S=new IntersectionObserver(a=>{(t=a[0]?.isIntersecting??!0)?ab():Y()})).observe(a),a.addEventListener("pointermove",ac,{passive:!0}),a.addEventListener("pointerleave",ad),a.addEventListener("pointercancel",ad),a.addEventListener("pointerdown",ae,{passive:!0}),a.addEventListener("pointerup",af,{passive:!0}),a.addEventListener("webglcontextlost",ai),window.addEventListener("resize",$,{passive:!0}),document.addEventListener("visibilitychange",ag),G.addEventListener("change",ah),(async()=>{try{if(i.complete||await i.decode(),!i.naturalWidth)throw Error("Neural image unavailable");if(P=i,o)return;s=!0,_(J<w?v:u),q=G.matches?D:0,ab()}catch(a){Z(a)}})()}catch(a){Z(a)}return{dispose:aj,replay(){o||(q=0,r=0,I=0,ab())}}}])}]);