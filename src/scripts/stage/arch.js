// Structure, floor build-up, walls, windows and furniture of the model flat. y = 0 is the top of the bare slab.
import { MeshPhysicalMaterial, SphereGeometry } from 'three';
import { box, canvasTex, CX, CZ, edges, merge, rnd, uvPlan } from './kit.js';
import { COUNTER, FF, FLOOR, H, KSTACK, OUT, ROOMS, SHAFT, SHOWER, SLIDE, WALLS } from './plan.js';

const RED = 0xe2343b, PLASTER = 0xe9e3d8;
const wood = () => canvasTex(1024, 1024, (x, w, h) => {
  const rows = 14, rh = h / rows;
  for (let r = 0; r < rows; r++) {
    let px = -rnd() * 300;
    while (px < w) {
      const pw = 260 + rnd() * 240, l = 50 + rnd() * 13; x.fillStyle = `hsl(${29 + rnd() * 5} ${32 + rnd() * 8}% ${l}%)`; x.fillRect(px, r * rh, pw, rh); x.strokeStyle = `hsla(26 40% ${l - 14}% / .22)`;
      for (let g = 0; g < 5; g++) { const y = r * rh + rnd() * rh; x.beginPath(); x.moveTo(px, y); x.bezierCurveTo(px + pw * 0.3, y + rnd() * 6 - 3, px + pw * 0.6, y + rnd() * 6 - 3, px + pw, y); x.stroke(); }
      x.fillStyle = 'rgba(40,24,12,.55)'; x.fillRect(px + pw - 1.5, r * rh, 1.5, rh); px += pw;
    }
    x.fillStyle = 'rgba(40,24,12,.5)'; x.fillRect(0, r * rh, w, 1.5);
  }
}, 1.6, 1.3);
const grain = (base, n, dark, size) => canvasTex(512, 512, (x, w, h) => { x.fillStyle = base; x.fillRect(0, 0, w, h); for (let i = 0; i < n; i++) { x.fillStyle = `rgba(${rnd() > 0.5 ? '255,250,240' : dark},${rnd() * 0.2})`; const s = 1 + rnd() * size; x.beginPath(); x.arc(rnd() * w, rnd() * h, s, 0, 7); x.fill(); } }, 3, 3);
const tiles = () => canvasTex(512, 512, (x, w, h) => { x.fillStyle = '#a9a39a'; x.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { x.fillStyle = `hsl(36 8% ${74 + rnd() * 5}%)`; x.fillRect(i * 128 + 2, j * 128 + 2, 124, 124); } });

// 45 degree section hatch on the cut faces, in world space.
const hatched = (m) => {
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWp = (modelMatrix * vec4(position, 1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;').replace('#include <color_fragment>', '#include <color_fragment>\nfloat hh = abs(fract((vWp.x + vWp.z) * 9.) - .5); diffuseColor.rgb *= mix(.42, 1., smoothstep(.1, .2, hh));');
  }; return m;
};

// Floor layers are cut back in the south-west corner, each one more than the layer it rests on: the build-up reads like a
// trial pit. The wood that closes the corner is its own layer (angolo), shown when the floor is finished.
const CORNER = { slab: 0.75, light: 1.25, mat: 1.7, screed: 2.25, finish: 2.8 };
const cutSlab = (k, h, y, inset = 0.3) => { // rectangle minus the corner square of side k (inner face of the walls)
  const x0 = inset, x1 = OUT.w - inset, z0 = inset, z1 = OUT.d - inset, cx = x0 + k, cz = z1 - k; return [box(x0, z0, x1 - x0, cz - z0, h, y), box(cx, cz, x1 - cx, z1 - cz, h, y)];
};

export function buildArch(L) {
  const { mat, add } = { mat: L.mat.bind(L), add: L.add.bind(L) };

  /* ---------- slab: joists and hollow blocks, 20 + 4 cm ---------- */
  L.layer('solaio', 0); const conc = mat('solaio', 'c', { map: grain('#8b8882', 5000, '40,38,35', 1.6), roughness: 1 }), clay = mat('solaio', 'k', { color: 0xa8694c, roughness: 0.9 }), holes = mat('solaio', 'h', { color: 0x4a2416, roughness: 1 });
  const k = CORNER.slab + 0.3; // the topping stops here and shows blocks and joists
  add('solaio', merge([box(0, 0, OUT.w, OUT.d - k, 0.04, -0.04), box(k, OUT.d - k, OUT.w - k, k, 0.04, -0.04)].map((g) => uvPlan(g, 3))), conc);
  const joists = [], blocks = [], voids = []; const step = 0.5, len = 0.25;
  for (let i = 0; i * step < OUT.w - 0.3; i++) {
    const x = 0.12 + i * step; joists.push(box(x, 0.02, 0.12, OUT.d - 0.04, 0.2, -0.24));
    const x0 = x + 0.12, w = Math.min(0.38, OUT.w - 0.02 - x0); if (w < 0.1) continue;
    for (let j = 0; j < Math.floor((OUT.d - 0.04) / len); j++) { const z = OUT.d - 0.02 - (j + 1) * len; if (x0 > k && j > 0) { if (j === 1) blocks.push(box(x0, 0.02, w, z + len - 0.02, 0.19, -0.23)); continue; } blocks.push(box(x0 + 0.004, z + 0.006, w - 0.008, len - 0.012, 0.19, -0.23)); }
    for (let c = 0; c < 4; c++) for (let r = 0; r < 2; r++) voids.push(box(x0 + 0.03 + c * 0.085, OUT.d - 0.035, 0.062, 0.02, 0.062, -0.215 + r * 0.085)); // the block cavities, on the front edge
  }
  add('solaio', merge(joists), conc); add('solaio', merge(blocks), clay); add('solaio', merge(voids), holes, { cast: false });
  add('solaio', box(0, 0, OUT.w, OUT.d, 0.015, -0.255), mat('solaio', 'i', { color: 0xcfc9bd, roughness: 1 }));

  /* ---------- floor build-up ---------- */
  L.layer('sottofondo', 0); add('sottofondo', merge(cutSlab(CORNER.light, FLOOR.light, 0).map((g) => uvPlan(g, 2.4))), mat('sottofondo', 'm', { map: grain('#8f8778', 2600, '70,58,44', 5), roughness: 1 }));
  L.layer('tappeto', 0); add('tappeto', merge(cutSlab(CORNER.mat, FLOOR.mat, FLOOR.light)), mat('tappeto', 'm', { color: 0x3a6ea8, roughness: 0.8 }));
  const y1 = FLOOR.light + FLOOR.mat;
  L.layer('massetto', 0); add('massetto', merge(cutSlab(CORNER.screed, FLOOR.screed, y1).map((g) => uvPlan(g, 3))), mat('massetto', 'm', { map: grain('#a29d94', 7000, '60,56,50', 1.2), roughness: 1 }));
  // steel mesh inside the screed, left bare for 30 cm at the cut
  const rods = [], c1 = CORNER.screed, c0 = c1 - 0.3, X0 = 0.3, Z1 = OUT.d - 0.3, rod = (x, z, w, d) => rods.push(box(x, z, w, d, 0.006, y1 + 0.022));
  for (let q = 0.05; q < c1; q += 0.1) { rod(X0 + q, Z1 - c1 - 0.02, 0.006, c1 - c0 + 0.02); rod(X0 + c0, Z1 - q, c1 - c0 + 0.02, 0.006); } for (let q = c0 + 0.03; q < c1; q += 0.1) { rod(X0 + 0.02, Z1 - q, q, 0.006); rod(X0 + q, Z1 - q, 0.006, q - 0.02); }
  add('massetto', merge(rods), mat('massetto', 'r', { color: 0x6d7278, roughness: 0.45, metalness: 0.7 }), { cast: false });
  // perimeter strip that turns up along the walls
  const strip = mat('tappeto', 'f', { color: 0x5f95d0, roughness: 0.8 }), sh = FLOOR.screed + 0.05;
  add('tappeto', merge([box(0.3, 0.3, 9.4, 0.012, sh, y1), box(0.3, 0.3, 0.012, 7.45 - CORNER.mat, sh, y1), box(9.688, 0.3, 0.012, 7.45, sh, y1), box(0.3 + CORNER.mat, 7.738, 9.4 - CORNER.mat, 0.012, sh, y1)]), strip, { cast: false });
  // liquid waterproofing under the bathroom tiles, up the walls and higher in the shower
  L.layer('guaina', 0); const yg = y1 + FLOOR.screed, gm = mat('guaina', 'm', { color: 0x2fae7a, roughness: 0.45, side: 2 }); const b = ROOMS.find((r) => r.id === 'bagno');
  add('guaina', merge([box(b.x0, b.z0, COUNTER.x0 - b.x0, b.z1 - b.z0, 0.003, yg), box(b.x0, b.z0, 0.004, SHOWER.z0 - b.z0, 0.12, yg), box(COUNTER.x0 - 0.004, b.z0, 0.004, SHAFT.z0 - b.z0, 0.12, yg), box(b.x0, SHOWER.z0, 0.004, 0.75, 2, yg), box(b.x0, b.z1 - 0.004, 1.2, 0.004, 1.15, yg), box(SHAFT.x0 - 0.004, SHAFT.z0, 0.004, SHAFT.z1 - SHAFT.z0, 0.12, yg)]), gm, { cast: false });
  L.layer('pavimento', 0); const yf = yg + 0.003, ft = FLOOR.finish - 0.003, wm = mat('pavimento', 'w', { map: wood(), roughness: 0.55 }), tm = mat('pavimento', 't', { map: tiles(), roughness: 0.35 });
  const e = CORNER.finish; // wood everywhere but the bathroom
  add('pavimento', merge([box(0.3, 0.3, 9.4, 7.45 - e, ft, yf), box(0.3 + e, 7.75 - e, 9.4 - e, 5.15 - 7.75 + e, ft, yf), box(0.3 + e, 5.15, 3.8 - e, 2.6, ft, yf), box(5.9, 5.15, 3.8, 2.6, ft, yf)].map((g) => uvPlan(g, 4))), wm, { cast: false });
  L.layer('angolo', 0); add('angolo', uvPlan(box(0.3, 7.75 - e, e, e, ft, yf), 4), mat('angolo', 'w', { map: wm.map, roughness: 0.55 }), { cast: false });
  add('pavimento', uvPlan(box(4.15, 5.15, 1.7, 2.6, ft, yf), 2), tm, { cast: false });

  /* ---------- walls, cut at 1.50 m above the finished floor ---------- */
  L.layer('muri', 0); L.layer('infissi', 0); L.layer('fili', 0);
  const plaster = mat('muri', 'p', { color: PLASTER, roughness: 0.92 }), cap = hatched(mat('muri', 'cap', { color: 0xd01820, roughness: 1, emissive: 0xc4141c, emissiveIntensity: 0.12, envMapIntensity: 0 }));
  const frame = mat('infissi', 'f', { color: 0x26262a, roughness: 0.5, metalness: 0.3 }), glass = mat('infissi', 'g', { color: 0xaed4e6, roughness: 0.08, transparent: true, opacity: 0.24, depthWrite: false }, MeshPhysicalMaterial), oak = mat('infissi', 'd', { color: 0x9a7350, roughness: 0.6 }), entry = mat('infissi', 'e', { color: RED, roughness: 0.45 });
  const top = FF + H.cut, wallMeshes = [], full = [];
  WALLS.forEach((w) => {
    const X = w.ax === 'x', B = (p, q, h, y, c0 = w.c0, c1 = w.c1) => (X ? box(p, c0, q - p, c1 - c0, h, y) : box(c0, p, c1 - c0, q - p, h, y)); const body = [], caps = []; let cur = w.a; const mid = (w.c0 + w.c1) / 2;
    const solid = (p, q) => { if (q - p > 0.01) { body.push(B(p, q, top, 0)); caps.push(B(p, q, 0.012, top)); full.push(B(p, q, FF + H.room, 0)); } };
    w.op.forEach(([p, q, type, sill, head]) => {
      solid(cur, p); cur = q; if (sill) body.push(B(p, q, FF + sill, 0)); else if (w.ext) body.push(B(p, q, FF, 0));
      full.push(B(p, q, H.room - head, FF + head)); if (sill) full.push(B(p, q, FF + sill, 0));
      if (type === 'win' || type === 'pf') {
        const y0 = FF + sill, hh = top - y0, m = (p + q) / 2, a = mid - 0.035, e = mid + 0.035; add('infissi', merge([B(p, p + 0.07, hh, y0, a, e), B(q - 0.07, q, hh, y0, a, e), ...(q - p > 0.8 ? [B(m - 0.055, m + 0.055, hh, y0, a, e)] : []), B(p, q, 0.07, y0, a, e)]), frame);
        add('infissi', B(p + 0.07, q - 0.07, hh - 0.07, y0 + 0.07, mid - 0.012, mid + 0.012), glass, { cast: false, receive: false });
        if (sill) add('infissi', B(p - 0.03, q + 0.03, 0.03, y0 - 0.03, w.ext && w.c0 < 1 ? w.c0 - 0.03 : mid, w.ext && w.c0 < 1 ? mid : w.c1 + 0.03), mat('infissi', 's', { color: 0xbdb7ac, roughness: 0.7 }));
      } else if (type === 'door' || type === 'entry') {
        const r = q - p, s = type === 'entry' ? -1 : w.c0 > 5 ? 1 : -1, g = X ? null : box(mid + (s > 0 ? 0 : -r * 0.97), p + 0.02, r * 0.97, 0.045, top - FF - 0.01, FF + 0.01); if (type === 'entry') add('infissi', B(p, q, top - FF, FF, mid - 0.03, mid + 0.03), entry); else if (g) add('infissi', g, oak);
      } else if (type === 'slide') add('infissi', B(q - 0.02, q + SLIDE - 0.02, top - FF - 0.01, FF + 0.01, w.c0 - 0.055, w.c0 - 0.015), oak); // slides on the hall side, shown open
    });
    solid(cur, w.b); const m1 = add('muri', merge(body), plaster); wallMeshes.push([m1, add('muri', merge(caps), cap, { cast: false })]);
  });
  // the same walls at full height, as a wire drawing: context for the systems
  L.lines('fili', edges(full), 0xf3efe8, 0.24);
  // and as glass, so the electrical system and the ducts are seen inside the house
  L.layer('gusci', 0); add('gusci', merge(full), mat('gusci', 'v', { color: 0xf3efe8, transparent: true, opacity: 0.075, depthWrite: false, side: 2, roughness: 0.9 }), { cast: false, receive: false });
  L.lines('fili', edges([box(4.15, 4, 1.7, 3.75, 0.001, FF + H.low)]), 0xf3efe8, 0.18);

  /* ---------- kitchen and bathroom fixtures ---------- */
  L.layer('sanitari', FF); const S = (n, p) => mat('sanitari', n, p), white = S('w', { color: 0xf2eee6, roughness: 0.45 }), stone = S('s', { color: 0xdad6ce, roughness: 0.25 }), dark = S('d', { color: 0x2a2a2d, roughness: 0.5 }), steel = S('t', { color: 0xb9bdc2, roughness: 0.3, metalness: 0.8 }), oakS = S('o', { color: 0xa98058, roughness: 0.55 });
  const items = []; const put = (gs, m, l = 'sanitari') => items.push(add(l, merge(gs), m));
  put([box(5.95, 0.32, 1.68, 0.58, 0.78, 0.1, 0.01), box(7.96, 0.32, 0.84, 0.58, 0.78, 0.1, 0.01)], white); put([box(7.64, 0.32, 0.31, 0.58, 0.78, 0.1, 0.01), box(5.95, 0.36, 2.85, 0.5, 0.1, 0), box(8.82, 0.32, 0.6, 0.64, 1.38, 0.02, 0.02)], dark);
  put([box(5.93, 0.31, 2.89, 0.62, 0.04, 0.88, 0.008)], stone); put([box(8.05, 0.4, 0.56, 0.46, 0.008, 0.92)], dark); put([box(6.8, 0.42, 0.6, 0.4, 0.012, 0.915, 0.01), box(7.08, 0.36, 0.03, 0.03, 0.28, 0.92), box(7.08, 0.36, 0.03, 0.2, 0.025, 1.18)], steel);
  put([box(6.35, 1.95, 1.8, 0.8, 0.86, 0.03, 0.02)], dark); put([box(6.3, 1.9, 1.9, 0.9, 0.04, 0.89, 0.008)], stone);
  put([box(SHOWER.x0, SHOWER.z0, 1.2, 0.75, 0.03, 0, 0.01)], white); put([box(4.68, 7.515, 0.12, 0.07, 0.006, 0.03)], steel);
  const pan = (z) => [box(5.17, z - 0.18, 0.52, 0.36, 0.26, 0.13, 0.12)]; put([...pan(6.62), ...pan(6.05), box(4.16, 5.87, 0.42, 0.76, 0.1, 0.78, 0.03), box(5.09, 5.22, 0.6, 0.6, 0.85, 0.01, 0.03)], white); put([box(4.16, 5.85, 0.42, 0.8, 0.4, 0.36, 0.02)], oakS); put([box(5.075, 5.32, 0.02, 0.4, 0.4, 0.25)], dark);
  put([box(4.16, 6.23, 0.14, 0.04, 0.03, 1.0), box(4.16, 7.255, 0.05, 0.24, 0.04, 1.08)], steel);
  add('sanitari', box(SHOWER.x1 - 0.008, SHOWER.z0, 0.008, 0.75, 1.42, 0.03), mat('sanitari', 'g', { color: 0xbfe0ee, roughness: 0.05, transparent: true, opacity: 0.22, depthWrite: false }, MeshPhysicalMaterial), { cast: false, receive: false });
  put([box(SHAFT.x0, SHAFT.z0, SHAFT.x1 - SHAFT.x0, SHAFT.z1 - SHAFT.z0, H.cut - 0.002, 0), box(COUNTER.x0, COUNTER.z0, COUNTER.x1 - COUNTER.x0, COUNTER.z1 - COUNTER.z0, COUNTER.h, 0), box(KSTACK[0] - 0.15, KSTACK[1] - 0.15, 0.3, 0.3, H.cut - 0.002, 0)], S('c', { color: PLASTER, roughness: 0.92 }));

  /* ---------- furniture ---------- */
  L.layer('arredi', FF); const F = (n, p) => mat('arredi', n, p), fw = F('w', { color: 0xf2eee6, roughness: 0.6 }), fd = F('d', { color: 0x2a2a2d, roughness: 0.5 }), fo = F('o', { color: 0xa98058, roughness: 0.55 }), cloth = F('c', { color: 0xc9c1b4, roughness: 1 }), fr = F('r', { color: RED, roughness: 0.8 }), rug = F('g', { color: 0x8f877b, roughness: 1 });
  const P = (gs, m) => put(gs, m, 'arredi');
  P([box(0.7, 1.2, 2.7, 1.9, 0.015, 0)], rug); P([box(0.75, 2.85, 2.5, 0.92, 0.36, 0.06, 0.08), box(0.75, 3.5, 2.5, 0.27, 0.7, 0.06, 0.08), box(0.75, 2.85, 0.22, 0.92, 0.54, 0.06, 0.08), box(3.03, 2.85, 0.22, 0.92, 0.54, 0.06, 0.08)], cloth);
  P([box(1.1, 3.2, 0.48, 0.16, 0.4, 0.42, 0.07)], fr); P([box(1.45, 1.65, 1.1, 0.58, 0.28, 0.05, 0.05), box(4.6, 1.45, 0.9, 1.8, 0.045, 0.71, 0.015), box(4.68, 1.53, 0.06, 0.06, 0.71), box(5.36, 1.53, 0.06, 0.06, 0.71), box(4.68, 3.11, 0.06, 0.06, 0.71), box(5.36, 3.11, 0.06, 0.06, 0.71)], fo);
  P([box(3.0, 0.32, 1.7, 0.38, 0.4, 0.14, 0.02), box(3.2, 0.31, 1.3, 0.05, 0.72, 0.68, 0.02)], fd);
  P([[4.12, 1.65], [4.12, 2.55], [5.54, 1.65], [5.54, 2.55]].flatMap(([x, z]) => [box(x, z, 0.42, 0.44, 0.05, 0.42, 0.015), box(x < 5 ? x : x + 0.37, z, 0.05, 0.44, 0.4, 0.45, 0.015), ...[[0.03, 0.03], [0.35, 0.03], [0.03, 0.37], [0.35, 0.37]].map(([a, c]) => box(x + a, z + c, 0.035, 0.035, 0.42))]), fd);
  const bed = (s) => { const X = (x, w) => (s ? OUT.w - x - w : x), bx = (x, z, w, d, h, y, r) => box(X(x, w), z, w, d, h, y, r); // bedroom 2 mirrors bedroom 1
    P([bx(0.42, 5.2, 1.95, 1.6, 0.24, 0.08, 0.05), bx(0.32, 5.1, 0.09, 1.8, 0.95, 0.04, 0.03)], cloth); P([bx(0.9, 5.17, 1.5, 1.66, 0.12, 0.3, 0.05), bx(0.46, 5.26, 0.4, 0.7, 0.14, 0.32, 0.06), bx(0.46, 6.04, 0.4, 0.7, 0.14, 0.32, 0.06), bx(0.35, 4.03, 2.7, 0.6, H.cut - 0.04, 0.02, 0.01)], fw);
    if (s) P([bx(1.75, 5.165, 0.5, 1.67, 0.03, 0.41, 0.015)], fr); P([bx(0.34, 4.7, 0.4, 0.38, 0.38, 0.06, 0.02), bx(0.34, 6.92, 0.4, 0.38, 0.38, 0.06, 0.02)], fo); };
  bed(0); bed(1);
  const bulb = F('b', { color: 0xffe2b0, emissive: 0xffc46b, emissiveIntensity: 2.6 }); add('arredi', merge([[0.54, 7.11, 0.56], [9.46, 7.11, 0.56], [0.54, 4.89, 0.56], [9.46, 4.89, 0.56], [3.6, 3.55, 1.32]].map(([x, z, y]) => { const g = new SphereGeometry(0.075, 18, 14); g.translate(x - CX, y, z - CZ); return g; })), bulb, { cast: false, receive: false });
  P([box(3.585, 3.535, 0.03, 0.03, 1.26, 0), box(3.47, 3.42, 0.26, 0.26, 0.02, 0, 0.008)], fd);
  return { wallMeshes, items, bulb };
}
