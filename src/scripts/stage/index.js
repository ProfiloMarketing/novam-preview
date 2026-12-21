// The 3D flat of the home page. It starts as a 1:50 drawing on a sheet, rises into the model, then the scroll pulls the
// layers apart and looks at one system at a time. Measures: plan.js. Text: Stage.astro (this file only draws).
// Throws if WebGL is missing, and the still image stays.
import { ACESFilmicToneMapping, DirectionalLight, Fog, Group, HemisphereLight, PCFShadowMap, PMREMGenerator, PerspectiveCamera, PointLight, Scene, Vector3, WebGLRenderer } from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { gsap } from 'gsap';
import { clamp, CX, CZ, Layers, lerp, smooth, V } from './kit.js';
import { buildArch } from './arch.js';
import { buildSystems } from './systems.js';
import { buildNode, NODE_PARTS, setNode } from './node.js';
import { createSheet, SHEET } from './sheet.js';

const HOUSE = { muri: 1, infissi: 1, pavimento: 1, angolo: 1, sanitari: 1, arredi: 1 };
// Heights of the layers when the model is open (m), real building order from the slab up.
const OPEN = { solaio: -3.4, idrico: -1.7, sottofondo: -0.1, tappeto: 0.9, massetto: 1.8, guaina: 2.7, pavimento: 3.9, angolo: 3.9, sanitari: 3.9, arredi: 3.9, muri: 6.5, infissi: 6.5, elettrico: 9.5, clima: 10.9 };
const ALL_OPEN = { ...HOUSE, solaio: 1, idrico: 1, sottofondo: 1, tappeto: 1, massetto: 1, guaina: 1, elettrico: 1, clima: 1 };
const nodes = Object.fromEntries(Object.keys(NODE_PARTS).map((k) => [`n-${k}`, 1]));
const st = (o) => ({ a: HOUSE, y: {}, az: -0.72, el: 0.74, d: 29, t: [5, 0.4, 4], lamp: 1, sx: 0.23, sy: 0.02, sheet: 0, dusk: 1, node: 0, ...o });
const STATES = [
  st({ sheet: 0.9 }),
  st({ a: ALL_OPEN, y: OPEN, az: -0.6, el: 0.27, d: 35, t: [5, 9.2, 4], lamp: 0.35, sx: 0.035 }),
  st({ a: { ...ALL_OPEN, muri: 0, infissi: 0, elettrico: 0, clima: 0 }, y: { ...OPEN, muri: 9, infissi: 9, elettrico: 12, clima: 13 }, az: -0.55, el: 0.36, d: 32, t: [5, 0.75, 4], lamp: 0.3, sx: 0.035 }),
  st({ a: { idrico: 1, solaio: 0.3, fili: 1, sanitari: 0.2 }, az: -0.5, el: 0.62, d: 16.2, t: [5.75, 0.85, 4.45], lamp: 0, sx: 0.07 }),
  st({ a: { elettrico: 1, solaio: 0.2, fili: 1, sanitari: 0.12, arredi: 0.08, zone: 1 }, az: -0.8, el: 0.58, d: 21.5, t: [5, 1, 4.1], lamp: 0, sx: 0.065 }),
  st({ a: { solaio: 1, sottofondo: 1, tappeto: 1, massetto: 1, guaina: 1, pavimento: 1 }, y: { sottofondo: 0.3, tappeto: 0.62, massetto: 0.94, guaina: 1.26, pavimento: 1.62 }, az: -0.62, el: 0.4, d: 14.5, t: [2.7, 0.62, 6.3], lamp: 0, sx: 0.07 }),
  st({ a: { clima: 1, fili: 1, sanitari: 0.12 }, az: -0.27, el: 0.5, d: 13.8, t: [5.45, 1.85, 5.6], lamp: 0, sx: 0.025 }),
  st({ a: { ...nodes, fili: 0.55, solaio: 0.12 }, az: -0.98, el: 0.2, d: 11.2, t: [2.2, 1.72, 9.15], lamp: 0, sx: 0.055, node: 1 }),
  st({ az: -0.98, el: 0.66, d: 28, lamp: 1.15, sx: 0.22, sheet: 0.5 }),
];
// Looking straight down at the drawing, before it rises.
const SHEET_VIEW = { az: 0, el: 1.5, d: 46, t: [(SHEET.x0 + SHEET.x1) / 2, 0, (SHEET.z0 + SHEET.z1) / 2], sx: 0.268 };

export function createStage(canvas, { reduced = false, onReady } = {}) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.toneMapping = ACESFilmicToneMapping; renderer.toneMappingExposure = 1.08; renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; renderer.shadowMap.autoUpdate = false; renderer.setClearColor(0x0d0d0e, 0);
  const scene = new Scene(); scene.fog = new Fog(0x0d0d0e, 26, 58);
  scene.environment = new PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.2;
  const camera = new PerspectiveCamera(26, 1, 0.5, 140), root = new Group(); scene.add(root);
  const L = new Layers(root), flows = [], sheetG = new Group(); root.add(sheetG);
  const sheet = createSheet(sheetG); const { wallMeshes, items, bulb } = buildArch(L); buildSystems(L, flows); buildNode(L);
  const names = Object.keys(L.map);

  scene.add(new HemisphereLight(0xdfe6f0, 0x2b2522, 0.46));
  const key = new DirectionalLight(0xffeedb, 2.1); key.position.set(-6, 15, 11); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02; key.shadow.radius = 4;
  Object.assign(key.shadow.camera, { left: -10, right: 10, top: 12, bottom: -10, near: 2, far: 46 }); scene.add(key);
  const rim = new DirectionalLight(0x9fc3ff, 0.7); rim.position.set(9, 8, -9); scene.add(rim);
  const lamps = [[5, 2.3, 1.7], [2.4, 6, 1.5], [7.6, 6, 1.5], [2.2, 2.2, 1.5]].map(([x, z, y]) => { const p = new PointLight(0xffb566, 0, 5.2, 1.7); p.position.copy(V(x, y + 0.3, z)); root.add(p); return p; });

  const one = reduced ? 1 : 0, intro = { draw: one, text: one, dusk: one, wall: one, fur: one, lamp: one, cam: one, floor: one };
  let target = 0, prog = 0, mx = 0, my = 0, smx = 0, smy = 0, running = false, dirty = true, w = 1, h = 1, mobile = false, raf = 0, last = 0, spin = 0, quality = 1, slowT = 0, slowN = 0, settled = false;
  const look = new Vector3(), v = new Vector3(), labels = [];

  const apply = () => {
    const i = clamp(Math.floor(prog), 0, STATES.length - 2), t = smooth(clamp((prog - i - 0.16) / 0.68)), a = STATES[i], b = STATES[i + 1], mix = (k) => lerp(a[k], b[k], t);
    names.forEach((n) => {
      const G = L.map[n], y = G.y + lerp(a.y[n] || 0, b.y[n] || 0, t); if (Math.abs(G.group.position.y - y) > 0.0004) { G.group.position.y = y; dirty = true; }
      let o = lerp(a.a[n] || 0, b.a[n] || 0, t); if (n === 'pavimento' || n === 'angolo') o *= intro.floor; if (L.alpha(n, o)) dirty = true;
    });
    setNode(L, mix('node')); if (a.node !== b.node) dirty = true;
    // the drawing: pen, lettering, then paper into dusk while the walls rise; it stays under the finished model
    sheet.set({ draw: intro.draw, text: intro.text, dusk: intro.dusk * mix('dusk'), o: mix('sheet') / 0.9 }); sheetG.position.y = -0.02 + lerp(a.y.solaio ? -5.2 : 0, b.y.solaio ? -5.2 : 0, t);
    if (!settled || intro.wall < 1 || intro.fur < 1) {
      wallMeshes.forEach((g, k) => { const s = Math.max(0.001, smooth(clamp(intro.wall * 1.7 - k * 0.09))); g.forEach((m) => { m.scale.y = s; m.visible = s > 0.004; }); }); const s = Math.max(0.001, smooth(clamp(intro.wall * 2 - 1))); L.map.infissi.group.scale.y = s;
      items.forEach((m, k) => { const f = smooth(clamp(intro.fur * 2.2 - k * 0.04)); m.position.y = (1 - f) * 1.6; m.visible = f > 0.01; }); dirty = true; settled = intro.wall === 1 && intro.fur === 1;
    }
    const lamp = mix('lamp') * intro.lamp; lamps.forEach((p) => { p.intensity = 15 * lamp; }); bulb.emissiveIntensity = 0.2 + 5 * lamp;
    const asp = w / h, fit = mobile ? clamp(0.88 / asp, 1, 2) * lerp(1, 1.12, clamp(prog - 1.4) * clamp(7.6 - prog)) : clamp(1.62 / asp, 1, 1.5), q = smooth(intro.cam), S = SHEET_VIEW, sw = smx * 0.09 + spin;
    const az = lerp(S.az, mix('az') + sw, q), el = clamp(lerp(S.el, mix('el') + smy * 0.05, q), 0.05, 1.54), d = lerp(S.d * (mobile ? 0.98 : 1), mix('d'), q) * fit;
    look.set(lerp(S.t[0], lerp(a.t[0], b.t[0], t), q) - CX, lerp(S.t[1], lerp(a.t[1], b.t[1], t), q), lerp(S.t[2], lerp(a.t[2], b.t[2], t), q) - CZ);
    camera.position.set(look.x + Math.sin(az) * Math.cos(el) * d, look.y + Math.sin(el) * d, look.z + Math.cos(az) * Math.cos(el) * d); camera.lookAt(look); scene.fog.near = d * 0.95; scene.fog.far = d * 2.2;
    const sx = mobile ? 0 : lerp(S.sx, mix('sx'), q), sys = clamp(prog - 1.4) * clamp(7.6 - prog), sy = mobile ? lerp(0.215, 0.3, sys) : mix('sy'); camera.setViewOffset(w, h, -w * sx, h * sy, w, h);
  };

  // Callouts: a dot on the real part, a thin leader, the text in a column on the right, never overlapping.
  const place = () => {
    const step = Math.round(prog), live = labels.filter((q) => q.step === step); if (mobile || !live.length) return;
    live.forEach((q) => { const G = L.map[q.layer].group; v.set(q.p[0] - CX, q.p[1] + G.position.y, q.p[2] - CZ + G.position.z).project(camera); q.ax = ((v.x + 1) / 2) * w; q.ay = ((1 - v.y) / 2) * h; });
    live.sort((a, b) => a.ay - b.ay); const top = 104, bot = h - 46; let y = top; live.forEach((q) => { q.y = Math.max(y, q.ay - q.h / 2); y = q.y + q.h + 14; });
    let over = y - 14 - bot; for (let i = live.length - 1; i >= 0 && over > 0; i--) { const lim = i === live.length - 1 ? bot - live[i].h : live[i + 1].y - 14 - live[i].h; if (live[i].y > lim) live[i].y = lim; else break; }
    const x = w - live[0].w - Math.max(56, w * 0.045);
    live.forEach((q) => { q.el.style.transform = `translate(${x.toFixed(1)}px, ${q.y.toFixed(1)}px)`; const ly = q.y + 11; q.line.setAttribute('d', `M${q.ax.toFixed(1)} ${q.ay.toFixed(1)} L${(x - 34).toFixed(1)} ${ly.toFixed(1)} H${(x - 10).toFixed(1)}`); q.dot.setAttribute('cx', q.ax.toFixed(1)); q.dot.setAttribute('cy', q.ay.toFixed(1)); });
  };

  const frame = (now) => {
    raf = 0; if (!running) return; const real = now - last, dt = Math.min(0.05, real / 1000 || 0.016); last = now;
    // Slow machine: after a second under about 35 frames per second the drawing resolution steps down, twice at most.
    if (real < 400) { slowT += real; slowN++; if (slowT > 1000) { if (slowT / slowN > 28 && quality > 0.55) { quality -= 0.25; api.resize(); } slowT = slowN = 0; } }
    prog = reduced ? Math.round(target) : lerp(prog, target, 1 - Math.exp(-dt * 7)); smx = lerp(smx, mx, 0.05); smy = lerp(smy, my, 0.05);
    if (!reduced) { spin = Math.sin(now / 5200) * 0.05; flows.forEach(([t, s]) => { t.offset.x -= dt * s; }); }
    apply(); if (dirty) { renderer.shadowMap.needsUpdate = true; dirty = false; } renderer.render(scene, camera); place(); raf = requestAnimationFrame(frame);
  };
  const api = {
    resize() { const r = canvas.parentElement.getBoundingClientRect(); w = Math.max(1, r.width); h = Math.max(1, r.height); mobile = w < 900; renderer.setPixelRatio(Math.min(devicePixelRatio || 1, mobile ? 1.6 : 1.8) * quality); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); labels.forEach((q) => { q.w = q.el.offsetWidth; q.h = q.el.offsetHeight; }); dirty = true; },
    set(p) { target = p; }, jump(p) { target = prog = p; }, pointer(x, y) { mx = x; my = y; },
    label(o) { labels.push({ ...o, w: o.el.offsetWidth, h: o.el.offsetHeight }); },
    run(on) { if (on === running) return; running = on; if (on && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); } },
    // Pen on paper, then the sheet tilts and the walls grow out of their own outlines.
    play() {
      if (reduced) return onReady?.();
      gsap.timeline({ onComplete: () => onReady?.() })
        .to(intro, { draw: 1, duration: 1.9, ease: 'power1.inOut' }, 0.1).to(intro, { text: 1, duration: 0.7 }, 0.9)
        .to(intro, { cam: 1, duration: 2.6, ease: 'power2.inOut' }, 2.2).to(intro, { dusk: 1, duration: 1.7, ease: 'power1.inOut' }, 2.7)
        .to(intro, { wall: 1, duration: 1.9, ease: 'power2.inOut' }, 2.8).to(intro, { floor: 1, duration: 0.8 }, 3.5).to(intro, { fur: 1, duration: 1.6, ease: 'power2.out' }, 3.9).to(intro, { lamp: 1, duration: 0.9, ease: 'power2.in' }, 5);
    },
    skipIntro() { Object.keys(intro).forEach((k) => { intro[k] = 1; }); }, intro,
  };
  api.resize(); renderer.compile(scene, camera); return api;
}
