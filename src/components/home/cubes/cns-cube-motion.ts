/** Stylized cerebral network and genetic helix in a rotatable SVG cube. */
export type CnsCubeOptions = {
  theme?: 'dark' | 'light';
  color?: string;
  accent?: string;
  cubeColor?: string;
  speed?: number;
  helixSpeed?: number;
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
  Object.entries(attributes).forEach(([k, v]) => out.setAttribute(k, String(v)));
  parent.appendChild(out); return out;
}
function line(a: V, b: V) { return `M${f(a.x)},${f(a.y)}L${f(b.x)},${f(b.y)}`; }
function path(points: V[]) { return points.map((v, i) => `${i ? 'L' : 'M'}${f(v.x)},${f(v.y)}`).join(' '); }
const corners: V[] = Array.from({ length: 8 }, (_, i) => ({ x: (i & 1 ? 1 : -1) * HALF, y: (i & 2 ? 1 : -1) * HALF, z: (i & 4 ? 1 : -1) * HALF }));
const edges = corners.flatMap((_, i) => [1, 2, 4].filter(bit => !(i & bit)).map(bit => [i, i | bit] as [number, number]));
const faces: { indices: number[]; normal: V }[] = [
  { indices: [0, 2, 6, 4], normal: { x: -1, y: 0, z: 0 } }, { indices: [1, 5, 7, 3], normal: { x: 1, y: 0, z: 0 } },
  { indices: [0, 4, 5, 1], normal: { x: 0, y: -1, z: 0 } }, { indices: [2, 3, 7, 6], normal: { x: 0, y: 1, z: 0 } },
  { indices: [0, 1, 3, 2], normal: { x: 0, y: 0, z: -1 } }, { indices: [4, 6, 7, 5], normal: { x: 0, y: 0, z: 1 } },
];
export function mountCnsCube(svg: SVGSVGElement, options: CnsCubeOptions = {}) {
  const { theme = 'dark', speed = 0.28, helixSpeed = 0.85, signalSpeed = 0.8, radius = 96, disturbance = 65, autoRotate = true } = options;
  const primary = options.color ?? (theme === 'dark' ? '#2cc7e7' : '#087c9e');
  const accent = options.accent ?? (theme === 'dark' ? '#b1efff' : '#32aec9');
  const cage = options.cubeColor ?? (theme === 'dark' ? '#81b5d0' : '#48788e');
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
  const root = el('g', svg, { fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'pointer-events': 'none', 'aria-hidden': 'true' });
  const rear = el('g', root, { 'data-layer': 'cube-back' });
  const planes = faces.map(() => el('path', rear, { fill: cage, stroke: 'none', opacity: 0 }));
  const hiddenEdges = edges.map(() => el('path', rear, { stroke: cage, 'stroke-width': 0.9, 'stroke-dasharray': '3 5' }));
  const middle = el('g', root, { 'data-layer': 'cns' });
  const network = el('g', middle, { 'data-layer': 'brain' });
  const signalGroup = el('g', middle, { 'data-layer': 'signals' });
  const genes = el('g', middle, { 'data-layer': 'genetics' });
  type Curve = { nodes: Node[]; at: (u: number, t: number) => V; paths: SVGPathElement[]; signal?: SVGCircleElement; phase: number; width: number; opacity: number; pieces: number };
  const curves: Curve[] = [];
  function addCurve(parent: SVGElement, at: (u: number, t: number) => V, n: number, color: string, width: number, opacity: number, pulse = false, phase = 0) {
    const pieces = Math.ceil(n / 10), count = pieces * 10;
    const curve: Curve = { nodes: Array.from({ length: count + 1 }, newNode), at, paths: Array.from({ length: pieces }, () => el('path', parent, { stroke: color })), width, opacity, pieces, phase };
    if (pulse) curve.signal = el('circle', signalGroup, { fill: accent, stroke: 'none', r: 2.8 });
    curves.push(curve); return curve;
  }
  // Two lobulated hemispheres, separated by a narrow central fissure.
  // Deliberately a schematic surface rather than an anatomical reconstruction.
  function brain(side: number, theta: number, phi: number, t: number): V {
    const a = Math.sin(theta), c = Math.cos(theta);
    const folds = 1 + 0.048 * Math.sin(theta * 15 + Math.sin(phi * 4) * 1.8) + 0.035 * Math.cos(phi * 12 - theta * 7);
    const breath = 1 + 0.012 * Math.sin(t * 1.4 + theta * 2 + side);
    return { x: side * (7 + 105 * a * Math.cos(phi) * folds * breath), y: -41 - 73 * c + 4 * a * Math.sin(phi * 3 + theta * 5), z: 102 * a * Math.sin(phi) * folds * breath + 5 * c };
  }
  for (const side of [-1, 1]) {
    // Fine surface meridians and cross contours provide depth and a readable brain outline.
    for (let j = 0; j < 10; j++) {
      const phi = -Math.PI / 2 + j * Math.PI / 9;
      addCurve(network, (u, t) => brain(side, .10 + u * (Math.PI - .20), phi + .036 * Math.sin(u * TAU * 3 + j), t), 50, primary, j === 0 || j === 9 ? 1.55 : .85, .79, j % 3 === 1, side * .19 + j * .13);
    }
    for (let j = 1; j <= 8; j++) {
      const theta = .16 + j * (Math.PI - .32) / 9;
      addCurve(network, (u, t) => brain(side, theta + .033 * Math.sin(u * TAU * 2 + j), -Math.PI / 2 + Math.PI * u, t), 40, primary, .78, .49, false);
    }
    // Meandering brighter traces suggest cortical folds and neural signal paths.
    for (let j = 0; j < 4; j++) {
      const theta = .58 + j * .57;
      addCurve(network, (u, t) => brain(side, theta + .10 * Math.sin(u * TAU * 3 + j) + .034 * Math.cos(u * TAU * 7), -1.42 + 2.84 * u, t), 60, accent, 1.5, .94, true, j * .29 + side * .13);
    }
  }
  // Schematic midline brainstem and a split into two descending neural pathways.
  for (let j = 0; j < 5; j++) {
    const phi = j * TAU / 5;
    addCurve(network, (u) => { const r = 15 * (1 - u) + 6; return { x: Math.cos(phi) * r + 3 * Math.sin(u * Math.PI), y: 23 + 55 * u, z: Math.sin(phi) * r + 7 * Math.sin(u * Math.PI) }; }, 30, primary, .95, .72, j === 2, j * .2);
  }
  for (const side of [-1, 1]) {
    addCurve(network, (u) => ({ x: side * (11 + 53 * u * u), y: 65 + 34 * u, z: 10 * Math.sin(u * Math.PI) }), 30, accent, .9, .58, true, side * .17);
  }
  const N = 100, PAIRS = 20, STEP = N / PAIRS;
  function gene(u: number, side: number, t: number): V {
    const phase = u * TAU * 2.65 + t * helixSpeed + side * Math.PI;
    return { x: (u - .5) * 188, y: 107 + 18 * Math.cos(phase) + 4 * Math.sin(u * TAU), z: 18 * Math.sin(phase) };
  }
  const geneChains = [0, 1].map(side => addCurve(genes, (u, t) => gene(u, side, t), N, side ? accent : primary, 1.8, .98));
  const rungs = Array.from({ length: PAIRS + 1 }, () => el('path', genes, { stroke: primary, 'stroke-width': .9 }));
  const geneBeads = geneChains.map((_, i) => Array.from({ length: PAIRS + 1 }, () => el('circle', genes, { fill: i ? accent : primary, stroke: 'none', r: 1.65 })));
  const front = el('g', root, { 'data-layer': 'cube-front' });
  const frontEdges = edges.map(() => el('path', front, { stroke: cage, 'stroke-width': 1.25 }));
  const vertices = corners.map(() => el('circle', front, { fill: cage, stroke: 'none', r: 2.4 }));
  const media = window.matchMedia('(prefers-reduced-motion: reduce)');
  let reduced = media.matches, visible = true, disposed = false, frame = 0, timeout = 0, last = 0, elapsed = 0;
  let yaw = 0.64, pitch = -0.39, targetYaw = yaw, targetPitch = pitch;
  let cy = Math.cos(yaw), sy = Math.sin(yaw), cx = Math.cos(pitch), sx = Math.sin(pitch);
  const FRAME_INTERVAL = 1000 / 30;
  let scrolling = false;
  let scrollTimer: number | null = null;
  let pointer: { x: number; y: number } | null = null;
  let drag: { id: number; x: number; y: number } | null = null;
  const oldCursor = svg.style.cursor;
  svg.style.cursor = 'grab';
  function rotate(v: V): V { const x = v.x * cy + v.z * sy, z = -v.x * sy + v.z * cy; return { x, y: v.y * cx - z * sx, z: v.y * sx + z * cx }; }
  function inverse(v: V): V { const y = v.y * cx + v.z * sx, z = -v.y * sx + v.z * cx; return { x: v.x * cy - z * sy, y, z: v.x * sy + z * cy }; }
  function project(v: V): V { const r = rotate(v), s = FOCAL / (FOCAL - r.z); return { x: W / 2 + r.x * s, y: H / 2 + r.y * s, z: r.z }; }
  function drawCube() {
    const projected = corners.map(project);
    const facing = faces.map(face => { const n = rotate(face.normal); const center = rotate({ x: face.normal.x * HALF, y: face.normal.y * HALF, z: face.normal.z * HALF }); return n.x * (-center.x) + n.y * (-center.y) + n.z * (FOCAL - center.z) > 0; });
    planes.forEach((plane, i) => { plane.setAttribute('d', path(faces[i].indices.map(j => projected[j])) + 'Z'); plane.setAttribute('opacity', facing[i] ? '0' : '0.025'); });
    edges.forEach(([a, b], i) => {
      const isFront = faces.some((face, j) => facing[j] && face.indices.includes(a) && face.indices.includes(b));
      const d = line(projected[a], projected[b]);
      hiddenEdges[i].setAttribute('d', d); hiddenEdges[i].setAttribute('opacity', isFront ? '0' : '0.23');
      frontEdges[i].setAttribute('d', d); frontEdges[i].setAttribute('opacity', isFront ? '0.68' : '0');
    });
    vertices.forEach((v, i) => { const p = projected[i]; v.setAttribute('cx', f(p.x)); v.setAttribute('cy', f(p.y)); v.setAttribute('opacity', f(0.25 + 0.65 * clamp((p.z + 260) / 520, 0, 1))); });
  }
  function geometry(node: Node, base: V, dt: number, phase: number) {
    const q = project(base); let target = zero();
    if (pointer && !drag && !reduced && disturbance > 0) {
      const dx = q.x - pointer.x, dy = q.y - pointer.y, dist = Math.hypot(dx, dy), k = clamp(1 - dist / Math.max(1, radius), 0, 1);
      if (k > 0) { const angle = dist > 0.01 ? Math.atan2(dy, dx) : phase; const s = disturbance * k * k * (3 - 2 * k) * (FOCAL - q.z) / FOCAL; target = inverse({ x: Math.cos(angle) * s, y: Math.sin(angle) * s, z: 5 * k * Math.sin(phase) }); }
    }
    if (reduced) { node.d = zero(); node.v = zero(); }
    else { const count = Math.max(1, Math.ceil(dt * 120)), h = dt / count; for (let i = 0; i < count; i++)for (const key of ['x', 'y', 'z'] as const) { node.v[key] += ((target[key] - node.d[key]) * 145 - node.v[key] * 19) * h; node.d[key] += node.v[key] * h; } }
    const limit = HALF - 8;
    node.screen = project({ x: clamp(base.x + node.d.x, -limit, limit), y: clamp(base.y + node.d.y, -limit, limit), z: clamp(base.z + node.d.z, -limit, limit) });
  }
  function render(dt: number) {
    cy = Math.cos(yaw); sy = Math.sin(yaw); cx = Math.cos(pitch); sx = Math.sin(pitch);
    drawCube();
    for (const curve of curves) {
      const count = curve.nodes.length - 1;
      curve.nodes.forEach((n, i) => geometry(n, curve.at(i / count, elapsed), dt, i * .21));
      curve.paths.forEach((segment, j) => {
        const pts = curve.nodes.slice(j * 10, j * 10 + 11).map(n => n.screen), d = clamp((pts[5].z + 155) / 310, 0, 1);
        segment.setAttribute('d', path(pts)); segment.setAttribute('opacity', f(curve.opacity * (.24 + .76 * d))); segment.setAttribute('stroke-width', f(curve.width * (.68 + .67 * d)));
      });
      if (curve.signal) {
        const progress = ((elapsed * signalSpeed * .32 + curve.phase) % 1 + 1) % 1, index = progress * count, i = Math.min(count - 1, Math.floor(index)), k = index - i;
        const a = curve.nodes[i].screen, b = curve.nodes[i + 1].screen, depth = clamp((a.z + 155) / 310, 0, 1);
        curve.signal.setAttribute('cx', f(a.x + (b.x - a.x) * k)); curve.signal.setAttribute('cy', f(a.y + (b.y - a.y) * k)); curve.signal.setAttribute('r', f(1.35 + depth * 1.65)); curve.signal.setAttribute('opacity', f((.25 + .75 * depth) * Math.min(1, progress * 12, (1 - progress) * 12)));
      }
    }
    for (let j = 0; j <= PAIRS; j++) {
      const a = geneChains[0].nodes[j * STEP].screen, b = geneChains[1].nodes[j * STEP].screen;
      rungs[j].setAttribute('d', line(a, b)); rungs[j].setAttribute('opacity', f(.4 + .4 * clamp((a.z + b.z + 180) / 360, 0, 1)));
      [a, b].forEach((v, i) => { const bead = geneBeads[i][j]; bead.setAttribute('cx', f(v.x)); bead.setAttribute('cy', f(v.y)); });
    }
  }
  function stop() { if (frame) cancelAnimationFrame(frame); if (timeout) window.clearTimeout(timeout); frame = 0; timeout = 0; last = 0; }
  function start() { if (!frame && !timeout && !disposed && visible && !reduced && !scrolling) { last = 0; frame = requestAnimationFrame(tick); } }
  function handleScroll() { scrolling = true; stop(); if (scrollTimer !== null) window.clearTimeout(scrollTimer); scrollTimer = window.setTimeout(() => { scrolling = false; scrollTimer = null; start(); }, 180); }
  function tick(now: number) { frame = 0; if (disposed || !visible || reduced) return; if (scrolling) return; if (last && now - last < FRAME_INTERVAL) { timeout = window.setTimeout(() => { timeout = 0; frame = requestAnimationFrame(tick); }, FRAME_INTERVAL - (now - last)); return; } const dt = last ? clamp((now - last) / 1000, 0, .035) : 1 / 60; last = now; elapsed += dt; if (autoRotate && !drag) targetYaw += dt * speed; const easing = 1 - Math.exp(-12 * dt); yaw += (targetYaw - yaw) * easing; pitch += (targetPitch - pitch) * easing; render(dt); frame = requestAnimationFrame(tick); }
  function position(e: PointerEvent) { const matrix = svg.getScreenCTM(); return matrix ? new DOMPoint(e.clientX, e.clientY).matrixTransform(matrix.inverse()) : null; }
  function move(e: PointerEvent) {
    if (drag && e.pointerId === drag.id) { const scale = svg.getBoundingClientRect().width / W; targetYaw += (e.clientX - drag.x) / Math.max(.2, scale) * .009; targetPitch = clamp(targetPitch + (e.clientY - drag.y) / Math.max(.2, scale) * .009, -1.25, 1.25); drag.x = e.clientX; drag.y = e.clientY; pointer = null; if (reduced) { yaw = targetYaw; pitch = targetPitch; render(0); } return; }
    if (e.pointerType === 'touch' || reduced || drag) return; const p = position(e); pointer = p ? { x: p.x, y: p.y } : null;
  }
  function down(e: PointerEvent) { if (e.button !== 0 || drag) return; drag = { id: e.pointerId, x: e.clientX, y: e.clientY }; pointer = null; svg.style.cursor = 'grabbing'; svg.setPointerCapture(e.pointerId); }
  function up(e: PointerEvent) { if (!drag || e.pointerId !== drag.id) return; drag = null; svg.style.cursor = 'grab'; if (svg.hasPointerCapture(e.pointerId)) svg.releasePointerCapture(e.pointerId); }
  function leave() { pointer = null; }
  function motionChange() { reduced = media.matches; pointer = null; if (reduced) { stop(); render(0); } else start(); }
  const observer = typeof IntersectionObserver !== 'undefined' ? new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) start(); else { leave(); stop(); } }) : null;
  observer?.observe(svg);
  window.addEventListener("scroll",handleScroll,{passive:true});
  svg.addEventListener('pointerdown', down); svg.addEventListener('pointermove', move); svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up); svg.addEventListener('lostpointercapture', up); svg.addEventListener('pointerleave', leave); media.addEventListener('change', motionChange);
  render(0); start();
  return () => { disposed = true; stop(); observer?.disconnect(); window.removeEventListener("scroll", handleScroll); if (scrollTimer !== null) window.clearTimeout(scrollTimer); svg.removeEventListener('pointerdown', down); svg.removeEventListener('pointermove', move); svg.removeEventListener('pointerup', up); svg.removeEventListener('pointercancel', up); svg.removeEventListener('lostpointercapture', up); svg.removeEventListener('pointerleave', leave); media.removeEventListener('change', motionChange); if (drag && svg.hasPointerCapture(drag.id)) svg.releasePointerCapture(drag.id); svg.style.cursor = oldCursor; root.remove(); };
}
