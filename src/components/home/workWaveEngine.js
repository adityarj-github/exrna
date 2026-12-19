const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
const finite = (v, fallback) => typeof v === "number" && Number.isFinite(v) ? v : fallback;
const hash = (i) => { let n = Math.imul(i ^ 0x6d2b79f5, 0x45d9f3b); n = Math.imul(n ^ (n >>> 16), 0x45d9f3b); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
function loadImage(src, signal) {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = "anonymous";
        const cleanup = () => { img.onload = null; img.onerror = null; signal.removeEventListener("abort", abort); };
        const abort = () => { cleanup(); img.src = ""; reject(new DOMException("Aborted", "AbortError")); };
        if (signal.aborted) {
            abort();
            return;
        }
        signal.addEventListener("abort", abort, { once: true });
        img.onload = () => { cleanup(); resolve(img); };
        img.onerror = () => { cleanup(); reject(new Error(`Could not load ${src}. Check the URL and CORS.`)); };
        img.src = src;
    });
}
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
function sample0(img, depthMap, limit) {
    const aspect = img.naturalWidth / img.naturalHeight;
    const columns = Math.max(1, Math.min(limit, Math.floor(Math.sqrt(limit * aspect))));
    const rows = Math.max(1, Math.floor(limit / columns));
    const rgb = pixels(img, columns, rows);
    const depths = depthMap ? pixels(depthMap, columns, rows) : null;
    const data = new Float32Array(columns * rows * 7);
    let k = 0;
    for (let y = 0; y < rows; y++)
        for (let x = 0; x < columns; x++) {
            const i = y * columns + x, p = i * 4;
            // Retain purple strand pixels and let the pale blue field show through.
            const purple = rgb[p] - rgb[p + 1];
            const ink = clamp((purple - 3) / 18, 0, 1);
            const a = rgb[p + 3] / 255 * ink * ink * (3 - 2 * ink);
            if (a < 0.025)
                continue;
            const r = rgb[p] / 255, g = rgb[p + 1] / 255, b = rgb[p + 2] / 255;
            const brightness = Math.max(r, g, b);
            const d = depths ? depths[p] / 255 : Math.pow(brightness, 0.7);
            // Sub-pixel jitter removes the regular grid without losing image detail.
            data[k++] = ((x + 0.5 + (hash(i * 3 + 1) - 0.5) * 0.45) / columns * 2 - 1) * aspect;
            data[k++] = 1 - (y + 0.5 + (hash(i * 3 + 2) - 0.5) * 0.45) / rows * 2;
            data[k++] = (d - 0.5) * 1.2 + (hash(i * 3 + 3) - 0.5) * 0.045;
            data[k++] = r;
            data[k++] = g;
            data[k++] = b;
            data[k++] = a;
        }
    return { data: data.subarray(0, k), aspect, columns };
}
function sample1(img, depthMap, limit) {
    const aspect = img.naturalWidth / img.naturalHeight;
    const columns = Math.max(1, Math.min(limit, Math.floor(Math.sqrt(limit * aspect))));
    const rows = Math.max(1, Math.floor(limit / columns));
    const rgb = pixels(img, columns, rows);
    const depths = depthMap ? pixels(depthMap, columns, rows) : null;
    const data = new Float32Array(columns * rows * 7);
    let k = 0;
    for (let y = 0; y < rows; y++)
        for (let x = 0; x < columns; x++) {
            const i = y * columns + x, p = i * 4;
            // Separate the blue subject from the pale field using color contrast.
            const red = rgb[p];
            const green = rgb[p + 1];
            const ink = clamp(Math.max((green-red-29)/18,(rgb[p+2]-red-54)/28,(185-red)/60),0,1);
            const a = rgb[p + 3] / 255 * ink * ink * (3 - 2 * ink);
            if (a < 0.025)
                continue;
            const r = rgb[p] / 255, g = rgb[p + 1] / 255, b = rgb[p + 2] / 255;
            const brightness = Math.max(r, g, b);
            const d = depths ? depths[p] / 255 : Math.pow(brightness, 0.7);
            // Sub-pixel jitter removes the regular grid without losing image detail.
            data[k++] = ((x + 0.5 + (hash(i * 3 + 1) - 0.5) * 0.45) / columns * 2 - 1) * aspect;
            data[k++] = 1 - (y + 0.5 + (hash(i * 3 + 2) - 0.5) * 0.45) / rows * 2;
            data[k++] = (d - 0.5) * 1.2 + (hash(i * 3 + 3) - 0.5) * 0.045;
            data[k++] = r;
            data[k++] = g;
            data[k++] = b;
            data[k++] = a;
        }
    return { data: data.subarray(0, k), aspect, columns };
}
function sample2(img, depthMap, limit) {
    const aspect = img.naturalWidth / img.naturalHeight;
    const columns = Math.max(1, Math.min(limit, Math.floor(Math.sqrt(limit * aspect))));
    const rows = Math.max(1, Math.floor(limit / columns));
    const rgb = pixels(img, columns, rows);
    const depths = depthMap ? pixels(depthMap, columns, rows) : null;
    const data = new Float32Array(columns * rows * 7);
    let k = 0;
    for (let y = 0; y < rows; y++)
        for (let x = 0; x < columns; x++) {
            const i = y * columns + x, p = i * 4;
            // Separate the blue subject from the pale field using color contrast.
            const red = rgb[p];
            const green = rgb[p + 1];
            const ink = clamp(Math.max((green-red-29)/18,(rgb[p+2]-red-54)/28,(185-red)/60),0,1);
            const a = rgb[p + 3] / 255 * ink * ink * (3 - 2 * ink);
            if (a < 0.025)
                continue;
            const r = rgb[p] / 255, g = rgb[p + 1] / 255, b = rgb[p + 2] / 255;
            const brightness = Math.max(r, g, b);
            const d = depths ? depths[p] / 255 : Math.pow(brightness, 0.7);
            // Sub-pixel jitter removes the regular grid without losing image detail.
            data[k++] = ((x + 0.5 + (hash(i * 3 + 1) - 0.5) * 0.45) / columns * 2 - 1) * aspect;
            data[k++] = 1 - (y + 0.5 + (hash(i * 3 + 2) - 0.5) * 0.45) / rows * 2;
            data[k++] = (d - 0.5) * 1.2 + (hash(i * 3 + 3) - 0.5) * 0.045;
            data[k++] = r;
            data[k++] = g;
            data[k++] = b;
            data[k++] = a;
        }
    return { data: data.subarray(0, k), aspect, columns };
}
const scalarTypes = {};
function scalar(names, size, read, colorMax) {
    for (const name of names)
        scalarTypes[name] = { size, read, colorMax };
}
scalar(["char", "int8"], 1, (v, i) => v.getInt8(i), 127);
scalar(["uchar", "uint8"], 1, (v, i) => v.getUint8(i), 255);
scalar(["short", "int16"], 2, (v, i, e) => v.getInt16(i, e), 32767);
scalar(["ushort", "uint16"], 2, (v, i, e) => v.getUint16(i, e), 65535);
scalar(["int", "int32"], 4, (v, i, e) => v.getInt32(i, e), 2147483647);
scalar(["uint", "uint32"], 4, (v, i, e) => v.getUint32(i, e), 4294967295);
scalar(["float", "float32"], 4, (v, i, e) => v.getFloat32(i, e), 1);
scalar(["double", "float64"], 8, (v, i, e) => v.getFloat64(i, e), 1);
function readPly(buffer, limit = 262144) {
    const bytes = new Uint8Array(buffer);
    const text = new TextDecoder().decode(bytes.subarray(0, Math.min(1024 * 1024, bytes.length)));
    const end = /(?:^|\r?\n)end_header\r?\n/.exec(text);
    if (!end || !/^ply\r?\n/.test(text))
        throw new Error("Invalid PLY header.");
    const header = text.slice(0, end.index + end[0].length);
    const offset = new TextEncoder().encode(header).byteLength;
    const lines = header.split(/\r?\n/);
    let format = "", element = "", count = 0, stride = 0, prior = 0;
    const props = [];
    for (const line of lines) {
        const parts = line.trim().split(/\s+/);
        if (parts[0] === "format")
            format = parts[1];
        if (parts[0] === "element") {
            element = parts[1];
            if (element === "vertex") {
                if (prior > 0)
                    throw new Error("PLY must store vertices before other nonempty elements.");
                count = Number(parts[2]);
            }
            else if (!count)
                prior += Number(parts[2]);
        }
        if (parts[0] === "property" && element === "vertex") {
            const type = scalarTypes[parts[1]];
            if (!type)
                throw new Error(`Unsupported PLY vertex property: ${parts[1]}`);
            props.push({ name: parts[2], type, offset: stride });
            stride += type.size;
        }
    }
    if (!Number.isSafeInteger(count) || count < 1 || count > 10000000)
        throw new Error("PLY has invalid or unsupported vertex count.");
    if (!["ascii", "binary_little_endian", "binary_big_endian"].includes(format))
        throw new Error("Unsupported PLY format.");
    const index = (...names) => props.findIndex(p => names.includes(p.name));
    const xi = index("x"), yi = index("y"), zi = index("z");
    if (Math.min(xi, yi, zi) < 0)
        throw new Error("PLY requires x, y and z vertex properties.");
    const ri = index("red", "r", "diffuse_red"), gi = index("green", "g", "diffuse_green"), bi = index("blue", "b", "diffuse_blue"), ai = index("alpha", "a");
    const isAscii = format === "ascii", little = format === "binary_little_endian";
    const view = new DataView(buffer);
    if (!isAscii && offset + count * stride > buffer.byteLength)
        throw new Error("Truncated PLY vertex data.");
    const target = Math.min(count, Math.max(1, Math.floor(limit)));
    const output = new Float32Array(target * 7);
    let used = 0;
    const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
    const color = (value, j, fallback) => {
        if (j < 0 || !Number.isFinite(value))
            return fallback;
        const n = props[j].type.colorMax;
        return clamp(value / (n === 1 && value > 1 ? 255 : n), 0, 1);
    };
    const put = (read) => {
        const x = read(xi), y = read(yi), z = read(zi);
        if (![x, y, z].every(Number.isFinite))
            return;
        min[0] = Math.min(min[0], x);
        min[1] = Math.min(min[1], y);
        min[2] = Math.min(min[2], z);
        max[0] = Math.max(max[0], x);
        max[1] = Math.max(max[1], y);
        max[2] = Math.max(max[2], z);
        output[used++] = x;
        output[used++] = y;
        output[used++] = z;
        output[used++] = color(read(ri), ri, 0.16);
        output[used++] = color(read(gi), gi, 0.72);
        output[used++] = color(read(bi), bi, 1);
        output[used++] = color(read(ai), ai, 1);
    };
    if (isAscii) {
        const body = new TextDecoder().decode(bytes.subarray(offset));
        // Stream tokens rather than allocating an array for every coordinate.
        const tokens = body.matchAll(/\S+/g);
        let row = new Float64Array(props.length), sampled = 0, next = 0;
        for (let i = 0; i < count; i++) {
            const keep = i === next && sampled < target;
            for (let j = 0; j < props.length; j++) {
                const tok = tokens.next();
                if (tok.done)
                    throw new Error("Truncated ASCII PLY vertex data.");
                if (keep)
                    row[j] = Number(tok.value[0]);
            }
            if (keep) {
                put(j => j < 0 ? NaN : row[j]);
                sampled++;
                next = Math.floor(sampled * count / target);
            }
        }
    }
    else {
        for (let i = 0; i < target; i++) {
            const at = offset + Math.floor(i * count / target) * stride;
            put(j => j < 0 ? NaN : props[j].type.read(view, at + props[j].offset, little));
        }
    }
    if (!used)
        throw new Error("PLY contains no valid points.");
    const spanX = max[0] - min[0], spanY = max[1] - min[1];
    // Normalize using the same scale on all axes, retaining spatial proportions.
    const halfY = Math.max(spanY / 2, spanX / 24, 1e-6);
    const aspect = Math.max(spanX / (2 * halfY), 0.15);
    const center = min.map((v, i) => (v + max[i]) / 2);
    for (let i = 0; i < used; i += 7) {
        output[i] = (output[i] - center[0]) / halfY;
        output[i + 1] = (output[i + 1] - center[1]) / halfY;
        output[i + 2] = (output[i + 2] - center[2]) / halfY;
    }
    return { data: output.subarray(0, used), aspect, columns: Math.max(1, Math.sqrt(used / 7 * aspect)) };
}
function downsample(cloud, limit) {
    const n = cloud.data.length / 7;
    if (n <= limit)
        return cloud;
    const output = new Float32Array(limit * 7);
    for (let i = 0; i < limit; i++) {
        const j = Math.floor(i * n / limit) * 7;
        output.set(cloud.data.subarray(j, j + 7), i * 7);
    }
    return { data: output, aspect: cloud.aspect, columns: Math.max(1, Math.sqrt(limit * cloud.aspect)) };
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
  float wave = aPosition.x*6.5 + aPosition.y*2.1 - uTime*1.85;
  p.y += uDrift*(1.75*sin(wave)+.55*sin(wave*1.7+uTime*.65));
  p.x += uDrift*.57*cos(wave*.85);
  float phase=uTime*.8 + aPosition.x*2.4 + aPosition.y*1.4;
  p.x+=uDrift*(sin(phase+rnd.x*6.283)*.42+sin(phase*.54)*.8);
  p.y+=uDrift*(cos(phase*.83+rnd.y*6.283)*.42+cos(phase*.65)*.6);
  p.z+=uDrift*sin(phase+rnd.z*6.283)*.55;
  float gather=1.-pow(1.-clamp(uGather,0.,1.),3.);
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
  gl_PointSize=clamp(uPointSize*perspective*(.94+rnd.x*.12),1.,8.);
  vColor=pow(max(aColor.rgb,vec3(0.)),vec3(1.));
  vAlpha=aColor.a*(.94+.06*light)*(.28+.72*gather);
}`;
const FRAGMENT = `#version 300 es
precision mediump float;
in vec3 vColor;
in float vAlpha;
out vec4 fragColor;
void main(){
  float r=length(gl_PointCoord-.5);
  float coverage=1.-smoothstep(.37,.50,r);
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
export function mountGatherCloud(canvas, options = {}) {
    const host = canvas.parentElement.parentElement;
    const fromImage = [sample0,sample1,sample2][options.index];
    const abort = new AbortController();
    let gathered = false;
    // exRNA original card lens
    const lens = (options.index === 0 || options.index === 2)
        ? canvas.parentElement.querySelector("[data-work-lens]") : null;
    let previousLens = "";
    function updateLens() {
        const strength = gathered && !media.matches ? pointer.hover : 0;
        if (strength < .005) {
            if (previousLens) { lens.style.opacity = "0"; previousLens = ""; }
            return;
        }
        const x = Math.round((pointer.x+1)*width*.5);
        const y = Math.round((1-pointer.y)*height*.5);
        const size = Math.round(Math.min(radius,Math.max(42,width*.17))*.94);
        const alpha = strength.toFixed(3);
        const key = [x,y,size,alpha].join("/");
        if (key === previousLens) return;
        previousLens = key;
        const mask = 'radial-gradient(circle '+size+'px at '+x+'px '+y+'px, black 40%, transparent 100%)';
        lens.style.webkitMaskImage = mask;
        lens.style.maskImage = mask;
        lens.style.opacity = alpha;
    }
    let dead = false, frame = 0, elapsed = 0, last = 0, ready = false, visible = true;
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
    let cloud = null, fullCloud = null;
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
        width = Math.max(1, canvas.clientWidth || rect.width);
        height = Math.max(1, canvas.clientHeight || rect.height);
        dpr = Math.min(window.devicePixelRatio || 1, maxDpr, width < breakpoint ? 1.5 : maxDpr);
        const w = Math.max(1, Math.round(width * dpr)), h = Math.max(1, Math.round(height * dpr));
        if (canvas.width !== w || canvas.height !== h) {
            canvas.width = w;
            canvas.height = h;
        }
        gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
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
        if (fullCloud)
            cloud = downsample(fullCloud, wanted);
        else if (sourceImage)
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
        if (lens) updateLens();
        const spacing = width * fitX / cloud.columns;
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
        two("uAngles", reduced || options.alignToImage ? 0 : (auto ? Math.sin(t * .32) * .09 : 0), reduced || options.alignToImage ? 0 : (auto ? Math.sin(t * .27 + .8) * .055 : 0));
        if (!count) { report(new Error("Empty foreground")); return; }
        gl.drawArrays(gl.POINTS, 0, count);
        if (!gathered && (reduced || elapsed >= duration)) {
            gathered = true;
            options.onGathered?.();
        }
        gl.bindVertexArray(null);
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
        stop();
        ro?.disconnect();
        io?.disconnect();
        host.removeEventListener("pointermove", move);
        host.removeEventListener("pointerleave", leave);
        host.removeEventListener("pointercancel", leave);
        host.removeEventListener("pointerdown", down);
        host.removeEventListener("pointerup", up);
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
        fullCloud = null;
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
        io = new IntersectionObserver(entries => { visible = entries[entries.length-1]?.isIntersecting ?? true; if (visible)
            wake();
        else
            stop(); });
        io.observe(canvas);
        host.addEventListener("pointermove", move, { passive: true });
        host.addEventListener("pointerleave", leave);
        host.addEventListener("pointercancel", leave);
        host.addEventListener("pointerdown", down, { passive: true });
        host.addEventListener("pointerup", up, { passive: true });
        canvas.addEventListener("webglcontextlost", onLost);
        window.addEventListener("resize", resize, { passive: true });
        document.addEventListener("visibilitychange", onVisibility);
        media.addEventListener("change", onMotion);
        void (async () => {
            try {
                if (options.plySrc) {
                    const response = await fetch(options.plySrc, { signal: abort.signal });
                    if (!response.ok)
                        throw new Error(`PLY request failed: ${response.status}`);
                    fullCloud = readPly(await response.arrayBuffer(), limit);
                }
                else {
                    const src = options.src || "/particles/dna.webp";
                    const depthSrc = options.depthSrc || (src === "/particles/dna.webp" ? "/particles/dna-depth.png" : undefined);
                    sourceImage = await loadImage(src, abort.signal);
                    depthImage = depthSrc ? await loadImage(depthSrc, abort.signal) : null;
                }
                if (dead)
                    return;
                resize();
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


/* exRNA interior v1 */
