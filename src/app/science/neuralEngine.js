const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
const finite = (v, fallback) => typeof v === "number" && Number.isFinite(v) ? v : fallback;
const hash = (i) => { let n = Math.imul(i ^ 0x6d2b79f5, 0x45d9f3b); n = Math.imul(n ^ (n >>> 16), 0x45d9f3b); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
function pixels(img, w, h) {
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx)
        throw new Error("Canvas image sampling unavailable.");
    ctx.drawImage(img, 0, 0, w, h);
    return ctx.getImageData(0, 0, w, h).data;
}
function fromImage(img, depthMap, limit) {
    const aspect = img.naturalWidth / img.naturalHeight;
    const columns = Math.max(1, Math.min(limit, Math.floor(Math.sqrt(limit * aspect))));
    const rows = Math.max(1, Math.floor(limit / columns));
    // Keep the foreground helix and connected neuron in source coordinates.
    const mask = document.createElement("canvas");
    mask.width = columns;
    mask.height = rows;
    const stencil = mask.getContext("2d");
    stencil.scale(columns / 1536, rows / 1024);
    stencil.beginPath();
    stencil.moveTo(0, 580);
    stencil.lineTo(212, 693);
    stencil.bezierCurveTo(304, 550, 352, 568, 480, 606);
    stencil.bezierCurveTo(593, 637, 592, 456, 700, 461);
    stencil.lineTo(900, 443);
    stencil.lineTo(950, 362);
    stencil.lineTo(679, 368);
    stencil.lineTo(580, 330);
    stencil.lineTo(618, 289);
    stencil.lineTo(724, 333);
    stencil.lineTo(797, 284);
    stencil.lineTo(739, 196);
    stencil.lineTo(677, 0);
    stencil.lineTo(1536, 0);
    stencil.lineTo(1536, 535);
    stencil.lineTo(1392, 518);
    stencil.lineTo(1220, 507);
    stencil.bezierCurveTo(1160, 552, 1228, 603, 1295, 675);
    stencil.bezierCurveTo(1343, 725, 1318, 799, 1390, 867);
    stencil.lineTo(1536, 953);
    stencil.lineTo(1536, 1007);
    stencil.lineTo(1347, 914);
    stencil.bezierCurveTo(1287, 872, 1278, 699, 1190, 652);
    stencil.lineTo(1079, 528);
    stencil.lineTo(958, 728);
    stencil.lineTo(717, 979);
    stencil.lineTo(721, 829);
    stencil.lineTo(820, 787);
    stencil.lineTo(653, 812);
    stencil.lineTo(602, 749);
    stencil.lineTo(525, 734);
    stencil.bezierCurveTo(403, 897, 273, 826, 229, 823);
    stencil.bezierCurveTo(139, 940, 72, 962, 0, 982);
    stencil.closePath();
    stencil.fill();
    const foreground = stencil.getImageData(0, 0, columns, rows).data;
    const rgb = pixels(img, columns, rows);
    const depths = depthMap ? pixels(depthMap, columns, rows) : null;
    const data = new Float32Array(columns * rows * 7);
    let k = 0;
    for (let y = 0; y < rows; y++)
        for (let x = 0; x < columns; x++) {
            const i = y * columns + x, p = i * 4;
            // Key out the pale blue field while preserving saturated glass and white highlights.
            const red = rgb[p];
            const green = rgb[p + 1];
            const ink = clamp(Math.max((190 - red) / 66, (red - 203) / 42, (green - red - 26) / 46), 0, 1);
            const a = rgb[p + 3] * foreground[p + 3] / 65025 * ink * ink * (3 - 2 * ink);
            if (a < 0.025)
                continue;
            const r = rgb[p] / 255, g = rgb[p + 1] / 255, b = rgb[p + 2] / 255;
            const brightness = Math.max(r, g, b);
            const d = depths ? depths[p] / 255 : Math.pow(brightness, 0.7);
            // Sub-pixel jitter removes the regular grid without losing image detail.
            data[k++] = ((x + 0.5 + (hash(i * 3 + 1) - 0.5) * 0.85) / columns * 2 - 1) * aspect;
            data[k++] = 1 - (y + 0.5 + (hash(i * 3 + 2) - 0.5) * 0.85) / rows * 2;
            data[k++] = (d - 0.5) * 1.2 + (hash(i * 3 + 3) - 0.5) * 0.045;
            data[k++] = r;
            data[k++] = g;
            data[k++] = b;
            data[k++] = a;
        }
    return { data: data.subarray(0, k), aspect, columns };
}
const VERTEX = `#version 300 es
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
}`;
const FRAGMENT = `#version 300 es
precision mediump float;
in vec3 vColor;
in float vAlpha;
out vec4 fragColor;
void main(){
  float r=length(gl_PointCoord-.5);
  float coverage=1.-smoothstep(.29,.50,r);
  fragColor=vec4(vColor,vAlpha*coverage);
}`;
function shader(gl, type, source) {
    const s = gl.createShader(type);
    if (!s)
        throw new Error("Could not allocate WebGL shader.");
    gl.shaderSource(s, source);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        const msg = gl.getShaderInfoLog(s);
        gl.deleteShader(s);
        throw new Error(msg || "Shader compilation failed.");
    }
    return s;
}
export function mountNeuralCloud(canvas, image, onGather, onError) {
    const options = { clickBurst:false, alignToImage:true, maxPoints:540000,
        mobilePoints:165000, pointSize:1.18, hoverRadius:112, scatterStrength:76,
        autoMotion:true, drift:0.016, gatherDuration:2.3, onError };
    let shown = false;

    const abort = new AbortController();
    // exRNA Science interior. Share the particle pointer and its animation clock.
    const lens=document.createElement("canvas");
    lens.setAttribute("aria-hidden","true");
    const feather="radial-gradient(circle closest-side, #000 42%, transparent 100%)";
    Object.assign(lens.style,{position:"absolute",top:"0",left:"0",pointerEvents:"none",
        opacity:"0", maskImage:feather, WebkitMaskImage:feather});
    const layer=lens.getContext("2d");
    const inside=new Image();
    let requested=false, available=false, lastCrop="";
    function revealInside(reduced) {
        if(!layer || reduced || !shown){
            lens.style.opacity="0";
            return;
        }
        if(!requested){
            requested=true;
            inside.onload=()=>{
                if(dead || !canvas.parentElement)return;
                canvas.parentElement.insertBefore(lens,canvas);
                available=true;
                wake();
            };
            inside.src="/particles/science-cns-inside.png";
        }
        if(!available || pointer.hover<.005){
            lens.style.opacity="0";
            return;
        }
        const size=Math.ceil(1.88*Math.min(radius,Math.max(42,width*.17)));
        const pixels=Math.ceil(size*dpr);
        const left=(pointer.x+1)*width/2-size/2;
        const top=(1-pointer.y)*height/2-size/2;
        lens.style.opacity=String(Math.min(1,pointer.hover));
        const key=[Math.round(left*dpr),Math.round(top*dpr),width,height,pixels].join("/");
        if(lastCrop===key)return;
        lastCrop=key;
        if(lens.width!==pixels || lens.height!==pixels)lens.width=lens.height=pixels;
        lens.style.width=lens.style.height=size+"px";
        lens.style.transform="translate3d("+left+"px,"+top+"px,0)";
        layer.setTransform(pixels/size,0,0,pixels/size,0,0);
        layer.clearRect(0,0,size,size);
        layer.drawImage(inside,-left,-top,width,height);
    }

    let dead = false, frame = 0, elapsed = 0, last = 0, ready = false, visible = false;
    const limit = Math.round(clamp(finite(options.maxPoints, 262144), 2000, 1000000));
    const mobileLimit = Math.round(clamp(finite(options.mobilePoints, 90000), 1000, limit));
    const breakpoint = finite(options.mobileBreakpoint, 720);
    const maxDpr = clamp(finite(options.maxDpr, 1.75), 0.75, 2.5);
    const pointSize = clamp(finite(options.pointSize, 1.13), 0.2, 3);
    const depth = clamp(finite(options.depth, 1), 0, 3);
    const drift = clamp(finite(options.drift, 0.015), 0, 0.25);
    const radius = Math.max(1, finite(options.hoverRadius, 120));
    const scatter = Math.max(0, finite(options.scatterStrength, 140));
    const duration = Math.max(0, finite(options.gatherDuration, 2.3));
    const scale = clamp(finite(options.scale, 0.94), 0.1, 2);
    const auto = options.autoMotion !== false;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0, hover: 0, active: 0 };
    let burst = 0, width = 1, height = 1, dpr = 1, count = 0, chosenLimit = 0;
    let cloud = null;
    let sourceImage = null, depthImage = null;
    let ro = null, io = null;
    let gl = null, program = null, buffer = null, vao = null;
    const locations = {};
    function stop() { if (frame)
        cancelAnimationFrame(frame); frame = 0; last = 0; }
    function report(err) { if (!dead) {
        const error = err instanceof Error ? err : new Error(String(err));
        dispose();
        options.onError?.(error);
    } }
    function resize() {
        if (dead || !gl)
            return;
        const rect = canvas.getBoundingClientRect();
        width = Math.max(1, rect.width);
        height = Math.max(1, rect.height);
        dpr = Math.min(window.devicePixelRatio || 1, maxDpr, width < breakpoint ? 1.5 : maxDpr);
        const w = Math.max(1, Math.round(width * dpr)), h = Math.max(1, Math.round(height * dpr));
        if (canvas.width !== w || canvas.height !== h) {
            canvas.width = w;
            canvas.height = h;
        }
        gl.viewport(0, 0, w, h);
        if (ready) {
            const wanted = width < breakpoint ? mobileLimit : limit;
            if (wanted !== chosenLimit)
                rebuild(wanted);
            wake();
        }
    }
    function rebuild(wanted) {
        if (!gl || !buffer)
            return;
        if (sourceImage)
            cloud = fromImage(sourceImage, depthImage, wanted);
        else
            return;
        chosenLimit = wanted;
        count = cloud.data.length / 7;
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(gl.ARRAY_BUFFER, cloud.data, gl.STATIC_DRAW);
        options.onReady?.(count);
    }
    function draw(now) {
        frame = 0;
        if (dead || !gl || !program || !vao || !cloud || !ready || !visible || document.hidden)
            return;
        const dt = last ? Math.min((now - last) / 1000, .05) : 1 / 60;
        last = now;
        const reduced = media.matches;
        if (!reduced)
            elapsed += dt;
        const f = 1 - Math.exp(-dt * 9);
        pointer.x += (pointer.targetX - pointer.x) * f;
        pointer.y += (pointer.targetY - pointer.y) * f;
        pointer.hover += ((reduced ? 0 : pointer.active) - pointer.hover) * f;
        burst *= Math.exp(-dt * 3.1);
        const t = reduced ? 0 : elapsed;
        const vAspect = width / height;
        const contain = options.fit !== "cover";
        const fitX = options.alignToImage ? 1 : (contain ? Math.min(1, cloud.aspect / vAspect) : Math.max(1, cloud.aspect / vAspect)) * scale;
        const fitY = options.alignToImage ? 1 : (contain ? Math.min(1, vAspect / cloud.aspect) : Math.max(1, vAspect / cloud.aspect)) * scale;
        const spacing = width * fitX / cloud.columns;
        revealInside(reduced);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.useProgram(program);
        gl.bindVertexArray(vao);
        const one = (k, v) => gl.uniform1f(locations[k], v);
        const two = (k, x, y) => gl.uniform2f(locations[k], x, y);
        one("uTime", t);
        one("uGather", reduced || duration === 0 ? 1 : Math.min(1, elapsed / duration));
        one("uDepth", depth);
        one("uDrift", reduced || !auto ? 0 : drift);
        one("uHover", pointer.hover);
        one("uRadius", Math.min(radius, Math.max(42, width * .17)));
        one("uScatter", Math.min(scatter, width * .14));
        one("uBurst", reduced ? 0 : burst);
        one("uPointSize", clamp(spacing * pointSize, .78, 3.4) * dpr);
        one("uFlipY", options.flipY ? -1 : 1);
        one("uFlipZ", options.flipZ ? -1 : 1);
        two("uFit", fitX / cloud.aspect, fitY);
        two("uViewport", width, height);
        two("uPointer", pointer.x, pointer.y);
        two("uAngles", 0, 0);
        gl.drawArrays(gl.POINTS, 0, count);
        gl.bindVertexArray(null);
        if (!shown && (reduced || elapsed >= duration)) {
            shown = true;
            onGather();
        }
        const settling = elapsed < duration + .15 || pointer.hover > .005 || burst > .005;
        if (!reduced && (auto || settling || pointer.active))
            frame = requestAnimationFrame(draw);
        else
            last = 0;
    }
    function wake() { if (!dead && ready && visible && !document.hidden && !frame)
        frame = requestAnimationFrame(draw); }
    function move(e) {
        const r = canvas.getBoundingClientRect();
        pointer.targetX = clamp((e.clientX - r.left) / Math.max(1, r.width) * 2 - 1, -1, 1);
        pointer.targetY = clamp(1 - (e.clientY - r.top) / Math.max(1, r.height) * 2, -1, 1);
        if (!pointer.active && pointer.hover < .03) {
            pointer.x = pointer.targetX;
            pointer.y = pointer.targetY;
        }
        pointer.active = 1;
        wake();
    }
    function leave() { pointer.active = 0; wake(); }
    function down(e) { move(e); if (options.clickBurst !== false && !media.matches) {
        burst = 1;
        wake();
    } }
    function up(e) { if (e.pointerType !== "mouse")
        leave(); }
    function onVisibility() { if (document.hidden)
        stop();
    else
        wake(); }
    function onMotion() { if (media.matches) {
        pointer.active = 0;
        pointer.hover = 0;
        burst = 0;
        elapsed = duration;
    } wake(); }
    function onLost(e) { e.preventDefault(); report(new Error("WebGL context lost.")); }
    function dispose() {
        if (dead)
            return;
        dead = true;
        abort.abort();
        inside.onload=null; lens.remove();
        stop();
        ro?.disconnect();
        io?.disconnect();
        canvas.removeEventListener("pointermove", move);
        canvas.removeEventListener("pointerleave", leave);
        canvas.removeEventListener("pointercancel", leave);
        canvas.removeEventListener("pointerdown", down);
        canvas.removeEventListener("pointerup", up);
        canvas.removeEventListener("webglcontextlost", onLost);
        window.removeEventListener("resize", resize);
        document.removeEventListener("visibilitychange", onVisibility);
        media.removeEventListener("change", onMotion);
        if (gl) {
            if (buffer)
                gl.deleteBuffer(buffer);
            if (vao)
                gl.deleteVertexArray(vao);
            if (program)
                gl.deleteProgram(program);
        }
        sourceImage = null;
        depthImage = null;

        cloud = null;
    }
    const controller = { dispose, replay() { if (dead)
            return; elapsed = 0; last = 0; burst = 0; wake(); } };
    try {
        gl = canvas.getContext("webgl2", { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: "high-performance", depth: false, stencil: false });
        if (!gl)
            throw new Error("WebGL 2 is not available on this device.");
        const vs = shader(gl, gl.VERTEX_SHADER, VERTEX), fs = shader(gl, gl.FRAGMENT_SHADER, FRAGMENT);
        program = gl.createProgram();
        if (!program)
            throw new Error("Could not allocate WebGL program.");
        gl.attachShader(program, vs);
        gl.attachShader(program, fs);
        gl.linkProgram(program);
        gl.deleteShader(vs);
        gl.deleteShader(fs);
        if (!gl.getProgramParameter(program, gl.LINK_STATUS))
            throw new Error(gl.getProgramInfoLog(program) || "Shader link failed.");
        for (const name of ["uTime", "uGather", "uDepth", "uDrift", "uHover", "uRadius", "uScatter", "uPointSize", "uBurst", "uFlipY", "uFlipZ", "uFit", "uViewport", "uPointer", "uAngles"])
            locations[name] = gl.getUniformLocation(program, name);
        buffer = gl.createBuffer();
        vao = gl.createVertexArray();
        if (!buffer || !vao)
            throw new Error("Could not allocate point buffer.");
        gl.bindVertexArray(vao);
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.enableVertexAttribArray(0);
        gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 28, 0);
        gl.enableVertexAttribArray(1);
        gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 28, 12);
        gl.bindVertexArray(null);
        gl.disable(gl.DEPTH_TEST);
        gl.enable(gl.BLEND);
        gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        gl.clearColor(0, 0, 0, 0);
        resize();
        ro = new ResizeObserver(() => { try {
            resize();
        }
        catch (e) {
            report(e);
        } });
        ro.observe(canvas);
        io = new IntersectionObserver(entries => { visible = entries[0]?.isIntersecting ?? true; if (visible)
            wake();
        else
            stop(); });
        io.observe(canvas);
        canvas.addEventListener("pointermove", move, { passive: true });
        canvas.addEventListener("pointerleave", leave);
        canvas.addEventListener("pointercancel", leave);
        canvas.addEventListener("pointerdown", down, { passive: true });
        canvas.addEventListener("pointerup", up, { passive: true });
        canvas.addEventListener("webglcontextlost", onLost);
        window.addEventListener("resize", resize, { passive: true });
        document.addEventListener("visibilitychange", onVisibility);
        media.addEventListener("change", onMotion);
        void (async () => {
            try {
                if (!image.complete) await image.decode();
                if (!image.naturalWidth) throw new Error("Neural image unavailable");
                sourceImage = image;
                if (dead)
                    return;
                ready = true;
                rebuild(width < breakpoint ? mobileLimit : limit);
                elapsed = media.matches ? duration : 0;
                wake();
            }
            catch (e) {
                report(e);
            }
        })();
    }
    catch (e) {
        report(e);
    }
    return controller;
}
