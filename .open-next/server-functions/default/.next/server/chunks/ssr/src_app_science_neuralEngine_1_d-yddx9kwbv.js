module.exports=[24312,a=>{"use strict";let b=(a,b,c)=>Math.max(b,Math.min(c,a)),c=(a,b)=>"number"==typeof a&&Number.isFinite(a)?a:b,d=a=>{let b=Math.imul(0x6d2b79f5^a,0x45d9f3b);return(((b=Math.imul(b^b>>>16,0x45d9f3b))^b>>>16)>>>0)/0x100000000};function e(a,b,c){let d=document.createElement("canvas");d.width=b,d.height=c;let e=d.getContext("2d",{willReadFrequently:!0});if(!e)throw Error("Canvas image sampling unavailable.");return e.drawImage(a,0,0,b,c),e.getImageData(0,0,b,c).data}let f=`#version 300 es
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
}`;function h(a,b,c){let d=a.createShader(b);if(!d)throw Error("Could not allocate WebGL shader.");if(a.shaderSource(d,c),a.compileShader(d),!a.getShaderParameter(d,a.COMPILE_STATUS)){let b=a.getShaderInfoLog(d);throw a.deleteShader(d),Error(b||"Shader compilation failed.")}return d}a.s(["mountNeuralCloud",0,function(a,i,j,k){let l={clickBurst:!1,alignToImage:!0,maxPoints:54e4,mobilePoints:165e3,pointSize:1.18,hoverRadius:112,scatterStrength:76,autoMotion:!0,drift:.016,gatherDuration:2.3,onError:k},m=!1,n=new AbortController,o=document.createElement("canvas");o.setAttribute("aria-hidden","true");let p="radial-gradient(circle closest-side, #000 42%, transparent 100%)";Object.assign(o.style,{position:"absolute",top:"0",left:"0",pointerEvents:"none",opacity:"0",maskImage:p,WebkitMaskImage:p});let q=o.getContext("2d"),r=new Image,s=!1,t=!1,u="",v=!1,w=0,x=0,y=0,z=!1,A=!1,B=Math.round(b(c(l.maxPoints,262144),2e3,1e6)),C=Math.round(b(c(l.mobilePoints,9e4),1e3,B)),D=c(l.mobileBreakpoint,720),E=b(c(l.maxDpr,1.75),.75,2.5),F=b(c(l.pointSize,1.13),.2,3),G=b(c(l.depth,1),0,3),H=b(c(l.drift,.015),0,.25),I=Math.max(1,c(l.hoverRadius,120)),J=Math.max(0,c(l.scatterStrength,140)),K=Math.max(0,c(l.gatherDuration,2.3)),L=b(c(l.scale,.94),.1,2),M=!1!==l.autoMotion,N=window.matchMedia("(prefers-reduced-motion: reduce)"),O={x:0,y:0,targetX:0,targetY:0,hover:0,active:0},P=0,Q=1,R=1,S=1,T=0,U=0,V=null,W=null,X=null,Y=null,Z=null,$=null,_=null,aa=null,ab=null,ac={};function ad(){w&&cancelAnimationFrame(w),w=0,y=0}function ae(a){if(!v){let b=a instanceof Error?a:Error(String(a));aq(),l.onError?.(b)}}function af(){if(v||!$)return;let b=a.getBoundingClientRect();Q=Math.max(1,b.width),R=Math.max(1,b.height),S=Math.min(window.devicePixelRatio||1,E,Q<D?1.5:E);let c=Math.max(1,Math.round(Q*S)),d=Math.max(1,Math.round(R*S));if((a.width!==c||a.height!==d)&&(a.width=c,a.height=d),$.viewport(0,0,c,d),z){let a=Q<D?C:B;a!==U&&ag(a),ai()}}function ag(a){$&&aa&&W&&(V=function(a,c,f){let g=a.naturalWidth/a.naturalHeight,h=Math.max(1,Math.min(f,Math.floor(Math.sqrt(f*g)))),i=Math.max(1,Math.floor(f/h)),j=document.createElement("canvas");j.width=h,j.height=i;let k=j.getContext("2d");k.scale(h/1536,i/1024),k.beginPath(),k.moveTo(0,580),k.lineTo(212,693),k.bezierCurveTo(304,550,352,568,480,606),k.bezierCurveTo(593,637,592,456,700,461),k.lineTo(900,443),k.lineTo(950,362),k.lineTo(679,368),k.lineTo(580,330),k.lineTo(618,289),k.lineTo(724,333),k.lineTo(797,284),k.lineTo(739,196),k.lineTo(677,0),k.lineTo(1536,0),k.lineTo(1536,535),k.lineTo(1392,518),k.lineTo(1220,507),k.bezierCurveTo(1160,552,1228,603,1295,675),k.bezierCurveTo(1343,725,1318,799,1390,867),k.lineTo(1536,953),k.lineTo(1536,1007),k.lineTo(1347,914),k.bezierCurveTo(1287,872,1278,699,1190,652),k.lineTo(1079,528),k.lineTo(958,728),k.lineTo(717,979),k.lineTo(721,829),k.lineTo(820,787),k.lineTo(653,812),k.lineTo(602,749),k.lineTo(525,734),k.bezierCurveTo(403,897,273,826,229,823),k.bezierCurveTo(139,940,72,962,0,982),k.closePath(),k.fill();let l=k.getImageData(0,0,h,i).data,m=e(a,h,i),n=c?e(c,h,i):null,o=new Float32Array(h*i*7),p=0;for(let a=0;a<i;a++)for(let c=0;c<h;c++){let e=a*h+c,f=4*e,j=m[f],k=b(Math.max((190-j)/66,(j-203)/42,(m[f+1]-j-26)/46),0,1),q=m[f+3]*l[f+3]/65025*k*k*(3-2*k);if(q<.025)continue;let r=m[f]/255,s=m[f+1]/255,t=m[f+2]/255,u=Math.max(r,s,t),v=n?n[f]/255:Math.pow(u,.7);o[p++]=((c+.5+(d(3*e+1)-.5)*.85)/h*2-1)*g,o[p++]=1-(a+.5+(d(3*e+2)-.5)*.85)/i*2,o[p++]=(v-.5)*1.2+(d(3*e+3)-.5)*.045,o[p++]=r,o[p++]=s,o[p++]=t,o[p++]=q}return{data:o.subarray(0,p),aspect:g,columns:h}}(W,X,a),U=a,T=V.data.length/7,$.bindBuffer($.ARRAY_BUFFER,aa),$.bufferData($.ARRAY_BUFFER,V.data,$.STATIC_DRAW),l.onReady?.(T))}function ah(c){if(w=0,v||!$||!_||!ab||!V||!z||!A||document.hidden)return;let d=y?Math.min((c-y)/1e3,.05):1/60;y=c;let e=N.matches;e||(x+=d);let f=1-Math.exp(-(9*d));O.x+=(O.targetX-O.x)*f,O.y+=(O.targetY-O.y)*f,O.hover+=((e?0:O.active)-O.hover)*f,P*=Math.exp(-(3.1*d));let g=e?0:x,h=Q/R,i="cover"!==l.fit,k=l.alignToImage?1:(i?Math.min(1,V.aspect/h):Math.max(1,V.aspect/h))*L,n=l.alignToImage?1:(i?Math.min(1,h/V.aspect):Math.max(1,h/V.aspect))*L,p=Q*k/V.columns;!function(b){if(!q||b||!m||(s||(s=!0,r.onload=()=>{!v&&a.parentElement&&(a.parentElement.insertBefore(o,a),t=!0,ai())},r.src="/particles/science-cns-inside.png"),!t||O.hover<.005)){o.style.opacity="0";return}let c=Math.ceil(1.88*Math.min(I,Math.max(42,.17*Q))),d=Math.ceil(c*S),e=(O.x+1)*Q/2-c/2,f=(1-O.y)*R/2-c/2;o.style.opacity=String(Math.min(1,O.hover));let g=[Math.round(e*S),Math.round(f*S),Q,R,d].join("/");u!==g&&(u=g,(o.width!==d||o.height!==d)&&(o.width=o.height=d),o.style.width=o.style.height=c+"px",o.style.transform="translate3d("+e+"px,"+f+"px,0)",q.setTransform(d/c,0,0,d/c,0,0),q.clearRect(0,0,c,c),q.drawImage(r,-e,-f,Q,R))}(e),$.clear($.COLOR_BUFFER_BIT),$.useProgram(_),$.bindVertexArray(ab);let B=(a,b)=>$.uniform1f(ac[a],b),C=(a,b,c)=>$.uniform2f(ac[a],b,c);B("uTime",g),B("uGather",e||0===K?1:Math.min(1,x/K)),B("uDepth",G),B("uDrift",e||!M?0:H),B("uHover",O.hover),B("uRadius",Math.min(I,Math.max(42,.17*Q))),B("uScatter",Math.min(J,.14*Q)),B("uBurst",e?0:P),B("uPointSize",b(p*F,.78,3.4)*S),B("uFlipY",l.flipY?-1:1),B("uFlipZ",l.flipZ?-1:1),C("uFit",k/V.aspect,n),C("uViewport",Q,R),C("uPointer",O.x,O.y),C("uAngles",0,0),$.drawArrays($.POINTS,0,T),$.bindVertexArray(null),!m&&(e||x>=K)&&(m=!0,j());let D=x<K+.15||O.hover>.005||P>.005;!e&&(M||D||O.active)?w=requestAnimationFrame(ah):y=0}function ai(){v||!z||!A||document.hidden||w||(w=requestAnimationFrame(ah))}function aj(c){let d=a.getBoundingClientRect();O.targetX=b((c.clientX-d.left)/Math.max(1,d.width)*2-1,-1,1),O.targetY=b(1-(c.clientY-d.top)/Math.max(1,d.height)*2,-1,1),!O.active&&O.hover<.03&&(O.x=O.targetX,O.y=O.targetY),O.active=1,ai()}function ak(){O.active=0,ai()}function al(a){aj(a),!1===l.clickBurst||N.matches||(P=1,ai())}function am(a){"mouse"!==a.pointerType&&ak()}function an(){document.hidden?ad():ai()}function ao(){N.matches&&(O.active=0,O.hover=0,P=0,x=K),ai()}function ap(a){a.preventDefault(),ae(Error("WebGL context lost."))}function aq(){v||(v=!0,n.abort(),r.onload=null,o.remove(),ad(),Y?.disconnect(),Z?.disconnect(),a.removeEventListener("pointermove",aj),a.removeEventListener("pointerleave",ak),a.removeEventListener("pointercancel",ak),a.removeEventListener("pointerdown",al),a.removeEventListener("pointerup",am),a.removeEventListener("webglcontextlost",ap),window.removeEventListener("resize",af),document.removeEventListener("visibilitychange",an),N.removeEventListener("change",ao),$&&(aa&&$.deleteBuffer(aa),ab&&$.deleteVertexArray(ab),_&&$.deleteProgram(_)),W=null,X=null,V=null)}try{if(!($=a.getContext("webgl2",{alpha:!0,antialias:!1,premultipliedAlpha:!0,powerPreference:"high-performance",depth:!1,stencil:!1})))throw Error("WebGL 2 is not available on this device.");let b=h($,$.VERTEX_SHADER,f),c=h($,$.FRAGMENT_SHADER,g);if(!(_=$.createProgram()))throw Error("Could not allocate WebGL program.");if($.attachShader(_,b),$.attachShader(_,c),$.linkProgram(_),$.deleteShader(b),$.deleteShader(c),!$.getProgramParameter(_,$.LINK_STATUS))throw Error($.getProgramInfoLog(_)||"Shader link failed.");for(let a of["uTime","uGather","uDepth","uDrift","uHover","uRadius","uScatter","uPointSize","uBurst","uFlipY","uFlipZ","uFit","uViewport","uPointer","uAngles"])ac[a]=$.getUniformLocation(_,a);if(aa=$.createBuffer(),ab=$.createVertexArray(),!aa||!ab)throw Error("Could not allocate point buffer.");$.bindVertexArray(ab),$.bindBuffer($.ARRAY_BUFFER,aa),$.enableVertexAttribArray(0),$.vertexAttribPointer(0,3,$.FLOAT,!1,28,0),$.enableVertexAttribArray(1),$.vertexAttribPointer(1,4,$.FLOAT,!1,28,12),$.bindVertexArray(null),$.disable($.DEPTH_TEST),$.enable($.BLEND),$.blendFuncSeparate($.SRC_ALPHA,$.ONE_MINUS_SRC_ALPHA,$.ONE,$.ONE_MINUS_SRC_ALPHA),$.clearColor(0,0,0,0),af(),(Y=new ResizeObserver(()=>{try{af()}catch(a){ae(a)}})).observe(a),(Z=new IntersectionObserver(a=>{(A=a[0]?.isIntersecting??!0)?ai():ad()})).observe(a),a.addEventListener("pointermove",aj,{passive:!0}),a.addEventListener("pointerleave",ak),a.addEventListener("pointercancel",ak),a.addEventListener("pointerdown",al,{passive:!0}),a.addEventListener("pointerup",am,{passive:!0}),a.addEventListener("webglcontextlost",ap),window.addEventListener("resize",af,{passive:!0}),document.addEventListener("visibilitychange",an),N.addEventListener("change",ao),(async()=>{try{if(i.complete||await i.decode(),!i.naturalWidth)throw Error("Neural image unavailable");if(W=i,v)return;z=!0,ag(Q<D?C:B),x=N.matches?K:0,ai()}catch(a){ae(a)}})()}catch(a){ae(a)}return{dispose:aq,replay(){v||(x=0,y=0,P=0,ai())}}}])}];

//# sourceMappingURL=src_app_science_neuralEngine_1_d-yddx9kwbv.js.map