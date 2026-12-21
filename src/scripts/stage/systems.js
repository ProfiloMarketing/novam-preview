// Plumbing, electrical and air conditioning of the model flat, laid out with the criteria in docs/criteri-impianti.md:
// one supply line per fixture from an inspectable manifold, wastes falling to the nearest stack, sockets per CEI 64-8
// level 1 and none inside the shower zones, short ducts inside the lowered ceiling.
import { CylinderGeometry, MeshStandardMaterial, TorusGeometry } from 'three';
import { box, CX, CZ, flowTex, merge, tube } from './kit.js';
import { BOARD, CIRCUITS, FF, H, KSTACK, LIGHTS, SHOWER, SOCKETS, STACK, SWITCHES, WALL_LIGHT, WATER } from './plan.js';

const cyl = (x, z, r, h, y, seg = 20) => { const g = new CylinderGeometry(r, r, h, seg); g.translate(x - CX, y + h / 2, z - CZ); return g; };
const cylX = (x, z, r, len, y) => { const g = new CylinderGeometry(r, r, len, 18); g.rotateZ(Math.PI / 2); g.translate(x + len / 2 - CX, y, z - CZ); return g; };
const wheel = (x, z, y, r, axis) => { const g = new TorusGeometry(r, r * 0.28, 8, 20); if (axis === 'y') g.rotateX(Math.PI / 2); g.translate(x - CX, y, z - CZ); return g; };

export function buildSystems(L, flows) {
  const mat = L.mat.bind(L), add = L.add.bind(L);
  const pipes = (l, key, list, r, color, speed, o = {}) => { const t = flowTex(o.base); const m = mat(l, key, { color, roughness: 0.38, metalness: o.metal || 0.05, emissive: color, emissiveMap: t, emissiveIntensity: o.glow ?? 0.8 }); add(l, merge(list.map((p) => tube(p, r, o))), m); flows.push([t, speed]); };
  const gate = (l, k = {}) => mat(l, 'valve', { color: 0xc99a3c, roughness: 0.35, metalness: 0.8, ...k });

  /* ================= plumbing: pipes lie on the bare slab, under the lightweight fill ================= */
  L.layer('idrico', 0); const c = 0.03, h = 0.03, ha = (v) => FF + v;
  // drawn size = pipe plus its 9 mm insulation sleeve
  // cold Ø16 lines from the manifold (x 4.24 ... 4.54), warm ones just above the crossings
  const col = (k) => 4.24 + k * 0.05, mz = 5.15, my = ha(0.36), hy = ha(0.5);
  const cold = [
    [[col(0), mz, my], [col(0), mz, c], [col(0), 6.125, c], [4.11, 6.125, c], [4.11, 6.125, ha(WATER.basin[2])], [4.2, 6.125, ha(WATER.basin[2])]],
    [[col(1), mz, my], [col(1), mz, c], [col(1), 7.3, c], [4.11, 7.3, c], [4.11, 7.3, ha(WATER.shower[2])], [4.2, 7.3, ha(WATER.shower[2])]],
    [[col(2), mz, my], [col(2), mz, c], [col(2), 6.72, c], [5.89, 6.72, c], [5.89, 6.72, ha(WATER.wc[2])], [5.89, 6.95, ha(WATER.wc[2])]],
    [[col(3), mz, my], [col(3), mz, c], [col(3), 6.275, c], [5.89, 6.275, c], [5.89, 6.275, ha(WATER.bidet[2])], [5.8, 6.275, ha(WATER.bidet[2])]],
    [[col(4), mz, my], [col(4), mz, c], [col(4), 5.34, c], [5.55, 5.34, c], [5.55, 5.16, c], [5.55, 5.16, ha(WATER.washer[2])], [5.55, 5.25, ha(WATER.washer[2])]],
    [[col(5), mz, my], [col(5), mz, c], [col(5), 4.7, c], [4.62, 4.7, c], [4.62, 0.62, c], [7.02, 0.62, c], [7.02, 0.26, c], [7.02, 0.26, ha(WATER.sink[2])], [7.02, 0.35, ha(WATER.sink[2])]],
    [[col(6), mz, my], [col(6), mz, c], [col(6), 4.76, c], [4.68, 4.76, c], [4.68, 0.68, c], [6.08, 0.68, c], [6.08, 0.26, c], [6.08, 0.26, ha(1.4)]],
  ];
  pipes('idrico', 'cold', cold, 0.017, 0x4fb8ff, 0.34, { bend: 0.06, seg: 16 });
  const hot = [
    [[4.29, mz, hy], [4.29, 5.05, hy], [4.29, 5.05, h + 0.032], [4.265, 5.3, h + 0.032], [4.215, 5.3, h + 0.032], [4.215, 6.275, h + 0.032], [4.11, 6.275, h + 0.032], [4.11, 6.275, ha(WATER.basin[2])], [4.2, 6.275, ha(WATER.basin[2])]],
    [[4.34, mz, hy], [4.34, 5.05, hy], [4.34, 5.05, h + 0.032], [4.315, 5.36, h + 0.032], [4.315, 7.45, h + 0.032], [4.11, 7.45, h + 0.032], [4.11, 7.45, ha(WATER.shower[2])], [4.2, 7.45, ha(WATER.shower[2])]],
    [[4.39, mz, hy], [4.39, 5.05, hy], [4.39, 5.05, h + 0.032], [4.565, 5.42, h + 0.032], [4.565, 6.425, h + 0.032], [5.89, 6.425, h + 0.032], [5.89, 6.425, ha(WATER.bidet[2])], [5.8, 6.425, ha(WATER.bidet[2])]],
    [[4.44, mz, hy], [4.44, 5.05, hy], [4.44, 5.05, h + 0.032], [4.8, 4.8, h + 0.032], [4.8, 0.8, h + 0.032], [7.17, 0.8, h + 0.032], [7.17, 0.26, h + 0.032], [7.17, 0.26, ha(WATER.sink[2])], [7.17, 0.35, ha(WATER.sink[2])]],
  ];
  pipes('idrico', 'hot', hot, 0.017, 0xff5a4a, 0.42, { bend: 0.06, seg: 16 });
  // Ø26 cold main from the riser, Ø20 hot feed from the boiler
  pipes('idrico', 'main', [[[5.52, 7.45, -0.7], [5.52, 7.45, ha(0.55)], [5.52, 7.28, ha(0.55)], [5.52, 7.28, c + 0.01], [4.95, 7.28, c + 0.01], [4.95, 5.27, c + 0.01], [4.62, 5.27, c + 0.01], [4.62, mz, c + 0.06], [4.62, mz, my]]], 0.022, 0x2f8fe0, 0.4, { bend: 0.07, seg: 16 });
  pipes('idrico', 'hmain', [[[6.24, 0.26, ha(1.4)], [6.24, 0.26, h + 0.03], [6.24, 0.9, h + 0.03], [4.9, 0.9, h + 0.03], [4.9, 4.9, h + 0.03], [4.62, 5.05, h + 0.03], [4.62, 5.05, hy], [4.62, mz, hy]]], 0.019, 0xe2342a, 0.46, { bend: 0.07, seg: 16 });
  // manifold: two bars, one valve per line, inspectable box 40 x 25 x 12 cm
  const brass = gate('idrico'); add('idrico', merge([cylX(4.21, mz, 0.02, 0.43, my), cylX(4.21, mz, 0.02, 0.43, hy)]), brass);
  add('idrico', merge([0, 1, 2, 3, 4, 5, 6].map((k) => wheel(col(k), mz - 0.035, my + 0.035, 0.014)).concat([4.29, 4.34, 4.39, 4.44].map((x) => wheel(x, mz - 0.035, hy + 0.035, 0.014)))), mat('idrico', 'knob', { color: 0xf1ede5, roughness: 0.5 }));
  add('idrico', merge([box(4.19, 5.1, 0.46, 0.008, 0.3, FF + 0.28), box(4.19, 5.1, 0.01, 0.1, 0.3, FF + 0.28), box(4.64, 5.1, 0.01, 0.1, 0.3, FF + 0.28)]), mat('idrico', 'case', { color: 0xdfe3e6, roughness: 0.6, transparent: true, opacity: 0.35, side: 2 }), { cast: false });
  add('idrico', merge([wheel(5.52, 7.4, ha(0.3), 0.045), cyl(5.52, 7.45, 0.032, 0.09, ha(0.26))]), brass); // main shut-off
  // wastes: Ø40 basin, Ø50 bidet, shower, washer, sink, Ø110 WC and stack, Ø75 secondary vent. Branches fall to the stack.
  const w50 = [
    [[5.89, 6.35, ha(0.12)], [5.89, 6.35, 0.052], [5.72, 6.6, 0.048], [5.72, 7.3, 0.038], [STACK[0], 7.5, 0.034]], [[4.74, 7.66, 0.075], [4.74, 7.66, 0.05], [5.1, 7.6, 0.045], [5.6, 7.57, 0.036]],
    [[5.7, 5.16, ha(0.6)], [5.7, 5.16, 0.075], [5.78, 5.4, 0.072], [5.78, 6.3, 0.058], [5.72, 6.6, 0.05]], [[7.1, 0.26, ha(0.45)], [7.1, 0.26, 0.075], [7.25, 0.42, 0.072], [9.2, 0.42, 0.043], [KSTACK[0], KSTACK[1], 0.036]],
  ];
  const pvc = mat('idrico', 'pvc', { color: 0xb9b3a6, roughness: 0.45 }), pvcV = mat('idrico', 'vent', { color: 0x7e8a78, roughness: 0.5 });
  add('idrico', merge([...w50.map((p) => tube(p, 0.025, { bend: 0.07 })), tube([[4.11, 6.2, ha(0.5)], [4.11, 6.2, 0.07], [4.3, 6.42, 0.066], [5.0, 7.12, 0.054], [5.35, 7.45, 0.045], [5.6, 7.54, 0.04]], 0.02, { bend: 0.07 })]), pvc);
  add('idrico', merge([tube([[5.82, 6.95, ha(0.23)], [5.93, 6.95, ha(0.23)], [5.93, 7.3, ha(0.17)], [5.72, 7.5, ha(0.06)], [STACK[0], STACK[1], ha(0.02)]], 0.055, { bend: 0.1 }), cyl(STACK[0], STACK[1], 0.055, FF + H.room + 0.9, -0.9), cyl(KSTACK[0], KSTACK[1], 0.055, FF + H.room + 0.9, -0.9), ...[0.12, 1.45, 2.6].map((y) => cyl(STACK[0], STACK[1], 0.066, 0.09, y)), ...[0.02, 1.45, 2.6].map((y) => cyl(KSTACK[0], KSTACK[1], 0.066, 0.09, y))]), pvc);
  add('idrico', merge([cyl(5.79, 7.68, 0.0375, FF + H.room + 0.9, -0.9), tube([[5.79, 7.68, 2.3], [5.72, 7.61, 2.2], [STACK[0], STACK[1], 2.12]], 0.0375, { bend: 0.04 })]), pvcV);
  // condensing boiler; its flue runs up to the roof, never out of the facade
  add('idrico', box(5.96, 0.31, 0.42, 0.33, 0.72, ha(1.42), 0.03), mat('idrico', 'boiler', { color: 0xf1ede5, roughness: 0.4 })); add('idrico', merge([cyl(6.17, 0.46, 0.04, 0.2, ha(2.12)), cyl(6.17, 0.46, 0.04, 1.25, ha(2.3))]), pvc);

  /* ================= electrical ================= */
  L.layer('elettrico', 0); const f = 0.03, bx = BOARD[0], bz = BOARD[1], up = FF + 2.62;
  const runs = {
    giorno: [[[bx, bz, ha(1.4)], [bx, bz, f], [9.6, 3.84, f], [0.36, 3.84, f], [0.36, 0.36, f], [5.6, 0.36, f]]],
    cucina: [[[bx, bz - 0.05, ha(1.4)], [bx, bz - 0.05, f + 0.03], [9.52, 0.75, f + 0.03], [9.2, 0.36, f + 0.03], [6.15, 0.36, f + 0.03]]],
    notte: [[[bx, bz + 0.05, ha(1.4)], [bx, bz + 0.05, f + 0.03], [9.52, 3.7, f + 0.03], [5.3, 3.7, f + 0.03], [5.3, 4.62, f + 0.03], [3.98, 4.62, f + 0.03], [3.98, 7.68, f + 0.03], [0.36, 7.68, f + 0.03], [0.36, 4.95, f + 0.03]], [[5.3, 4.62, f + 0.03], [6.02, 4.62, f + 0.03], [6.02, 7.68, f + 0.03], [9.64, 7.68, f + 0.03], [9.64, 4.95, f + 0.03]], [[5.3, 4.62, f + 0.03], [5.3, 5.3, f + 0.03], [4.1, 5.3, f + 0.03], [4.1, 5.5, f + 0.03]], [[5.3, 5.05, f + 0.03], [5.7, 5.12, f + 0.03]]],
    luci: [[[bx, bz + 0.1, ha(1.8)], [bx, bz + 0.1, up], [9, 2.25, up], [9, 3.05, up]], [[9, 2.25, up], [6.6, 2.25, up], [5, 2.25, up], [2.2, 2.25, up], [2.2, 2.1, up]], [[5, 2.25, up], [5, 4.55, up], [5, 6.2, up], [4.11, 6.2, up], [4.11, 6.2, ha(WALL_LIGHT[2])]], [[5, 4.55, up], [2.2, 4.55, up], [2.2, 5.9, up]], [[5, 4.55, up], [7.8, 4.55, up], [7.8, 5.9, up]]],
  };
  const near = { giorno: 'giorno', ingresso: 'giorno', cucina: 'cucina', cam1: 'notte', cam2: 'notte', dis: 'notte', bagno: 'notte' };
  const wallIn = ([x, z]) => [x <= 0.31 ? 0.27 : x >= 9.69 ? 9.73 : x, z <= 0.31 ? 0.27 : z >= 7.74 ? 7.78 : z];
  Object.entries(SOCKETS).forEach(([k, r]) => r.p.forEach((p) => { const [x, z] = wallIn(p); runs[near[k]].push([[x, z, f], [x, z, ha(p[2])]]); }));
  SWITCHES.forEach((p) => { const [x, z] = wallIn(p); runs.luci.push([[x, z, up], [x, z, ha(1)]]); });
  // each switch drop joins the nearest ceiling run
  runs.luci.push([[9.73, 2.42, up], [9, 2.42, up]], [[5.75, 3.9, up], [5, 3.9, up]], [[4.05, 5.05, up], [2.2, 5.05, up]], [[5.95, 5.05, up], [7.8, 5.05, up]], [[4.55, 5.1, up], [5, 5.1, up]]);
  CIRCUITS.forEach((q) => pipes('elettrico', q.id, runs[q.id], 0.0125, q.color, 0.55, { bend: 0.07, seg: 10, sides: 8, glow: 0.95, base: '#6a6a6a' }));
  const plates = [], boxes = [], face = mat('elettrico', 'plate', { color: 0xf7f3ea, roughness: 0.4 });
  const plate = ([x, z, y]) => { const X = [0.3, 4.05, 4.15, 5.85, 5.95, 9.7].some((v) => Math.abs(v - x) < 0.01) && !([0.3, 3.9, 4, 7.75, 5.1, 5.2].some((v) => Math.abs(v - z) < 0.01)); const g = X ? box(x - 0.007, z - 0.06, 0.014, 0.12, 0.08, ha(y) - 0.04, 0.005) : box(x - 0.06, z - 0.007, 0.12, 0.014, 0.08, ha(y) - 0.04, 0.005); plates.push(g); };
  Object.values(SOCKETS).forEach((r) => r.p.forEach(plate)); SWITCHES.forEach((p) => plate([p[0], p[1], 1])); add('elettrico', merge(plates), face);
  [[5.3, 3.88], [3.98, 4.98], [6.02, 4.98], [9.62, 3.86], [0.34, 3.86]].forEach(([x, z]) => boxes.push(box(x - 0.08, z - 0.03, 0.16, 0.06, 0.1, ha(0.24), 0.008))); add('elettrico', merge(boxes), mat('elettrico', 'jb', { color: 0xd9d4c8, roughness: 0.6 }));
  add('elettrico', merge([...LIGHTS.map(([x, z]) => cyl(x, z, 0.06, 0.03, up - 0.03)), box(4.16, 6.0, 0.03, 0.4, 0.04, ha(WALL_LIGHT[2]))]), mat('elettrico', 'lamp', { color: 0xfff2cf, emissive: 0xffdf9a, emissiveIntensity: 1.4 }));
  // consumer unit: box, two rows of modules, main switch and two residual current devices picked out
  add('elettrico', box(9.69, 1.93, 0.07, 0.46, 0.42, ha(1.38), 0.01), mat('elettrico', 'board', { color: 0xe9e6df, roughness: 0.5 })); const mods = [], hi = []; for (let r = 0; r < 2; r++) for (let i = 0; i < 10; i++) (r === 1 && [0, 1, 4, 5, 7, 8].includes(i) ? hi : mods).push(box(9.672, 1.965 + i * 0.039, 0.02, 0.034, 0.09, ha(1.45 + r * 0.17), 0.003));
  add('elettrico', merge(mods), mat('elettrico', 'mod', { color: 0xb9b6ae, roughness: 0.5 })); add('elettrico', merge(hi), mat('elettrico', 'rcd', { color: 0xe2343b, roughness: 0.5 }));
  // bathroom zones around the shower: zone 1 above the tray, zone 2 for another 60 cm, both up to 2.25 m
  L.layer('zone', 0); const Z = SHOWER, zh = 2.25; const zm = (k, color, opacity) => mat('zone', k, { color, transparent: true, opacity, depthWrite: false, side: 2, roughness: 1 }, MeshStandardMaterial);
  add('zone', box(Z.x0, Z.z0, 1.2, 0.75, zh, FF), zm('1', 0xff4a4a, 0.26), { cast: false, receive: false }); add('zone', merge([box(Z.x0, Z.z0 - 0.6, 1.7, 0.6, zh, FF), box(Z.x1, Z.z0, 0.5, 0.75, zh, FF)]), zm('2', 0x5fb4ff, 0.17), { cast: false, receive: false });

  /* ================= ducted air conditioning in the 2.40 m ceiling of hall and bathroom ================= */
  L.layer('clima', 0); const cy = FF + H.low, m = cy + 0.15; const zinc = mat('clima', 'z', { color: 0xc9ced4, roughness: 0.34, metalness: 0.7 }), foil = mat('clima', 'foil', { color: 0xdfe3e8, roughness: 0.42, metalness: 0.55 }), unit = mat('clima', 'unit', { color: 0xeeebe4, roughness: 0.5 }), grille = mat('clima', 'gr', { color: 0xbfeaff, emissive: 0x7fd4ff, emissiveIntensity: 0.75, roughness: 0.4 }), ret = mat('clima', 'ret', { color: 0xffd9a8, emissive: 0xffb45e, emissiveIntensity: 0.5, roughness: 0.4 });
  add('clima', box(4.35, 5.5, 1.3, 0.6, 0.245, cy + 0.03, 0.02), unit); add('clima', merge([box(4.45, 5.0, 1.1, 0.5, 0.2, cy + 0.05, 0.01), box(4.3, 4.5, 1.4, 0.5, 0.22, cy + 0.04, 0.015)]), zinc);
  const ribs = []; const flex = (p) => { const g = tube(p, 0.075, { bend: 0.14, seg: 26, sides: 16 }); add('clima', g, foil); }; // insulated ducts, one per room outlet
  flex([[4.6, 4.52, m], [4.6, 4.12, m]]); flex([[5.4, 4.52, m], [5.4, 4.12, m]]); flex([[4.32, 4.75, m], [4.2, 4.6, m], [4.12, 4.55, m]]); flex([[5.68, 4.75, m], [5.8, 4.6, m], [5.88, 4.55, m]]);
  add('clima', merge([box(4.35, 3.98, 0.55, 0.14, 0.18, cy + 0.06), box(5.1, 3.98, 0.55, 0.14, 0.18, cy + 0.06), box(4.02, 4.3, 0.12, 0.5, 0.18, cy + 0.06), box(5.86, 4.3, 0.12, 0.5, 0.18, cy + 0.06)]), zinc);
  const slats = (n, fn) => { for (let i = 0; i < n; i++) ribs.push(fn(i)); }; [4.35, 5.1].forEach((x) => slats(5, (i) => box(x, 3.885, 0.55, 0.02, 0.014, cy + 0.085 + i * 0.03))); [4.035, 5.945].forEach((x) => slats(5, (i) => box(x, 4.3, 0.02, 0.5, 0.014, cy + 0.085 + i * 0.03))); add('clima', merge(ribs), grille, { cast: false });
  add('clima', merge([0, 1, 2, 3, 4, 5, 6, 7].map((i) => box(4.55, 4.18 + i * 0.035, 0.9, 0.018, 0.012, cy - 0.008))), ret, { cast: false });
  add('clima', box(4.15, 4, 1.7, 3.75, 0.0125, cy - 0.0125), mat('clima', 'gyp', { color: 0xf3efe8, transparent: true, opacity: 0.16, depthWrite: false, roughness: 1 }), { cast: false, receive: false });
  // insulated copper pair to the outdoor unit, condensate to the stack through a trap
  pipes('clima', 'cu', [[[5.6, 5.8, cy + 0.2], [5.78, 5.9, cy + 0.2], [5.78, 7.9, cy + 0.2], [5.78, 8.12, cy + 0.2], [5.78, 8.12, ha(0.62)], [6.05, 8.2, ha(0.5)]], [[5.6, 5.74, cy + 0.14], [5.74, 5.86, cy + 0.14], [5.74, 7.9, cy + 0.14], [5.74, 8.12, cy + 0.14], [5.74, 8.12, ha(0.54)], [6.05, 8.2, ha(0.42)]]], 0.018, 0xe08a4a, 0.3, { bend: 0.08 });
  pipes('clima', 'cond', [[[5.4, 6.08, cy + 0.07], [5.4, 6.4, cy + 0.065], [5.56, 7.2, cy + 0.05], [5.56, 7.36, cy + 0.045], [5.56, 7.36, cy - 0.12], [5.6, 7.44, cy - 0.12], [5.6, 7.44, cy - 0.02], [STACK[0], STACK[1], cy - 0.06]]], 0.014, 0x7fd4ff, 0.25, { bend: 0.035, seg: 30 });
  add('clima', box(5.95, 8.12, 0.8, 0.3, 0.55, ha(0.25), 0.03), unit); const fan = []; for (let r = 1; r < 5; r++) { const g = new TorusGeometry(0.048 * r, 0.006, 6, 34); g.translate(6.28 - CX, ha(0.525), 8.425 - CZ); fan.push(g); } add('clima', merge(fan), mat('clima', 'fan', { color: 0x3a3a3e, roughness: 0.5 })); add('clima', merge([box(6.0, 8.05, 0.04, 0.38, 0.03, ha(0.21)), box(6.66, 8.05, 0.04, 0.38, 0.03, ha(0.21))]), mat('clima', 'br', { color: 0x55585c, roughness: 0.5, metalness: 0.6 }));
}
