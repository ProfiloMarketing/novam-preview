// The 3D apartment of the home page: a sectioned 80 m² model, built in code (no downloaded assets).
// It assembles on load, then the scroll pulls its layers apart and lights one system at a time.
// The text lives in the HTML (Stage.astro): this file only draws. It throws if WebGL is missing, and the poster stays.
import {
  ACESFilmicToneMapping, BoxGeometry, BufferGeometry, CanvasTexture, CurvePath, CylinderGeometry, DirectionalLight, Fog, Group,
  HemisphereLight, LineBasicMaterial, LineCurve3, LineSegments, Mesh, MeshPhysicalMaterial, MeshStandardMaterial, PCFShadowMap,
  PMREMGenerator, PerspectiveCamera, PointLight, QuadraticBezierCurve3, RepeatWrapping, SRGBColorSpace, Scene, SphereGeometry,
  TubeGeometry, Vector3, WebGLRenderer, Float32BufferAttribute,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { gsap } from 'gsap';

const BG = 0x0d0d0e;
const CUT = 1.5; // the model is cut at 1.50 m, like a floor plan
const W = 10, D = 8;
const C = { plaster: 0xe9e3d8, red: 0xe2343b, cold: 0x4fb8ff, hot: 0xff5a4a, drain: 0x8d9298, power: 0xffb43a, green: 0x3fcf8e, duct: 0xc9ced4, wood: '#b98f63', tile: '#cfcac1' };
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (t) => t * t * (3 - 2 * t);

/* ---------- textures drawn on canvas ---------- */
const canvasTex = (w, h, draw, rx = 1, ry = 1) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new CanvasTexture(c); t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(rx, ry); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t;
};
const rnd = (() => { let s = 7; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; })();
const woodTex = () => canvasTex(1024, 1024, (x, w, h) => {
  const rows = 14, rh = h / rows;
  for (let r = 0; r < rows; r++) {
    let px = -rnd() * 300;
    while (px < w) {
      const pw = 260 + rnd() * 240, l = 50 + rnd() * 13;
      x.fillStyle = `hsl(${29 + rnd() * 5} ${32 + rnd() * 8}% ${l}%)`; x.fillRect(px, r * rh, pw, rh);
      x.strokeStyle = `hsla(26 40% ${l - 14}% / .22)`; x.lineWidth = 1;
      for (let g = 0; g < 5; g++) { const y = r * rh + rnd() * rh; x.beginPath(); x.moveTo(px, y); x.bezierCurveTo(px + pw * .3, y + rnd() * 6 - 3, px + pw * .6, y + rnd() * 6 - 3, px + pw, y); x.stroke(); }
      x.fillStyle = 'rgba(40,24,12,.55)'; x.fillRect(px + pw - 1.5, r * rh, 1.5, rh); px += pw;
    }
    x.fillStyle = 'rgba(40,24,12,.5)'; x.fillRect(0, r * rh, w, 1.5);
  }
}, 1.6, 1.3);
const tileTex = () => canvasTex(512, 512, (x, w, h) => {
  x.fillStyle = '#a9a39a'; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { x.fillStyle = `hsl(36 8% ${74 + rnd() * 5}%)`; x.fillRect(i * 128 + 2, j * 128 + 2, 124, 124); }
}, 1, 1);
const screedTex = () => canvasTex(512, 512, (x, w, h) => {
  x.fillStyle = '#8f8a82'; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 9000; i++) { x.fillStyle = `rgba(${rnd() > .5 ? '255,250,240' : '30,28,25'},${rnd() * .12})`; x.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 2, 1 + rnd() * 2); }
}, 3, 2.4);
// Emissive stripe that slides along the pipes: dim base, one bright pulse.
const flowTex = () => canvasTex(256, 4, (x, w, h) => {
  const g = x.createLinearGradient(0, 0, w, 0);
  g.addColorStop(0, '#555'); g.addColorStop(.55, '#555'); g.addColorStop(.82, '#fff'); g.addColorStop(.88, '#555'); g.addColorStop(1, '#555');
  x.fillStyle = g; x.fillRect(0, 0, w, h);
});

export function createStage(canvas, { reduced = false, onReady } = {}) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.toneMapping = ACESFilmicToneMapping; renderer.toneMappingExposure = 1.08;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; renderer.shadowMap.autoUpdate = false;
  renderer.setClearColor(BG, 0);
  const scene = new Scene(); scene.fog = new Fog(BG, 26, 58);
  const pm = new PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .16;
  const camera = new PerspectiveCamera(26, 1, 1, 120);
  const root = new Group(); scene.add(root);

  /* ---------- layers ---------- */
  const layers = {};
  const layer = (name, y, exploded) => (layers[name] = { name, group: new Group(), mats: new Map(), meshes: [], y, exploded, o: 1 });
  layer('solaio', 0, -2.6); layer('idrico', .16, -1.25); layer('massetto', .16, 0); layer('pavimento', .3, 1.05); layer('elettrico', .33, 1.95);
  layer('muri', .34, 3.05); layer('infissi', .34, 3.05); layer('arredi', .35, 1.05); layer('clima', 2.35, 6.1);
  Object.values(layers).forEach((l) => { l.group.position.y = l.y; root.add(l.group); });
  const std = (l, key, p) => { const L = layers[l]; if (!L.mats.has(key)) { const m = p.transmissive ? new MeshPhysicalMaterial(strip(p)) : new MeshStandardMaterial(p); m.userData.o = m.opacity; L.mats.set(key, m); } return L.mats.get(key); };
  const strip = ({ transmissive, ...r }) => r;
  const add = (l, geo, mat, { cast = true, receive = true } = {}) => { const m = new Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = receive; m.userData.cast = cast; layers[l].group.add(m); layers[l].meshes.push(m); return m; };
  // Box given by its plan corner (x, z), size and base height.
  const box = (x, z, w, d, h, y = 0, r = 0) => { const g = r ? new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01)) : new BoxGeometry(w, h, d); g.translate(x + w / 2 - W / 2, y + h / 2, z + d / 2 - D / 2); return g; };
  const flat = (g) => (g.index ? g.toNonIndexed() : g);
  const merge = (gs) => mergeGeometries(gs.map(flat));

  /* ---------- slab + drawing on it ---------- */
  add('solaio', box(-.3, -.3, W + .6, D + .6, .26, -.13), std('solaio', 's', { color: 0x4a4845, roughness: .95 }));
  const gridPts = [];
  for (let i = -20; i <= 20; i++) { gridPts.push(i * 1.5, 0, -30, i * 1.5, 0, 30, -30, 0, i * 1.5, 30, 0, i * 1.5); }
  const gg = new BufferGeometry(); gg.setAttribute('position', new Float32BufferAttribute(gridPts, 3));
  const gridMat = new LineBasicMaterial({ color: 0xf3efe8, transparent: true, opacity: .07 });
  const grid = new LineSegments(gg, gridMat); grid.position.y = -.16; root.add(grid);

  /* ---------- walls: [axis, fixed coordinate, from, to, thickness, openings[from, to, type]] ---------- */
  const walls = [
    ['x', 0, 0, 10, .3, [[1.2, 3, 'door-win'], [6.5, 8.5, 'win']]], ['x', 8, 0, 10, .3, [[1.1, 2.8, 'win'], [4.7, 5.4, 'win'], [7.2, 8.9, 'win']]],
    ['z', 0, 0, 8, .3, [[1.4, 3, 'win']]], ['z', 10, 0, 8, .3, [[2.9, 3.85, 'entry']]],
    ['x', 4.2, 0, 10, .11, [[4.15, 5.85, 'gap']]], ['z', 3.9, 4.2, 8, .11, [[4.42, 5.24, 'door']]], ['z', 6.1, 4.2, 8, .11, [[4.42, 5.24, 'door']]],
    ['x', 5.4, 3.9, 6.1, .11, [[4.6, 5.4, 'door']]],
  ];
  const wallMeshes = [];
  const seg = (ax, c, a, b, t, h, y = 0) => (ax === 'x' ? box(a, c - t / 2, b - a, t, h, y) : box(c - t / 2, a, t, b - a, h, y));
  const plaster = std('muri', 'p', { color: C.plaster, roughness: .92 });
  const cap = std('muri', 'cap', { color: 0xc4141c, roughness: 1, emissive: 0xc4141c, emissiveIntensity: .22, envMapIntensity: 0 });
  const frame = std('infissi', 'f', { color: 0x26262a, roughness: .5, metalness: .3 });
  const glass = std('infissi', 'g', { transmissive: true, color: 0xaed4e6, roughness: .08, transparent: true, opacity: .26, depthWrite: false });
  const oak = std('infissi', 'door', { color: 0x9a7350, roughness: .6 });
  add('muri', merge([box(-.15, -.15, 10.3, .3, .21, -.21), box(-.15, 7.85, 10.3, .3, .21, -.21), box(-.15, -.15, .3, 8.3, .21, -.21), box(9.85, -.15, .3, 8.3, .21, -.21)]), plaster);
  walls.forEach(([ax, c, a, b, t, ops]) => {
    const ext = t > .2 ? t / 2 : 0; const body = [], caps = []; let cur = a - ext;
    const solid = (p, q) => { if (q - p < .01) return; body.push(seg(ax, c, p, q, t, CUT)); caps.push(seg(ax, c, p, q, t, .02, CUT)); };
    ops.forEach(([p, q, type]) => {
      solid(cur, p); cur = q;
      if (type === 'win') { body.push(seg(ax, c, p, q, t, .85)); }
      if (type === 'win' || type === 'door-win') {
        const y0 = type === 'win' ? .85 : .04, hh = CUT - y0, mid = (p + q) / 2;
        const fr = [seg(ax, c, p, p + .06, .08, hh, y0), seg(ax, c, q - .06, q, .08, hh, y0), seg(ax, c, mid - .035, mid + .035, .08, hh, y0), seg(ax, c, p, q, .08, .06, y0)];
        add('infissi', merge(fr), frame); add('infissi', seg(ax, c, p + .06, q - .06, .02, hh - .06, y0 + .06), glass, { cast: false, receive: false });
      }
      if (type === 'door' || type === 'entry') { // leaf left ajar
        const L = q - p - .04, m = add('infissi', new BoxGeometry(ax === 'x' ? L : .045, CUT - .04, ax === 'x' ? .045 : L), type === 'entry' ? std('infissi', 'entry', { color: C.red, roughness: .45 }) : oak);
        const g = new Group(); m.geometry.translate(ax === 'x' ? L / 2 : 0, (CUT - .04) / 2 + .02, ax === 'x' ? 0 : L / 2);
        g.position.set((ax === 'x' ? p + .02 : c) - W / 2, 0, (ax === 'x' ? c : p + .02) - D / 2);
        g.rotation.y = type === 'entry' ? 0 : (ax === 'x' ? -1.15 : 1.15) * (c === 6.1 ? 1 : -1); g.add(m); layers.infissi.group.add(g);
      }
    });
    solid(cur, b + ext);
    const g = new Group(); const m1 = add('muri', merge(body), plaster), m2 = add('muri', merge(caps), cap, { cast: false }); g.add(m1, m2); layers.muri.group.add(g); wallMeshes.push(g);
  });

  /* ---------- floors ---------- */
  const wood = std('pavimento', 'w', { map: woodTex(), roughness: .55 }), tile = std('pavimento', 't', { map: tileTex(), roughness: .35 });
  const uvPlan = (g, s) => { const p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / s, p.getZ(i) / s); return g; };
  add('pavimento', merge([uvPlan(box(.15, .15, 9.7, 5.25, .04), 4), uvPlan(box(.15, 5.4, 3.75, 2.45, .04), 4), uvPlan(box(6.1, 5.4, 3.75, 2.45, .04), 4)]), wood, { cast: false });
  add('pavimento', uvPlan(box(3.95, 5.45, 2.1, 2.4, .045), 2), tile, { cast: false });
  add('massetto', uvPlan(box(.15, .15, 9.7, 7.7, .1), 3), std('massetto', 'm', { map: screedTex(), roughness: 1 }), { cast: false });
  const green = std('massetto', 'g', { color: C.green, roughness: .4, emissive: C.green, emissiveIntensity: .18 });
  add('massetto', merge([box(3.95, 5.45, 2.1, 2.4, .015, .1), box(3.95, 5.45, .02, 2.4, .16, .1), box(6.03, 5.45, .02, 2.4, .16, .1), box(3.95, 7.83, 2.1, .02, .5, .1), box(3.95, 7.1, .02, .73, .5, .1), box(6.03, 7.1, .02, .73, .5, .1)]), green);
  const joint = std('massetto', 'j', { color: 0x2f2d2a, roughness: 1 });
  add('massetto', merge([box(.1, .1, 9.8, .05, .12), box(.1, 7.85, 9.8, .05, .12), box(.1, .1, .05, 7.8, .12), box(9.85, .1, .05, 7.8, .12), box(3.9, 4.18, .03, 3.7, .105), box(6.08, 4.18, .03, 3.7, .105), box(.1, 4.18, 9.8, .03, .105)]), joint, { cast: false });

  /* ---------- pipes ---------- */
  const flows = [];
  const path = (pts, r = .14) => { // pts: [x, z, y?] in plan metres; corners get a fillet
    const v = pts.map(([x, z, y = 0]) => new Vector3(x - W / 2, y, z - D / 2)); const c = new CurvePath(); let from = v[0];
    for (let i = 1; i < v.length - 1; i++) {
      const a = v[i].clone().sub(v[i - 1]), b = v[i + 1].clone().sub(v[i]); const f = Math.min(r, a.length() / 2.1, b.length() / 2.1);
      const p = v[i].clone().sub(a.setLength(f)), q = v[i].clone().add(b.setLength(f)); c.add(new LineCurve3(from, p)); c.add(new QuadraticBezierCurve3(p, v[i].clone(), q)); from = q;
    }
    c.add(new LineCurve3(from, v[v.length - 1])); return c;
  };
  const tubes = (l, key, list, radius, color, speed) => {
    const t = flowTex(); const m = std(l, key, { color, roughness: .35, metalness: .1, emissive: color, emissiveMap: t, emissiveIntensity: 1 });
    const gs = list.map((pts) => { const c = path(pts), len = c.getLength(), g = new TubeGeometry(c, Math.max(24, Math.round(len * 12)), radius, 9); const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, u.getX(i) * len / 2.6); return g; });
    add(l, merge(gs), m); flows.push([t, speed, m]); return m;
  };
  tubes('idrico', 'cold', [
    [[4.25, 6.95, .5], [4.25, 6.95, .06], [4.25, 7.45, .06], [5.75, 7.45, .06], [5.75, 7.45, .9]], [[4.4, 6.95, .5], [4.4, 6.95, .06], [5.95, 6.95, .06], [5.95, 6.1, .06], [5.95, 6.1, .35]],
    [[4.4, 6.8, .06], [4.12, 6.8, .06], [4.12, 6.2, .06], [4.12, 6.2, .75]], [[4.55, 6.95, .5], [4.55, 6.95, .06], [4.9, 6.6, .06], [4.9, 4.7, .06], [4.9, 1.0, .06], [7.35, 1.0, .06], [7.35, .3, .06], [7.35, .3, .85]],
  ], .046, C.cold, .32);
  tubes('idrico', 'hot', [
    [[9.55, .35, 1.1], [9.55, .35, .06], [9.55, 1.25, .06], [5.1, 1.25, .06], [5.1, 6.75, .06], [4.7, 6.75, .06], [4.7, 6.75, .5]], [[5.1, 6.6, .06], [5.1, 7.3, .06], [5.6, 7.3, .06], [5.6, 7.3, .9]],
    [[7.55, 1.25, .06], [7.55, .3, .06], [7.55, .3, .85]], [[5.1, 6.35, .06], [4.25, 6.35, .06], [4.25, 6.35, .75]],
  ], .046, C.hot, .4);
  tubes('idrico', 'drain', [[[5.72, 6.6, .3], [5.72, 6.6, 0], [5.4, 7.75, 0]], [[5.72, 6.0, .3], [5.72, 6.0, 0], [5.4, 6.4, 0]], [[4.5, 7.5, .02], [5.4, 7.75, 0], [5.4, 7.75, -.5]], [[7.8, .4, .6], [7.8, .4, 0], [6.2, 2.4, 0], [5.4, 4.4, 0], [5.4, 7.75, 0]]], .075, C.drain, .12);
  add('idrico', merge([box(4.12, 6.86, .62, .18, .22, .42, .03), box(9.35, .2, .42, .34, .75, .75, .05)]), std('idrico', 'box', { color: 0xf1ede5, roughness: .4 }));

  /* ---------- electrical ---------- */
  const Q = [9.72, 2.35];
  tubes('elettrico', 'el', [
    [[...Q, 1.0], [...Q, .04], [9.72, .22, .04], [6.3, .22, .04]], [[9.4, 2.35, .04], [9.4, 3.95, .04], [.28, 3.95, .04], [.28, .28, .04], [4.6, .28, .04]], [[...Q, .04], [9.4, 2.35, .04]],
    [[9.4, 3.95, .04], [9.4, 4.45, .04], [9.75, 4.45, .04], [9.75, 7.75, .04], [6.3, 7.75, .04], [6.3, 5.5, .04]], [[5.6, 3.95, .04], [5.6, 5.1, .04], [3.72, 5.1, .04], [3.72, 7.75, .04], [.28, 7.75, .04], [.28, 4.45, .04]],
    [[4.3, 5.1, .04], [4.3, 5.6, .04], [4.02, 5.6, .04], [4.02, 6.6, .04], [4.02, 6.6, 1.1]],
    ...[[8.9, .22, 1.05], [6.4, .22, 1.05], [5.2, 3.95, 1.05], [.28, 3.3, .3], [.28, .9, .3], [3.6, .28, .3], [9.75, 5.2, .55], [9.75, 7.2, .55], [6.3, 6.4, .3], [3.72, 6.3, .3], [.28, 5.3, .55], [.28, 7.3, .55], [2.2, 3.95, .3], [7.4, 3.95, .3]].map(([x, z, h]) => [[x, z, .04], [x, z, h]]),
  ], .032, C.power, .55);
  const plate = std('elettrico', 'plate', { color: 0xf7f3ea, roughness: .4, emissive: C.power, emissiveIntensity: .25 });
  add('elettrico', merge([[8.9, .22, 1.05], [6.4, .22, 1.05], [5.2, 3.95, 1.05], [.28, 3.3, .3], [.28, .9, .3], [3.6, .28, .3], [9.75, 5.2, .55], [9.75, 7.2, .55], [6.3, 6.4, .3], [3.72, 6.3, .3], [.28, 5.3, .55], [.28, 7.3, .55], [2.2, 3.95, .3], [7.4, 3.95, .3], [4.02, 6.6, 1.1]].map(([x, z, h]) => box(x - .07, z - .07, .14, .14, .12, h - .02, .02))), plate);
  add('elettrico', box(9.6, 2.0, .16, .7, .85, .55, .03), std('elettrico', 'q', { color: 0x2b2b2f, roughness: .4, emissive: C.power, emissiveIntensity: .12 }));

  /* ---------- ducted air conditioning, above the false ceiling ---------- */
  const duct = std('clima', 'd', { color: C.duct, roughness: .32, metalness: .75 }); const grille = std('clima', 'g', { color: 0x9fe0ff, roughness: .4, emissive: 0x7fd4ff, emissiveIntensity: .7 });
  add('clima', merge([box(4.25, 5.6, 1.5, 1.1, .42, -.05, .05), box(4.85, 3.4, .36, 2.3, .26, .02, .03), box(1.4, 3.35, 7.4, .32, .24, .03, .03), box(2.1, 5.0, 2.9, .28, .22, .04, .03), box(5.1, 5.0, 2.9, .28, .22, .04, .03), box(2.1, 5.0, .28, 1.2, .22, .04, .03), box(7.72, 5.0, .28, 1.2, .22, .04, .03)]), duct);
  add('clima', merge([box(1.5, 3.1, .9, .24, .05, .08), box(4.6, 3.1, .9, .24, .05, .08), box(7.8, 3.1, .9, .24, .05, .08), box(1.8, 6.2, .88, .2, .05, .08), box(7.42, 6.2, .88, .2, .05, .08)]), grille, { cast: false });
  const ceil = std('clima', 'c', { color: 0xf3efe8, transparent: true, opacity: .07, roughness: 1, depthWrite: false });
  add('clima', box(.15, .15, 9.7, 7.7, .02, -.12), ceil, { cast: false, receive: false });

  /* ---------- furniture ---------- */
  const F = (k, p) => std('arredi', k, p);
  const white = F('white', { color: 0xf2eee6, roughness: .6 }), dark = F('dark', { color: 0x2a2a2d, roughness: .5 }), oakF = F('oak', { color: 0xa98058, roughness: .55 }), cloth = F('cloth', { color: 0xc9c1b4, roughness: 1 }), redF = F('red', { color: C.red, roughness: .8 }), stone = F('stone', { color: 0xdad6ce, roughness: .25 }), rug = F('rug', { color: 0x8f877b, roughness: 1 });
  const fur = [];
  const put = (gs, m) => fur.push(add('arredi', merge(gs), m));
  put([box(1.0, 1.35, 2.9, 2.0, .02, .04)], rug);
  put([box(1.15, 2.75, 2.7, .95, .38, .08, .08), box(1.15, 3.42, 2.7, .28, .72, .08, .08), box(1.15, 2.75, .24, .95, .56, .08, .08), box(3.61, 2.75, .24, .95, .56, .08, .08)], cloth);
  put([box(1.55, 3.12, .5, .16, .42, .44, .07)], redF); put([box(2.0, 1.75, 1.15, .62, .3, .06, .05)], oakF);
  put([box(3.45, .2, 1.9, .42, .42, .14, .02)], dark); put([box(3.75, .2, 1.3, .06, .72, .72, .02)], dark);
  put([box(5.0, 1.75, .95, 1.9, .05, .74, .02), box(5.1, 1.85, .07, .07, .74, .02), box(5.78, 1.85, .07, .07, .74, .02), box(5.1, 3.48, .07, .07, .74, .02), box(5.78, 3.48, .07, .07, .74, .02)], oakF);
  put([[4.5, 1.95], [4.5, 2.95], [6.02, 1.95], [6.02, 2.95]].flatMap(([x, z]) => [box(x, z, .44, .46, .06, .43, .02), box(x < 5 ? x : x + .39, z, .05, .46, .42, .47, .02), box(x + .05, z + .05, .04, .04, .43), box(x + .35, z + .05, .04, .04, .43), box(x + .05, z + .37, .04, .04, .43), box(x + .35, z + .37, .04, .04, .43)]), dark);
  put([box(6.35, .18, 2.95, .6, .86, .04, .02)], white); put([box(6.33, .16, 2.99, .64, .04, .9, .01), box(7.0, 1.7, 1.9, .85, .05, .9, .01)], stone); put([box(7.05, 1.75, 1.8, .75, .86, .04, .02), box(9.32, .18, .5, .62, 1.42, .04, .02)], dark); put([box(7.2, .32, .55, .36, .02, .945, .01), box(8.45, .3, .56, .42, .01, .945)], dark);
  // bedrooms
  put([box(1.1, 5.75, 1.7, 2.0, .26, .1, .06), box(6.95 + .4, 5.75, 1.7, 2.0, .26, .1, .06), box(1.05, 7.68, 1.8, .1, .95, .06, .04), box(7.3, 7.68, 1.8, .1, .95, .06, .04)], cloth);
  put([box(1.14, 5.72, 1.62, 1.35, .13, .33, .06), box(7.39, 5.72, 1.62, 1.35, .13, .33, .06), box(1.2, 7.22, .7, .4, .14, .36, .06), box(2.0, 7.22, .7, .4, .14, .36, .06), box(7.45, 7.22, .7, .4, .14, .36, .06), box(8.25, 7.22, .7, .4, .14, .36, .06)], white);
  put([box(7.39, 5.72, 1.62, .5, .05, .45, .02)], redF); put([box(.6, 7.4, .42, .4, .4, .06, .02), box(2.95, 7.4, .42, .4, .4, .06, .02), box(6.8, 7.4, .42, .4, .4, .06, .02), box(9.2, 7.4, .42, .4, .4, .06, .02)], oakF);
  put([box(.2, 4.3, 2.6, .58, 1.44, .04, .02), box(6.9, 4.3, 2.3, .58, 1.44, .04, .02)], white);
  // bathroom
  put([box(4.0, 7.08, 2.0, .76, .06, .05, .02), box(5.45, 6.4, .56, .37, .3, .18, .12), box(5.45, 5.82, .56, .37, .3, .18, .12)], white); put([box(3.98, 5.75, .48, 1.15, .42, .4, .02)], oakF); put([box(3.98, 5.72, .52, 1.2, .06, .82, .02)], stone);
  const sg = std('arredi', 'sg', { transmissive: true, color: 0xbfe0ee, roughness: .05, transparent: true, opacity: .22, depthWrite: false }); add('arredi', box(4.0, 7.06, 1.25, .02, 1.4, .06), sg, { cast: false, receive: false });
  // lamps
  const bulb = F('bulb', { color: 0xffe2b0, emissive: 0xffc46b, emissiveIntensity: 2.6 }); const bulbs = [[5.47, 2.7, 1.42], [.82, 7.6, .62], [9.4, 7.6, .62], [7.95, 2.1, 1.42], [3.9, 3.3, .98]];
  add('arredi', merge(bulbs.map(([x, z, y]) => { const g = new SphereGeometry(.09, 18, 14); g.translate(x - W / 2, y, z - D / 2); return g; })), bulb, { cast: false, receive: false });
  add('arredi', merge([box(3.88, 3.28, .04, .04, .9, .06), box(3.75, 3.15, .3, .3, .03, .05, .01)]), dark);

  /* ---------- light ---------- */
  scene.add(new HemisphereLight(0xdfe6f0, 0x2b2522, .42));
  const key = new DirectionalLight(0xffeedb, 2.0); key.position.set(9, 15, -7); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -.0004; key.shadow.normalBias = .03; key.shadow.radius = 5;
  Object.assign(key.shadow.camera, { left: -9, right: 9, top: 11, bottom: -9, near: 2, far: 40 }); scene.add(key);
  const rim = new DirectionalLight(0x9fc3ff, .55); rim.position.set(-10, 7, 9); scene.add(rim);
  const lamps = [[5.4, 2.6, 1.7], [1.9, 6.6, 1.5], [8.1, 6.6, 1.5], [2.4, 2.2, 1.5]].map(([x, z, y]) => { const p = new PointLight(0xffb566, 0, 5.2, 1.7); p.position.set(x - W / 2, y + .3, z - D / 2); root.add(p); return p; });

  /* ---------- states, one per text panel ---------- */
  const all = Object.keys(layers);
  const st = (o) => ({ ex: 0, only: null, az: -.72, el: .74, d: 32, ty: .3, lamp: 1, sys: 0, sx: .23, ...o });
  const states = [
    st({}),
    st({ ex: 1, az: -.62, el: .34, d: 38, ty: 1.8, lamp: .3, sys: 1, sx: .13 }),
    st({ ex: .55, only: ['idrico'], az: -.4, el: .72, d: 25, ty: -.8, lamp: 0 }),
    st({ ex: .55, only: ['elettrico'], az: -1.0, el: .62, d: 28, ty: 1.2, lamp: 0 }),
    st({ ex: .55, only: ['massetto'], az: -.5, el: .66, d: 27, ty: .1, lamp: 0 }),
    st({ ex: .55, only: ['clima'], az: -.9, el: .46, d: 29, ty: 2.9, lamp: 0 }),
    st({ ex: 0, only: ['infissi', 'muri'], az: -.3, el: .5, d: 28, ty: .6, lamp: .35 }),
    st({ az: -.98, el: .66, d: 28, lamp: 1.2 }),
  ];
  const alpha = (s, name) => (name === 'clima' && s.only ? (s.only.includes('clima') ? 1 : 0) : !s.only && ['clima', 'elettrico', 'idrico', 'massetto'].includes(name) ? s.sys : !s.only ? 1 : s.only.includes(name) ? 1 : name === 'arredi' ? 0 : name === 'solaio' ? .6 : s.only.includes('clima') || s.only.includes('elettrico') ? (name === 'muri' ? .09 : .1) : name === 'muri' ? .05 : .08);

  const intro = { slab: reduced ? 1 : 0, wall: reduced ? 1 : 0, fur: reduced ? 1 : 0, lamp: reduced ? 1 : 0, cam: reduced ? 1 : 0, floor: reduced ? 1 : 0 };
  let target = 0, prog = 0, mx = 0, my = 0, smx = 0, smy = 0, running = false, dirty = true, w = 1, h = 1, mobile = false, raf = 0, last = 0, spin = 0, quality = 1, slowT = 0, slowN = 0;
  const setAlpha = (L, o) => {
    if (Math.abs(L.o - o) < .002) return; L.o = o; L.group.visible = o > .01; dirty = true;
    L.mats.forEach((m) => { m.opacity = m.userData.o * o; const tr = m.opacity < .995; if (tr !== m.transparent) { m.transparent = tr; m.needsUpdate = true; } m.depthWrite = o > .7 && m.userData.o > .9; });
    L.meshes.forEach((m) => { m.castShadow = m.userData.cast && o > .7; });
  };
  const apply = () => {
    const i = clamp(Math.floor(prog), 0, states.length - 2), t = smooth(clamp((prog - i - .18) / .64)), a = states[i], b = states[i + 1];
    const mix = (k) => lerp(a[k], b[k], t); const ex = mix('ex');
    all.forEach((n) => {
      const L = layers[n]; const y = lerp(L.y, L.exploded, ex); if (Math.abs(L.group.position.y - y) > .0005) { L.group.position.y = y; dirty = true; }
      let o = lerp(alpha(a, n), alpha(b, n), t); if (n === 'pavimento' || n === 'massetto' || n === 'idrico' || n === 'elettrico') o *= intro.floor; setAlpha(L, o);
    });
    layers.solaio.group.scale.set(intro.slab, 1, intro.slab); grid.position.y = layers.solaio.group.position.y - .16; gridMat.opacity = .07 * intro.slab;
    if (intro.wall < 1 || wallMeshes.done !== 1) { wallMeshes.forEach((g, k) => { g.scale.y = Math.max(.001, smooth(clamp(intro.wall * 1.7 - k * .1))); }); layers.infissi.group.scale.y = Math.max(.001, smooth(clamp(intro.wall * 2 - 1))); dirty = true; if (intro.wall === 1) wallMeshes.done = 1; }
    if (intro.fur < 1 || fur.done !== 1) { fur.forEach((m, k) => { const f = smooth(clamp(intro.fur * 2.2 - k * .055)); m.position.y = (1 - f) * 1.6; m.visible = f > .01; }); dirty = true; if (intro.fur === 1) fur.done = 1; }
    const lamp = mix('lamp') * intro.lamp; lamps.forEach((p) => { p.intensity = 17 * lamp; }); bulb.emissiveIntensity = .2 + 5 * lamp;
    // camera
    const asp = w / h, fit = mobile ? clamp(.88 / asp, 1, 2) : clamp(1.62 / asp, 1, 1.5), cam = 1 - intro.cam;
    const az = mix('az') + smx * .1 + spin + cam * .7, el = mix('el') + smy * .05 + cam * .35, d = mix('d') * fit * (1 + cam * .35), ty = mix('ty');
    camera.position.set(Math.sin(az) * Math.cos(el) * d, ty + Math.sin(el) * d, Math.cos(az) * Math.cos(el) * d); camera.lookAt(0, ty, 0); scene.fog.near = d * .92; scene.fog.far = d * 2.1;
    const sx = mobile ? 0 : mix('sx'), sy = mobile ? .215 : .015; camera.setViewOffset(w, h, -w * sx, h * sy, w, h);
  };
  const labels = []; const v = new Vector3();
  const project = () => labels.forEach(({ el, name, x, z, dy }) => {
    const L = layers[name]; v.set(x - W / 2, L.group.position.y + dy, z - D / 2).applyMatrix4(root.matrixWorld).project(camera); el.style.transform = `translate(${((v.x + 1) / 2 * w).toFixed(1)}px, ${((1 - v.y) / 2 * h).toFixed(1)}px)`;
  });
  const frameFn = (now) => {
    raf = 0; if (!running) return; const real = now - last, dt = Math.min(.05, real / 1000 || .016); last = now;
    // Slow machine: after a second under about 35 frames per second the drawing resolution steps down, twice at most.
    if (real < 400) { slowT += real; slowN++; if (slowT > 1000) { if (slowT / slowN > 28 && quality > .55) { quality -= .25; api.resize(); } slowT = slowN = 0; } }
    prog = reduced ? Math.round(target) : lerp(prog, target, 1 - Math.exp(-dt * 7)); smx = lerp(smx, mx, .05); smy = lerp(smy, my, .05);
    if (!reduced) { spin = Math.sin(now / 5200) * .07; flows.forEach(([t, s]) => { t.offset.x -= dt * s; }); }
    apply(); if (dirty) { renderer.shadowMap.needsUpdate = true; dirty = false; }
    renderer.render(scene, camera); project(); raf = requestAnimationFrame(frameFn);
  };
  const api = {
    get steps() { return states.length; },
    resize() { const r = canvas.parentElement.getBoundingClientRect(); w = Math.max(1, r.width); h = Math.max(1, r.height); mobile = w < 900; renderer.setPixelRatio(Math.min(devicePixelRatio || 1, mobile ? 1.6 : 1.8) * quality); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); dirty = true; },
    set(p) { target = p; }, jump(p) { target = prog = p; }, pointer(x, y) { mx = x; my = y; },
    label(el, name, x, z, dy = 0) { labels.push({ el, name, x, z, dy }); },
    run(on) { if (on === running) return; running = on; if (on && !raf) { last = performance.now(); raf = requestAnimationFrame(frameFn); } },
    // Drawn from zero: slab, walls, floors, furniture, then the lights go on.
    play() {
      if (reduced) return onReady?.();
      gsap.timeline({ onComplete: () => onReady?.() })
        .to(intro, { slab: 1, duration: 1.1, ease: 'expo.out' }, 0).to(intro, { cam: 1, duration: 3.6, ease: 'power3.out' }, 0)
        .to(intro, { wall: 1, duration: 1.7, ease: 'power2.inOut' }, .35).to(intro, { floor: 1, duration: .9 }, .9)
        .to(intro, { fur: 1, duration: 1.9, ease: 'power2.out' }, 1.35).to(intro, { lamp: 1, duration: .9, ease: 'power2.in' }, 2.5);
    },
    skipIntro() { Object.keys(intro).forEach((k) => { intro[k] = 1; }); },
  };
  api.resize(); renderer.compile(scene, camera); return api;
}
