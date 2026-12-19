/* KALIPTO dot portrait — point-cloud hero (three.js 0.170, import map).
   Implements: streamed model download with true byte progress -> surface
   sampling -> even-density voxel thinning -> hardware node -> procedural
   AR visor -> ridge/thin depth shading -> assembly ring flight -> shine
   sweep -> cursor light + head tracking -> visor glints -> dust + grain. */

import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshSurfaceSampler } from "three/addons/math/MeshSurfaceSampler.js";

// Keep the spec's hex tokens byte-exact in custom shaders.
THREE.ColorManagement.enabled = false;

// ============================================================ SWAP POINT
// Replace with your hosted KALIPTO GLB (male head-and-shoulders bust,
// untextured, CORS open). The model must face +Z with Y up; the pipeline
// normalises nothing — visor/node geometry is fitted in the model's own
// units (expects roughly x -0.75..0.74, y -0.95..0.95, z -0.42..0.42).
const MODEL_URL = "/models/kalipto-bust.glb"; // ★ swap to your GLB URL
// =======================================================================

const DOTS = 66000;
const CANDIDATES = 330000;            // 5 x dots
const VOXEL = 0.022;
const SHADE_R = 0.03;
const RING_DOTS = 96;

// visor frame + lens dot counts (fixed, per spec)
const V_TOP = 950, V_LOWER = 380, V_END = 70, V_LENS = 1500, V_ARM = 70;
const V_TOTAL = V_TOP + V_LOWER + V_END * 2 + V_LENS + V_ARM * 2; // 3110

const page = document.querySelector("main.page");
const stage = document.querySelector(".stage");
const counterEl = document.querySelector(".counter");
const labelEl = document.querySelector(".label");
const barEl = document.querySelector('[role="progressbar"]');
const ringCircles = Array.from(document.querySelectorAll(".ring circle"));

const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let destroyed = false;
let abort = new AbortController();
let rafId = 0;
let holdTimer = 0;
let renderer, scene, camera, bustMat, lightMat, dustMat, dustGeo, lightGeo, bustGeo;
let width = 1, height = 1, dpr = 1, distance = 9;
const stats = { dots: 0, node: 0, visor: V_TOTAL, bust: 0, wrap: 0, front: 0,
  progress: 0, glintMin: 0, glintMax: 0, ready: false };

// ---------------------------------------------------------------- loader
function setProgress(p) {
  stats.progress = p;
  const pct = Math.round(p * 100);
  const shown = String(Math.min(100, Math.max(0, pct))).padStart(3, "0");
  if (counterEl) counterEl.textContent = shown;
  if (barEl) barEl.setAttribute("aria-valuenow", String(pct));
  const lit = p * RING_DOTS;
  for (let i = 0; i < ringCircles.length; i++) {
    const on = i < lit;
    if (on !== (ringCircles[i].hasAttribute("data-on"))) {
      if (on) ringCircles[i].setAttribute("data-on", "");
      else ringCircles[i].removeAttribute("data-on");
    }
  }
}

function failLoad() {
  if (counterEl) counterEl.textContent = "Could not load";
  if (labelEl) labelEl.textContent = "Refresh to try again";
}

async function fetchModel() {
  const res = await fetch(MODEL_URL, { signal: abort.signal });
  if (!res.ok) throw new Error("HTTP " + res.status);
  const total = Number(res.headers.get("Content-Length")) || 0;
  if (!res.body || !res.body.getReader) {
    const buf = await res.arrayBuffer();
    setProgress(1);
    return buf;
  }
  const reader = res.body.getReader();
  const chunks = [];
  let received = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    received += value.length;
    setProgress(total > 0 ? Math.min(1, received / total)
      : Math.min(0.95, received / (1.5 * 1024 * 1024)));
  }
  setProgress(1);
  const buf = new Uint8Array(received);
  let off = 0;
  for (const c of chunks) { buf.set(c, off); off += c.length; }
  return buf.buffer;
}

function parseModel(buf) {
  return new Promise((resolve, reject) => {
    new GLTFLoader().parse(buf, "", resolve, reject);
  });
}

// ------------------------------------------------------------ dot builder
function hashGridKey(x, y, z, inv) {
  return (Math.floor(x * inv) + 1024) * 4194304 +
         (Math.floor(y * inv) + 1024) * 2048 +
         (Math.floor(z * inv) + 1024);
}

function buildDots(gltf) {
  let mesh = null;
  gltf.scene.traverse((o) => { if (!mesh && o.isMesh) mesh = o; });
  if (!mesh) throw new Error("no mesh");

  const geo = mesh.geometry.clone();
  geo.applyMatrix4(mesh.matrixWorld);
  if (!geo.attributes.normal) geo.computeVertexNormals();
  const sampler = new MeshSurfaceSampler(new THREE.Mesh(geo)).build();

  // --- candidates ------------------------------------------------------
  const cPos = new Float32Array(CANDIDATES * 3);
  const cNrm = new Float32Array(CANDIDATES * 3);
  const p = new THREE.Vector3(), n = new THREE.Vector3();
  for (let i = 0; i < CANDIDATES; i++) {
    sampler.sample(p, n);
    cPos[i * 3] = p.x; cPos[i * 3 + 1] = p.y; cPos[i * 3 + 2] = p.z;
    cNrm[i * 3] = n.x; cNrm[i * 3 + 1] = n.y; cNrm[i * 3 + 2] = n.z;
  }

  // --- hardware region (headset / cyber-node, part 2) ------------------
  const region = [];
  for (let i = 0; i < CANDIDATES; i++) {
    const x = cPos[i * 3], y = cPos[i * 3 + 1], z = cPos[i * 3 + 2];
    if (x > 0.13 && y > 0.25 &&
        (x - 0.02) * (x - 0.02) + (z + 0.06) * (z + 0.06) > 0.035) region.push(i);
  }
  const nodeCount = Math.floor(region.length * 0.6);
  const nodeIdx = region.slice(0, nodeCount);
  const bustNeeded = DOTS - V_TOTAL - nodeCount;
  if (bustNeeded <= 0) throw new Error("budget");

  // --- face height map (for the visor fit) -----------------------------
  const hmap = new Map();                       // cell -> max z
  const CELL = 0.01;
  for (let i = 0; i < CANDIDATES; i++) {
    const x = cPos[i * 3], y = cPos[i * 3 + 1], z = cPos[i * 3 + 2];
    if (cNrm[i * 3 + 2] < 0.2) continue;
    if (x < -0.32 || x > 0.32 || y < 0.2 || y > 0.45) continue;
    const k = Math.floor(x / CELL) + "," + Math.floor(y / CELL);
    const cur = hmap.get(k);
    if (cur === undefined || z > cur) hmap.set(k, z);
  }
  const frontAt = (x, y) => {
    const ix = Math.floor(x / CELL), iy = Math.floor(y / CELL);
    let best = -Infinity;
    for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
      const v = hmap.get((ix + dx) + "," + (iy + dy));
      if (v !== undefined && v > best) best = v;
    }
    return best;
  };

  // --- visor geometry (parts 3 + 4) ------------------------------------
  const W = 0.22, CLEAR = 0.028;
  const yTop = (x) => 0.378 - 0.022 * (x / W) * (x / W);
  const yBot = (x) => 0.282 + 0.032 * Math.exp(-Math.pow(x / 0.034, 2)) +
    0.026 * Math.pow(x / W, 4);
  let front = -Infinity;
  for (let x = -0.06; x <= 0.06001; x += 0.005)
    for (let y = 0.30; y <= 0.36001; y += 0.005) {
      const h = frontAt(x, y);
      if (h > front) front = h;
    }
  front += CLEAR;
  const needAt = (x) => {
    let m = -Infinity;
    const yb = yBot(x), yt = yTop(x);
    for (let s = 0; s <= 8; s++) {
      const h = frontAt(x, yb + ((yt - yb) * s) / 8);
      if (h > m) m = h;
    }
    return m;
  };
  let wrap = Infinity, wrapOk = false;
  for (let x = -W; x <= W + 1e-9; x += 0.01) {
    if (Math.abs(x) < 0.05) continue;
    const need = needAt(x);
    if (!isFinite(need)) continue;
    const v = (front - need - 0.7 * CLEAR) / (x * x);
    if (v < wrap) wrap = v;
    wrapOk = true;
  }
  if (!wrapOk || !(wrap > 0)) wrap = 2.4;
  stats.front = front; stats.wrap = wrap;
  const lensZ = (x) => front - wrap * x * x;
  const visor = [];                              // [x,y,z,part]
  const push = (x, y, z, part) => visor.push([x, y, z, part]);
  let seed = 1234567;
  const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
  const jit = (a) => (rnd() * 2 - 1) * a;
  for (let i = 0; i < V_TOP; i++) {              // top bar
    const x = -W + rnd() * (2 * W);
    push(x + jit(0.0015), yTop(x) + jit(0.002), lensZ(x) + 0.004 + jit(0.0015), 2);
  }
  for (let i = 0; i < V_LOWER; i++) {            // lower edge
    const x = -W + rnd() * (2 * W);
    push(x + jit(0.0015), yBot(x) + jit(0.002), lensZ(x) + 0.002 + jit(0.0015), 2);
  }
  for (const s of [-1, 1]) {                     // ends
    const x = s * W;
    for (let i = 0; i < V_END; i++) {
      const y = yBot(x) + rnd() * (yTop(x) - yBot(x));
      push(x + jit(0.0015), y + jit(0.0015), lensZ(x) + jit(0.0015), 2);
    }
  }
  for (let i = 0; i < V_LENS; i++) {             // lens fill
    const x = -W + rnd() * (2 * W);
    const y = yBot(x) + rnd() * (yTop(x) - yBot(x));
    push(x + jit(0.0015), y + jit(0.0015), lensZ(x) + jit(0.0015), 3);
  }
  for (const s of [-1, 1]) {                     // arms
    const xe = s * W, ze = lensZ(xe), ye = yTop(xe);
    for (let i = 0; i < V_ARM; i++) {
      const t = rnd();
      push(s * (W + 0.03 * t) + jit(0.0015),
           ye - 0.008 + jit(0.0015),
           ze - 0.15 * t + jit(0.0015), 2);
    }
  }

  // --- voxel thinning (bust, part 0) -----------------------------------
  const inRegion = new Uint8Array(CANDIDATES);
  for (const i of region) inRegion[i] = 1;
  const counts = new Map();
  const voxKey = (i) => {
    const x = cPos[i * 3], y = cPos[i * 3 + 1], z = cPos[i * 3 + 2];
    return Math.floor(x / VOXEL) + "," + Math.floor(y / VOXEL) + "," + Math.floor(z / VOXEL);
  };
  for (let i = 0; i < CANDIDATES; i++) {
    if (inRegion[i]) continue;                    // region skips the cap
    const k = voxKey(i);
    counts.set(k, (counts.get(k) || 0) + 1);
  }
  const sorted = Array.from(counts.values()).sort((a, b) => a - b);
  const target = 1.8 * bustNeeded;
  let cap = sorted[sorted.length - 1] || 1;
  {                                               // smallest cap hitting target
    let prefix = 0;
    for (let ci = 0; ci < sorted.length; ci++) {
      prefix += sorted[ci];
      const total = prefix + (sorted.length - ci - 1) * sorted[ci];
      if (total >= target) { cap = sorted[ci]; break; }
      cap = sorted[ci];
    }
  }
  const kept = new Map();
  const pool = [];
  for (let i = 0; i < CANDIDATES; i++) {
    if (inRegion[i]) { pool.push(i); continue; }  // region passes through
    const k = voxKey(i);
    const c = kept.get(k) || 0;
    if (c < cap) { kept.set(k, c + 1); pool.push(i); }
  }
  for (let i = pool.length - 1; i > 0; i--) {     // Fisher-Yates
    const j = Math.floor(Math.random() * (i + 1));
    const t = pool[i]; pool[i] = pool[j]; pool[j] = t;
  }
  const bustIdx = pool.slice(0, bustNeeded);

  // --- assemble final arrays -------------------------------------------
  const total = V_TOTAL + nodeCount + bustNeeded; // === DOTS
  const positions = new Float32Array(total * 3);
  const normals = new Float32Array(total * 3);
  const modelPos = new Float32Array(total * 3);    // model space, for shading
  const aRand = new Float32Array(total);
  const aPart = new Float32Array(total);
  let w = 0;
  const put = (mx, my, mz, nx, ny, nz, part) => {
    modelPos[w * 3] = mx; modelPos[w * 3 + 1] = my; modelPos[w * 3 + 2] = mz;
    positions[w * 3] = mx * 2.8;
    positions[w * 3 + 1] = my * 2.8 - 0.68;
    positions[w * 3 + 2] = mz * 2.8;
    normals[w * 3] = nx; normals[w * 3 + 1] = ny; normals[w * 3 + 2] = nz;
    aRand[w] = Math.random();
    aPart[w] = part;
    w++;
  };
  for (const i of nodeIdx)                        // part 2 = hardware node
    put(cPos[i * 3], cPos[i * 3 + 1], cPos[i * 3 + 2],
        cNrm[i * 3], cNrm[i * 3 + 1], cNrm[i * 3 + 2], 1);
  for (const [mx, my, mz, part] of visor) {       // parts 3/4 = visor
    const nx = 2 * wrap * mx, ny = 0, nz = 1;
    const il = 1 / Math.hypot(nx, nz);
    put(mx, my, mz, nx * il, ny, nz * il, part);
  }
  for (const i of bustIdx)                        // part 0 = bust
    put(cPos[i * 3], cPos[i * 3 + 1], cPos[i * 3 + 2],
        cNrm[i * 3], cNrm[i * 3 + 1], cNrm[i * 3 + 2], 0);
  if (w !== DOTS) throw new Error("dot count " + w);
  stats.dots = total; stats.node = nodeCount; stats.bust = bustNeeded;

  // --- glint bounds (non-bust world x) ---------------------------------
  let gmin = Infinity, gmax = -Infinity;
  for (let i = 0; i < V_TOTAL + nodeCount; i++) {
    const x = positions[i * 3];
    if (x < gmin) gmin = x;
    if (x > gmax) gmax = x;
  }
  stats.glintMin = gmin; stats.glintMax = gmax;

  // --- aShade: ridge + thin (hash grid, first half of candidates) ------
  const grid = new Map();
  const half = CANDIDATES >> 1;
  const invR = 1 / SHADE_R;
  for (let i = 0; i < half; i++) {
    const k = hashGridKey(cPos[i * 3], cPos[i * 3 + 1], cPos[i * 3 + 2], invR);
    let b = grid.get(k);
    if (!b) { b = []; grid.set(k, b); }
    b.push(i);
  }
  const rawRidge = new Float32Array(total);
  const nbrCount = new Float32Array(total);
  const R2 = SHADE_R * SHADE_R;
  for (let d = 0; d < total; d++) {
    const mx = modelPos[d * 3], my = modelPos[d * 3 + 1], mz = modelPos[d * 3 + 2];
    const nx = normals[d * 3], ny = normals[d * 3 + 1], nz = normals[d * 3 + 2];
    const cx = Math.floor(mx * invR), cy = Math.floor(my * invR), cz = Math.floor(mz * invR);
    let sx = 0, sy = 0, sz = 0, cnt = 0;
    for (let gx = -1; gx <= 1; gx++) for (let gy = -1; gy <= 1; gy++)
      for (let gz = -1; gz <= 1; gz++) {
        const b = grid.get(((cx + gx) + 1024) * 4194304 +
                           ((cy + gy) + 1024) * 2048 + ((cz + gz) + 1024));
        if (!b) continue;
        for (const i of b) {
          const dx = cPos[i * 3] - mx, dy = cPos[i * 3 + 1] - my, dz = cPos[i * 3 + 2] - mz;
          const dd = dx * dx + dy * dy + dz * dz;
          if (dd > R2 || dd < 1e-12) continue;
          sx += dx; sy += dy; sz += dz; cnt++;
        }
      }
    nbrCount[d] = cnt;
    if (cnt > 0) rawRidge[d] = -((sx / cnt) * nx + (sy / cnt) * ny + (sz / cnt) * nz) / SHADE_R;
  }
  const absR = Array.from(rawRidge, Math.abs).sort((a, b) => a - b);
  const p90 = absR.length ? (absR[Math.floor(absR.length * 0.9)] || 1e-6) : 1e-6;
  const srt = Array.from(nbrCount).sort((a, b) => a - b);
  const median = srt[Math.floor(srt.length / 2)] || 1;
  const aShade = new Float32Array(total * 2);
  for (let d = 0; d < total; d++) {
    let ridge = Math.max(-1, Math.min(1, rawRidge[d] / (p90 || 1e-6)));
    if (!isFinite(ridge)) ridge = 0;
    let thin = 1 - nbrCount[d] / (0.55 * median);
    thin = Math.max(0, Math.min(1, thin));
    aShade[d * 2] = ridge;
    aShade[d * 2 + 1] = thin;
  }

  return { positions, normals, aRand, aPart, aShade, total };
}

// ---------------------------------------------------------------- shaders
const VERT = /* glsl */ `
uniform float uTime, uAssemble, uSize, uGlint, uShine, uRingRadius;
uniform vec2 uHead;
uniform vec3 uLight, uRingCenter, uInk, uBlue, uCream;
attribute float aRand;
attribute float aPart;
attribute vec2 aShade;
varying vec3 vColor;
varying float vBright, vAlpha;

mat3 rotY(float a){ float c = cos(a), s = sin(a);
  return mat3(c, 0.0, -s, 0.0, 1.0, 0.0, s, 0.0, c); }
mat3 rotX(float a){ float c = cos(a), s = sin(a);
  return mat3(1.0, 0.0, 0.0, 0.0, c, s, 0.0, -s, c); }

void main() {
  float r2 = fract(sin(aRand * 91.7) * 43758.5453);

  // head turn + breathing
  float headW = smoothstep(-1.3, -0.6, position.y);
  mat3 rot = rotY(uHead.x * (0.25 + 0.75 * headW)) * rotX(uHead.y * headW);
  vec3 pivot = vec3(0.0, -1.0, 0.0);
  vec3 home = rot * (position - pivot) + pivot;
  vec3 n = rot * normal;
  home += n * (sin(uTime * 1.4 + aRand * 60.0) * 0.006);

  // entrance from the loader ring
  float t = clamp((uAssemble - aRand * 0.45) / 0.55, 0.0, 1.0);
  float e = t < 0.5 ? 4.0 * t * t * t
                    : 1.0 - pow(-2.0 * t + 2.0, 3.0) * 0.5;
  float ang = aRand * 6.28318530718;
  float rad = uRingRadius * (1.0 + (r2 - 0.5) * 0.06);
  vec3 start = uRingCenter + vec3(cos(ang) * rad, sin(ang) * rad, 0.0);
  vec3 arc = vec3(sin(aRand * 40.0 + uTime * 0.3),
                  cos(aRand * 31.0), 0.9 + r2 * 1.4);
  vec3 pnt = mix(start, home, e) + arc * sin(e * 3.14159265) * 0.45;

  // light terms
  vec3 toLight = uLight - pnt;
  float d = length(toLight);
  float lit = max(dot(n, toLight / max(d, 1e-4)), 0.0) / (1.0 + d * d * 0.32);
  float key = max(dot(n, normalize(vec3(-0.5, 0.6, 0.7))), 0.0);
  vec3 viewN = mat3(viewMatrix) * n;
  float facing = viewN.z;
  float rim = pow(1.0 - abs(facing), 3.0);

  float b = 0.3 + key * 0.22 + lit * 1.5 + rim * 0.14;
  b *= mix(0.55, 1.0, smoothstep(-0.3, 0.25, facing));
  float ridge = aShade.x, thin = aShade.y;
  b *= ridge > 0.0 ? (1.0 + ridge * 0.7) : (1.0 + ridge * 0.5);
  b += thin * (0.26 + key * 0.3);
  if (aPart > 1.5) b *= 0.78;            // visor frame & lens
  if (aPart > 0.5 && aPart < 1.5) b *= 0.9;   // node
  if (aPart > 2.5) b *= 0.7;             // lens further
  b *= 0.7 + r2 * 0.5;

  // glint (node + visor only) — smoothstep edges given high->low in the
  // spec are written as the mathematically identical 1 - smoothstep(lo, hi, x)
  float glint = 0.0;
  if (aPart > 0.5)
    glint = 1.0 - smoothstep(0.0, 0.09, abs(pnt.x - uGlint));
  b += glint * 1.2;

  // diagonal shine band
  float band = pnt.y - pnt.x * 0.5 - uShine;
  float shine = exp(-band * band * 4.0);
  b += shine * 1.3;

  vec3 ink = uInk;
  ink = mix(ink, uCream, shine * 0.6);
  if (aPart > 2.5) ink = mix(ink, uBlue, 0.6);
  ink = mix(ink, uBlue, glint * 0.7);

  vColor = ink;
  vBright = b;
  vAlpha = mix(0.75, 1.0, e);

  vec4 mv = viewMatrix * vec4(pnt, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = uSize * (0.45 + r2 * r2 * 1.3) * (1.0 + shine * 0.6)
    / max(-mv.z, 0.001);
}`;

const FRAG = /* glsl */ `
precision highp float;
uniform vec3 uInk, uBlue, uCream;
varying vec3 vColor;
varying float vBright, vAlpha;
void main() {
  vec2 pc = gl_PointCoord - 0.5;
  float dist = length(pc);
  if (dist > 0.5) discard;
  float alpha = exp(-16.0 * dist * dist * 4.0) * vAlpha;
  gl_FragColor = vec4(vColor * vBright, alpha);
}`;

const LIGHT_VERT = /* glsl */ `
uniform vec3 uLight;
uniform float uSizeLight, uOn;
void main() {
  vec4 mv = viewMatrix * vec4(uLight, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = uSizeLight * uOn / max(-mv.z, 0.001);
}`;

const LIGHT_FRAG = /* glsl */ `
precision highp float;
uniform float uOn;
void main() {
  vec2 pc = gl_PointCoord - 0.5;
  float dist = length(pc);
  if (dist > 0.5) discard;
  float r = 2.0 * dist;
  float core = 1.0 - smoothstep(0.08, 0.14, r);
  float glow = exp(-4.0 * r) * 0.45 + exp(-12.0 * r) * 0.7;
  gl_FragColor = vec4(vec3((core + glow) * uOn), 1.0);
}`;

const DUST_VERT = /* glsl */ `
uniform float uTime, uSizeDust, uOn;
attribute float aRand;
varying float vB;
void main() {
  float y = mod(position.y + uTime * (0.03 + aRand * 0.05) + 6.0, 12.0) - 6.0;
  float x = position.x + sin(uTime * 0.2 + aRand * 40.0) * 0.15;
  vec4 mv = viewMatrix * vec4(x, y, position.z, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = uSizeDust * (0.5 + aRand) / max(-mv.z, 0.001);
  vB = (0.1 + aRand * 0.18) * uOn;
}`;

const DUST_FRAG = /* glsl */ `
precision highp float;
uniform vec3 uInk;
varying float vB;
void main() {
  vec2 pc = gl_PointCoord - 0.5;
  float dist = length(pc);
  if (dist > 0.5) discard;
  float alpha = exp(-16.0 * dist * dist * 4.0);
  gl_FragColor = vec4(uInk * vB, alpha);
}`;

// ---------------------------------------------------------------- scene
function makeScene(dots) {
  renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: "high-performance" });
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(dpr);
  renderer.setClearColor(0x080a0b, 1);
  stage.appendChild(renderer.domElement);

  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);

  bustGeo = new THREE.BufferGeometry();
  bustGeo.setAttribute("position", new THREE.BufferAttribute(dots.positions, 3));
  bustGeo.setAttribute("normal", new THREE.BufferAttribute(dots.normals, 3));
  bustGeo.setAttribute("aRand", new THREE.BufferAttribute(dots.aRand, 1));
  bustGeo.setAttribute("aPart", new THREE.BufferAttribute(dots.aPart, 1));
  bustGeo.setAttribute("aShade", new THREE.BufferAttribute(dots.aShade, 2));
  bustMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 }, uAssemble: { value: 0 },
      uSize: { value: 26 * dpr }, uGlint: { value: -9 }, uShine: { value: 99 },
      uHead: { value: new THREE.Vector2(0, 0) },
      uLight: { value: new THREE.Vector3(-1.4, 1.2, 1.6) },
      uRingCenter: { value: new THREE.Vector3(0, -0.15, 0) },
      uRingRadius: { value: 1 },
      uInk: { value: new THREE.Color("#9bb3a8") },
      uBlue: { value: new THREE.Color("#39d0b8") },
      uCream: { value: new THREE.Color("#e4f0ec") },
    },
    vertexShader: VERT, fragmentShader: FRAG,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  });
  const bust = new THREE.Points(bustGeo, bustMat);
  bust.frustumCulled = false;
  scene.add(bust);

  lightGeo = new THREE.BufferGeometry();
  lightGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(3), 3));
  lightMat = new THREE.ShaderMaterial({
    uniforms: {
      uLight: { value: new THREE.Vector3(-1.4, 1.2, 1.6) },
      uSizeLight: { value: 240 * dpr }, uOn: { value: 0 },
    },
    vertexShader: LIGHT_VERT, fragmentShader: LIGHT_FRAG,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  });
  const light = new THREE.Points(lightGeo, lightMat);
  light.frustumCulled = false;
  scene.add(light);

  const DN = 900;
  const dpos = new Float32Array(DN * 3);
  const drnd = new Float32Array(DN);
  for (let i = 0; i < DN; i++) {
    dpos[i * 3] = -9 + Math.random() * 18;
    dpos[i * 3 + 1] = -6 + Math.random() * 12;
    dpos[i * 3 + 2] = -6 + Math.random() * 8;
    drnd[i] = Math.random();
  }
  dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute("position", new THREE.BufferAttribute(dpos, 3));
  dustGeo.setAttribute("aRand", new THREE.BufferAttribute(drnd, 1));
  dustMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 }, uSizeDust: { value: 22 * dpr }, uOn: { value: 0 },
      uInk: { value: new THREE.Color("#9bb3a8") },
    },
    vertexShader: DUST_VERT, fragmentShader: DUST_FRAG,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  });
  const dust = new THREE.Points(dustGeo, dustMat);
  dust.frustumCulled = false;
  scene.add(dust);

  resize();
}

function resize() {
  width = window.innerWidth;
  height = window.innerHeight;
  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  const tan = Math.tan((30 * Math.PI) / 180 / 2);      // tan(15deg)
  distance = Math.max(2.35 / tan, 1.7 / (tan * camera.aspect));
  camera.position.set(0, -0.15, distance);
  camera.lookAt(0, -0.15, 0);
  camera.updateProjectionMatrix();
  const pxWorld = (2 * distance * tan) / height;       // world units per CSS px
  bustMat.uniforms.uRingCenter.value.set(0, -0.15, 0);
  bustMat.uniforms.uRingRadius.value = 92 * pxWorld;
}

// ------------------------------------------------------------- timeline
const S = {
  t0: 0, phase: "loading", ready: false,
  light: new THREE.Vector3(-1.4, 1.2, 1.6),
  lightTarget: new THREE.Vector3(-1.4, 1.2, 1.6),
  head: new THREE.Vector2(0, 0),
  headTarget: new THREE.Vector2(0, 0),
  pointer: false, px: 0, py: 0, lastMove: -1e9,
  nextGlint: 4.6,
};

function ease(rate, dt) { return 1 - Math.exp(-rate * dt); }

function pointerRay() {
  const v = new THREE.Vector3(S.px, S.py, 0.5).unproject(camera);
  v.sub(camera.position).normalize();
  const tHit = (2.6 - camera.position.z) / v.z;
  S.lightTarget.copy(camera.position).addScaledVector(v, tHit);
}

function onMove(ev) {
  S.px = (ev.clientX / window.innerWidth) * 2 - 1;
  S.py = -((ev.clientY / window.innerHeight) * 2 - 1);
  S.pointer = true;
  S.lastMove = performance.now();
  pointerRay();
  S.headTarget.set(0.5 * S.px, 0.18 * S.py);
}
function onLeave() { S.pointer = false; S.lastMove = -1e9; }

let lastFrame = 0;
function frame(now) {
  if (destroyed) return;
  rafId = requestAnimationFrame(frame);
  const dt = Math.min(0.05, lastFrame ? (now - lastFrame) / 1000 : 0.016);
  lastFrame = now;

  const hold = reduced ? 0 : 0.38;
  const t = Math.max(0, (now - S.t0) / 1000 - hold);
  const assemble = reduced ? 1 : Math.min(1, t / 2.6);
  const uTime = reduced ? 0 : t;

  const bu = bustMat.uniforms;
  bu.uTime.value = uTime;
  bu.uAssemble.value = assemble;
  dustMat.uniforms.uTime.value = uTime;
  dustMat.uniforms.uOn.value = assemble;
  lightMat.uniforms.uOn.value = assemble;

  // shine sweep (t = 2.34s -> 4.54s)
  if (!reduced && t >= 2.34 && t <= 4.54) {
    const s = Math.min(1, (t - 2.34) / 2.2);
    bu.uShine.value = 2.8 - (1 - (1 - s) * (1 - s)) * 7.4;
  } else {
    bu.uShine.value = 99;
  }

  // visor/node glint: first at 4.6s, every 4.2s, over 0.9s
  if (!reduced && t >= S.nextGlint) {
    const local = t - S.nextGlint;
    if (local <= 0.9) {
      let g = local / 0.9;
      g = g * g * (3 - 2 * g);
      bu.uGlint.value = stats.glintMin + (stats.glintMax - stats.glintMin) * g;
    } else {
      bu.uGlint.value = -9;
      S.nextGlint += 4.2;
    }
  } else if (reduced) {
    bu.uGlint.value = -9;
  }

  // pointer tracking vs idle orbit
  const active = S.pointer && (performance.now() - S.lastMove < 4000);
  if (active) pointerRay();
  else S.lightTarget.set(
    1.9 * Math.sin(0.45 * t),
    0.5 + 0.8 * Math.cos(0.33 * t),
    2.6,
  );
  if (active) S.headTarget.set(0.5 * S.px, 0.18 * S.py);
  else S.headTarget.set(
    0.5 * (S.lightTarget.x / 1.9),
    0.18 * ((S.lightTarget.y - 0.5) / 0.8),
  );

  if (reduced) {
    S.light.copy(S.lightTarget);
    S.head.copy(S.headTarget);
  } else {
    const kL = ease(5, dt), kH = ease(active ? 3 : 1.5, dt);
    S.light.lerp(S.lightTarget, kL);
    S.head.lerp(S.headTarget, kH);
  }
  bu.uLight.value.copy(S.light);
  bu.uHead.value.set(S.head.x, -S.head.y);
  lightMat.uniforms.uLight.value.copy(S.light);

  // phase flip at uAssemble > 0.55 (t ~ 1.43s)
  if (!S.ready && assemble > 0.55) {
    S.ready = true;
    stats.ready = true;
    page.dataset.phase = "ready";
  }

  renderer.render(scene, camera);
}

// ---------------------------------------------------------------- boot
async function boot() {
  let dots;
  try {
    const buf = await fetchModel();
    if (destroyed) return;
    const gltf = await parseModel(buf);
    if (destroyed) return;
    dots = buildDots(gltf);
  } catch (err) {
    if (err && err.name === "AbortError") return;
    failLoad();
    return;
  }
  makeScene(dots);
  S.t0 = performance.now();
  lastFrame = 0;
  window.addEventListener("resize", resize);
  window.addEventListener("pointermove", onMove, { passive: true });
  window.addEventListener("pointerdown", onMove, { passive: true });
  document.documentElement.addEventListener("pointerleave", onLeave);
  rafId = requestAnimationFrame(frame);
}

function destroy() {
  destroyed = true;
  abort.abort();
  cancelAnimationFrame(rafId);
  clearTimeout(holdTimer);
  window.removeEventListener("resize", resize);
  window.removeEventListener("pointermove", onMove);
  window.removeEventListener("pointerdown", onMove);
  document.documentElement.removeEventListener("pointerleave", onLeave);
  try {
    bustGeo?.dispose(); lightGeo?.dispose(); dustGeo?.dispose();
    bustMat?.dispose(); lightMat?.dispose(); dustMat?.dispose();
    renderer?.dispose();
    renderer?.domElement.remove();
  } catch { /* already gone */ }
}

window.__KALIPTO_HERO__ = { stats, destroy, reduced };
void boot();
