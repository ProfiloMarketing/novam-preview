// Plumbing, electrical and air conditioning of the model flat, laid out with the criteria in docs/criteri-impianti.md:
// one supply line per bathroom fixture from an inspectable manifold, wastes falling to the nearest stack, sockets per
// CEI 64-8 level 1 and none inside the shower zones, short ducts inside the lowered ceiling. No run may touch another.
import { BufferAttribute, ConeGeometry, CylinderGeometry, Group, TorusGeometry } from 'three';
import { box, CX, CZ, flowTex, merge, RUNS, tube } from './kit.js';
import { BOARD, CIRCUITS, COUNTER, FF, H, KSTACK, LIGHTS, SOCKETS, STACK, SWITCHES, WALL_LIGHT, WALLS, WATER } from './plan.js';

const cyl = (x, z, r, h, y, seg = 20) => { const g = new CylinderGeometry(r, r, h, seg); g.translate(x - CX, y + h / 2, z - CZ); return g; };
const wheel = (x, z, y, r, axis) => { const g = new TorusGeometry(r, r * 0.28, 8, 20); if (axis === 'x') g.rotateY(Math.PI / 2); g.translate(x - CX, y, z - CZ); return g; };

export function buildSystems(L, flows) {
  const mat = L.mat.bind(L), add = L.add.bind(L);
  const log = (net, name, pts, r, bend = 0.08) => { RUNS.push({ net, name, pts, r, bend }); return pts; };
  const pipes = (l, key, list, r, color, speed, o = {}) => { const t = flowTex(o.base); const m = mat(l, key, { color, roughness: 0.38, metalness: o.metal || 0.05, emissive: color, emissiveMap: t, emissiveIntensity: o.glow ?? 0.8 }); 
    // every vertex knows how far along the drawing it is: trunks first, then branches and drops
    const uGrow = { value: 1 }; m.onBeforeCompile = (s) => {
      s.uniforms.uGrow = uGrow; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float along; varying float vAlong;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAlong = along;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uGrow; varying float vAlong;').replace('#include <color_fragment>', '#include <color_fragment>\nif (vAlong > uGrow) discard;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * 3. * step(uGrow, .999) * smoothstep(uGrow - .06, uGrow, vAlong);');
    };
    const mesh = add(l, merge(list.map((p, i) => {
      const g = tube(log(o.net || key, `${key}${i}`, p, r, o.bend), o.draw || r, o), uv = g.attributes.uv, a = new Float32Array(uv.count); let top = 0; for (let k = 0; k < uv.count; k++) top = Math.max(top, uv.getX(k));
      const drop = p.length === 2 && p[0][0] === p[1][0] && p[0][1] === p[1][1], [from, to] = o.phase || (drop ? [0.6, 1] : [0, 0.75]); for (let k = 0; k < uv.count; k++) a[k] = from + (uv.getX(k) / top) * (to - from);
      g.setAttribute('along', new BufferAttribute(a, 1)); return g;
    })), m); L.growing.push({ layer: l, uGrow, mesh }); flows.push([t, speed]);
  };
  const pipe = (net, name, pts, r, bend = 0.07) => tube(log(net, name, pts, r, bend), r, { bend });
  const riser = (net, name, x, z, r, h, y) => { log(net, name, [[x, z, y], [x, z, y + h]], r); return cyl(x, z, r, h, y); };
  const gate = (l, k = {}) => mat(l, 'valve', { color: 0xc99a3c, roughness: 0.35, metalness: 0.8, ...k });

  /* ================= plumbing: supplies on the bare slab, wastes of the east side inside the counter-wall ================= */
  L.layer('idrico', 0); const c = 0.018, c2 = 0.02, ha = (v) => FF + v;
  // drawn size = pipe plus its 9 mm insulation sleeve. Three planes in the 16 cm counter-wall: cold A, hot B, wastes W.
  const A = 5.72, B = 5.765, W = 5.815, my = ha(1), hy = ha(1.08), wall = COUNTER.x0 - 0.03, w = WATER;
  // Cold and hot of basin and shower run side by side and never cross: the first to turn is the first to arrive.
  const cold = [
    [[A, 5.44, my], [A, 5.44, ha(w.washer[2])], [A, 5.3, ha(w.washer[2])], [wall, 5.3, ha(w.washer[2])]],
    [[A, 5.48, my], [A, 5.48, ha(0.6)], [A, 5.41, ha(0.4)], [A, 5.41, c], [4.25, 5.41, c], [4.25, 6.3, c], [4.11, 6.3, c], [4.11, 6.3, ha(w.basin[2])], [4.2, 6.3, ha(w.basin[2])]],
    [[A, 5.52, my], [A, 5.52, ha(0.6)], [A, 5.51, ha(0.4)], [A, 5.51, c], [4.35, 5.51, c], [4.35, 7.45, c], [4.11, 7.45, c], [4.11, 7.45, ha(w.shower[2])], [4.2, 7.45, ha(w.shower[2])]],
    [[A, 5.56, my], [A, 5.56, ha(w.bidet[2])], [A, 6, ha(w.bidet[2])], [wall, 6, ha(w.bidet[2])]],
    [[A, 5.6, my], [A, 5.6, ha(0.86)], [A, 6.34, ha(0.86)], [A, 6.34, ha(w.wc[2])], [A, 6.46, ha(w.wc[2])]],
    [[6.24, 0.62, c2], [7.02, 0.62, c], [7.02, 0.26, c], [7.02, 0.26, ha(w.sink[2])], [7.02, 0.35, ha(w.sink[2])]],
  ];
  pipes('idrico', 'cold', cold, 0.017, 0x4fb8ff, 0.34, { bend: 0.05, seg: 16, phase: [0.35, 1] });
  const hot = [
    [[B, 5.46, hy], [B, 5.46, ha(0.6)], [B, 5.36, ha(0.4)], [B, 5.36, c], [4.2, 5.36, c], [4.2, 6.2, c], [4.11, 6.2, c], [4.11, 6.2, ha(w.basin[2])], [4.2, 6.2, ha(w.basin[2])]],
    [[B, 5.5, hy], [B, 5.5, ha(0.6)], [B, 5.46, ha(0.4)], [B, 5.46, c], [4.3, 5.46, c], [4.3, 7.3, c], [4.11, 7.3, c], [4.11, 7.3, ha(w.shower[2])], [4.2, 7.3, ha(w.shower[2])]],
    [[B, 5.54, hy], [B, 5.54, ha(0.28)], [B, 6.1, ha(0.28)], [B, 6.1, ha(w.bidet[2])], [wall, 6.1, ha(w.bidet[2])]],
    [[6.08, 0.5, 0.058], [7.17, 0.5, 0.058], [7.17, 0.26, 0.058], [7.17, 0.26, ha(w.sink[2])], [7.17, 0.35, ha(w.sink[2])]], // rides over the boiler feed
  ];
  pipes('idrico', 'hot', hot, 0.017, 0xff5a4a, 0.42, { bend: 0.05, seg: 16, phase: [0.35, 1] });
  // Ø26 cold main from the riser to the manifold, Ø20 on to the boiler and back
  pipes('idrico', 'main', [
    [[5.53, 7.68, -0.7], [5.53, 7.68, ha(1.15)], [5.53, 7.5, ha(1.15)], [5.77, 7.5, ha(1.15)], [5.77, 5.92, ha(1.15)], [A, 5.74, my], [A, 5.42, my]],
  ], 0.022, 0x2f8fe0, 0.4, { bend: 0.06, seg: 16, net: 'cold', phase: [0, 0.4] });
  pipes('idrico', 'feed', [[[A, 5.42, my], [A, 5.16, my], [5.66, 5.16, my], [5.66, 5.16, c2], [5.4, 4.9, c2], [5.4, 0.62, c2], [6.24, 0.62, c2], [6.24, 0.26, c2], [6.24, 0.26, ha(1.4)]]], 0.019, 0x2f8fe0, 0.4, { bend: 0.05, seg: 16, net: 'cold', phase: [0.3, 1] });
  pipes('idrico', 'hmain', [[[6.08, 0.26, ha(1.4)], [6.08, 0.26, c2], [6.08, 0.5, c2], [5.32, 0.5, c2], [5.32, 4.9, c2], [5.56, 5.16, c2], [5.56, 5.16, hy], [B, 5.16, hy], [B, 5.42, hy]]], 0.019, 0xe2342a, 0.46, { bend: 0.05, seg: 16, net: 'hot', phase: [0, 0.5] });
  // manifold 5 + 3: two bars, one valve per line, inspectable box 27 x 19 x 8 cm (Caleffi 01371)
  const barZ = (x, y) => { const g = new CylinderGeometry(0.02, 0.02, 0.21, 18); g.rotateX(Math.PI / 2); g.translate(x - CX, y, 5.52 - CZ); return g; };
  const brass = gate('idrico'); add('idrico', merge([barZ(A, my), barZ(B, hy)]), brass);
  add('idrico', merge([5.44, 5.48, 5.52, 5.56, 5.6].map((z) => wheel(A - 0.028, z, my, 0.013, 'x')).concat([5.46, 5.5, 5.54].map((z) => wheel(A - 0.012, z, hy, 0.013, 'x')))), mat('idrico', 'knob', { color: 0xf1ede5, roughness: 0.5 }));
  const bx0 = 5.703, by = ha(0.93); add('idrico', merge([box(bx0 + 0.076, 5.39, 0.004, 0.27, 0.19, by), box(bx0, 5.39, 0.08, 0.006, 0.19, by), box(bx0, 5.654, 0.08, 0.006, 0.19, by), box(bx0, 5.39, 0.08, 0.27, 0.006, by), box(bx0, 5.39, 0.08, 0.27, 0.006, by + 0.184)]), mat('idrico', 'case', { color: 0xdfe3e6, roughness: 0.6, transparent: true, opacity: 0.35, side: 2 }), { cast: false });
  add('idrico', merge([wheel(5.53, 7.63, ha(0.5), 0.045), cyl(5.53, 7.68, 0.032, 0.09, ha(0.46))]), brass); // main shut-off
  // wastes: Ø110 WC and stacks, Ø50 bidet, washer, shower and sink, Ø40 basin, Ø75 secondary vent; every branch falls to its stack
  const pvc = mat('idrico', 'pvc', { color: 0xb9b3a6, roughness: 0.45 }), pvcV = mat('idrico', 'vent', { color: 0x7e8a78, roughness: 0.5 });
  const [sx, sz] = STACK, [kx, kz] = KSTACK, tall = FF + H.room + 0.9;
  add('idrico', merge([
    pipe('waste', 'washer', [[wall, 5.25, ha(0.6)], [W, 5.25, ha(0.6)], [W, 5.25, ha(0.115)], [W, 7.45, ha(0.08)], [sx, sz, ha(0.05)]], 0.025),
    pipe('waste', 'bidet', [[wall, 6.05, ha(0.12)], [W - 0.02, 6.05, ha(0.118)], [W, 6.2, ha(0.1)]], 0.025),
    pipe('waste', 'shower', [[4.74, 7.55, FF], [4.74, 7.55, 0.047], [5.55, 7.55, 0.037], [5.66, 7.57, 0.035], [sx, sz, 0.031]], 0.025),
    pipe('waste', 'basin', [[4.11, 6.25, ha(0.5)], [4.11, 6.25, 0.061], [4.5, 6.25, 0.057], [5.4, 7.4, 0.042], [5.5, 7.55, 0.039]], 0.02),
    pipe('waste', 'sink', [[7.3, 0.42, ha(0.45)], [7.3, 0.42, 0.067], [9.2, 0.42, 0.037], [kx, kz, 0.032]], 0.025),
    pipe('waste', 'wc', [[wall, 6.62, ha(0.23)], [5.77, 6.62, ha(0.23)], [5.77, 7.45, ha(0.205)], [sx, sz, ha(0.17)]], 0.055, 0.1),
    riser('waste', 'stack', sx, sz, 0.055, tall, -0.9), riser('waste', 'kstack', kx, kz, 0.055, tall, -0.9),
    ...[0.45, 1.45, 2.6].map((y) => cyl(sx, sz, 0.066, 0.09, y)), ...[0.12, 1.45, 2.6].map((y) => cyl(kx, kz, 0.066, 0.09, y)),
    box(5.735, 6.4, 0.09, 0.44, 0.7, ha(0.4), 0.02), // concealed cistern, 9 cm
  ]), pvc);
  add('idrico', merge([riser('waste', 'vent', 5.64, 7.68, 0.0375, tall, -0.9), pipe('waste', 'ventlink', [[5.64, 7.68, 2.3], [5.7, 7.675, 2.2], [sx, sz, 2.12]], 0.0375, 0.04)]), pvcV);
  // condensing boiler; its flue runs up to the roof, never out of the facade
  add('idrico', box(5.96, 0.31, 0.42, 0.33, 0.72, ha(1.42), 0.03), mat('idrico', 'boiler', { color: 0xf1ede5, roughness: 0.4 })); add('idrico', merge([cyl(6.17, 0.46, 0.04, 0.2, ha(2.12)), cyl(6.17, 0.46, 0.04, 1.25, ha(2.3))]), pvc);

  /* ================= electrical ================= */
  L.layer('elettrico', 0); const f = 0.053, f2 = 0.0875, bx = BOARD[0], bz = BOARD[1], up = FF + 2.712, low = FF + H.low; // two levels inside the fill, above the water pipes
  const runs = {
    giorno: [[[bx, bz, ha(1.4)], [bx, bz, f], [9.6, 3.84, f], [0.36, 3.84, f], [0.36, 0.36, f], [5.6, 0.36, f]]],
    cucina: [[[bx, bz - 0.05, ha(1.4)], [bx, bz - 0.05, f2], [9.52, 0.75, f2], [9.2, 0.36, f2], [6.15, 0.36, f2]]],
    notte: [[[bx, bz + 0.05, ha(1.4)], [bx, bz + 0.05, f2], [9.52, 3.7, f2], [5.3, 3.7, f2], [5.3, 4.62, f2], [3.98, 4.62, f2], [3.98, 7.68, f2], [0.36, 7.68, f2], [0.36, 4.95, f2]], [[5.3, 4.62, f2], [6.02, 4.62, f2], [6.02, 7.68, f2], [9.64, 7.68, f2], [9.64, 4.95, f2]], [[5.3, 4.62, f2], [5.3, 5.2, f2], [4.1, 5.26, f2], [4.1, 5.5, f2]], [[5.3, 5.05, f2], [5.76, 5.08, f2]], [[5.3, 5.2, f2], [5.35, 5.2, f2]]],
    luci: [[[bx, bz + 0.1, ha(1.8)], [bx, bz + 0.1, up], [9, 2.25, up], [9, 3.05, up]], [[9, 2.25, up], [6.6, 2.25, up], [5, 2.25, up], [2.2, 2.25, up], [2.2, 2.1, up]], [[5, 2.25, up], [5, 6.25, up], [4.11, 6.25, up], [4.11, 6.25, ha(WALL_LIGHT[2])]], [[2.2, 2.25, up], [2.2, 5.9, up]], [[7.8, 2.25, up], [7.8, 5.9, up]], [[5, 6.25, up], [5, 6.25, low]], [[5, 4.6, up], [5.8, 4.6, up], [5.8, 4.6, low + 0.015], [5.8, 4.3, low + 0.015], [5, 4.3, low + 0.015]]],
  };
  // shutter motors, alarm sensor and control panel hang on the ceiling runs
  runs.luci.push([[2.2, 5.9, up], [2.2, 7.9, up], [2.2, 7.9, ha(2.5)]], [[7.8, 5.9, up], [7.8, 7.9, up], [7.8, 7.9, ha(2.5)]], [[2, 2.25, up], [2, 0.15, up], [2, 0.15, ha(2.5)]], [[4.6, 2.25, up], [4.6, 0.34, up], [4.6, 0.34, ha(2.42)]], [[9.73, 2.42, up], [9.73, 3.7, up], [9.73, 3.7, ha(1.5)]]);
  const near = { giorno: 'giorno', ingresso: 'giorno', cucina: 'cucina', cam1: 'notte', cam2: 'notte', dis: 'notte', bagno: 'notte' };
  const wallIn = ([x, z]) => [x <= 0.31 ? 0.27 : x >= 9.69 ? 9.73 : x, z <= 0.31 ? 0.27 : z >= 7.74 ? 7.78 : z];
  Object.entries(SOCKETS).forEach(([k, r]) => r.p.forEach((p) => { const [x, z] = wallIn(p); runs[near[k]].push([[x, z, near[k] === 'giorno' ? f : f2], [x, z, ha(p[2])]]); }));
  SWITCHES.forEach((p) => { const [x, z] = wallIn(p); runs.luci.push([[x, z, up], [x, z, ha(1)]]); });
  // each switch drop joins the nearest ceiling run
  runs.luci.push([[9.73, 2.42, up], [9, 2.42, up]], [[5.75, 3.9, up], [5, 3.9, up]], [[4.05, 5.05, up], [2.2, 5.05, up]], [[5.95, 5.05, up], [7.8, 5.05, up]], [[5.76, 5.1, up], [5, 5.1, up]]);
  CIRCUITS.forEach((q) => pipes('elettrico', q.id, runs[q.id], 0.0125, q.color, 0.55, { bend: 0.07, seg: 10, sides: 8, glow: 1.5, base: '#7a7a7a', draw: 0.021 }));
  const plates = [], boxes = [], face = mat('elettrico', 'plate', { color: 0xf7f3ea, roughness: 0.4 });
  const plate = ([x, z, y]) => { const X = [0.3, 4.05, 4.15, 5.85, 5.95, 9.7].some((v) => Math.abs(v - x) < 0.01) && !([0.3, 3.9, 4, 7.75, 5.1, 5.2].some((v) => Math.abs(v - z) < 0.01)); const g = X ? box(x - 0.007, z - 0.06, 0.014, 0.12, 0.08, ha(y) - 0.04, 0.005) : box(x - 0.06, z - 0.007, 0.12, 0.014, 0.08, ha(y) - 0.04, 0.005); plates.push(g); };
  Object.values(SOCKETS).forEach((r) => r.p.forEach(plate)); SWITCHES.forEach((p) => plate([p[0], p[1], 1])); add('elettrico', merge(plates), face);
  [[5.3, 3.88], [3.98, 4.98], [6.02, 4.98], [9.62, 3.86], [0.34, 3.86]].forEach(([x, z]) => boxes.push(box(x - 0.08, z - 0.03, 0.16, 0.06, 0.1, ha(0.24), 0.008))); add('elettrico', merge(boxes), mat('elettrico', 'jb', { color: 0xd9d4c8, roughness: 0.6 }));
  add('elettrico', merge([...LIGHTS.map(([x, z, s]) => cyl(x, z, 0.06, 0.03, (s ? low : FF + H.room) - 0.03)), box(4.16, 6.05, 0.03, 0.4, 0.04, ha(WALL_LIGHT[2]))]), mat('elettrico', 'lamp', { color: 0xfff2cf, emissive: 0xffdf9a, emissiveIntensity: 1.4 }));
  // consumer unit: box, two rows of modules, main switch and two residual current devices picked out
  add('elettrico', box(9.69, 1.93, 0.07, 0.46, 0.42, ha(1.38), 0.01), mat('elettrico', 'board', { color: 0xe9e6df, roughness: 0.5 })); const mods = [], hi = []; for (let r = 0; r < 2; r++) for (let i = 0; i < 10; i++) (r === 1 && [0, 1, 4, 5, 7, 8].includes(i) ? hi : mods).push(box(9.672, 1.965 + i * 0.039, 0.02, 0.034, 0.09, ha(1.45 + r * 0.17), 0.003));
  add('elettrico', merge(mods), mat('elettrico', 'mod', { color: 0xb9b6ae, roughness: 0.5 })); add('elettrico', merge(hi), mat('elettrico', 'rcd', { color: 0xe2343b, roughness: 0.5 }));

  const slat = mat('elettrico', 'slat', { color: 0xd9dde0, roughness: 0.45, metalness: 0.25 }), top = { value: FF + 2.3 };
  slat.onBeforeCompile = (s) => { // whatever goes above the lintel is rolled up in its box
    s.uniforms.uTop = top; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vY;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvY = (modelMatrix * vec4(position, 1.)).y;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uTop; varying float vY;').replace('#include <color_fragment>', '#include <color_fragment>\nif (vY > uTop) discard;');
  };
  L.shutters = [[WALLS[1].op[0], 7.93], [WALLS[1].op[2], 7.93], [WALLS[0].op[0], 0.1]].map(([[p, q, , sill, head], z], i) => {
    const g = new Group(), n = Math.round((head - sill) / 0.055); L.map.elettrico.group.add(g);
    add('elettrico', merge(Array.from({ length: n }, (_, k) => box(p + 0.03, z, q - p - 0.06, 0.018, 0.046, ha(sill) + k * 0.055, 0.006))), slat, { cast: false, parent: g });
    const roll = new CylinderGeometry(0.085, 0.085, q - p - 0.04, 24); roll.rotateZ(Math.PI / 2); roll.translate((p + q) / 2 - CX, ha(head + 0.12), z + 0.01 - CZ); add('elettrico', roll, slat2(), { cast: false }); return { g, run: head - sill, i };
  });
  function slat2() { return mat('elettrico', 'roll', { color: 0xaeb4ba, roughness: 0.4, metalness: 0.5 }); }
  add('elettrico', merge([box(4.55, 0.3, 0.1, 0.09, 0.15, ha(2.3), 0.02)]), face, { cast: false });
  const beam = new ConeGeometry(1.5, 3.4, 40, 1, true); beam.translate(0, -1.7, 0); beam.rotateX(-0.95); beam.translate(4.6 - CX, ha(2.36), 0.4 - CZ);
  add('elettrico', beam, mat('elettrico', 'beam', { color: 0xff4038, emissive: 0xff2a20, emissiveIntensity: 0.5, transparent: true, opacity: 0.1, depthWrite: false, side: 2 }), { cast: false, receive: false });
  add('elettrico', box(9.684, 3.58, 0.016, 0.26, 0.18, ha(1.42), 0.006), mat('elettrico', 'panel', { color: 0x141416, roughness: 0.3 }), { cast: false });
  add('elettrico', merge([0, 1, 2].flatMap((k) => [0, 1].map((r) => box(9.679, 3.605 + k * 0.073, 0.006, 0.058, 0.058, ha(1.45) + r * 0.07, 0.002)))), mat('elettrico', 'screen', { color: 0x7fd4ff, emissive: 0x4fb8ff, emissiveIntensity: 1.6 }), { cast: false });

  /* ================= ducted air conditioning in the 2.40 m ceiling of hall and bathroom ================= */
  L.layer('clima', 0); const cy = FF + H.low, m = cy + 0.15; const zinc = mat('clima', 'z', { color: 0xc9ced4, roughness: 0.34, metalness: 0.7 }), foil = mat('clima', 'foil', { color: 0xdfe3e8, roughness: 0.42, metalness: 0.55 }), unit = mat('clima', 'unit', { color: 0xeeebe4, roughness: 0.5 }), grille = mat('clima', 'gr', { color: 0xbfeaff, emissive: 0x7fd4ff, emissiveIntensity: 0.75, roughness: 0.4 }), ret = mat('clima', 'ret', { color: 0xffd9a8, emissive: 0xffb45e, emissiveIntensity: 0.5, roughness: 0.4 });
  // the unit hangs above the hall: supply plenum towards the living room, return from below through the ceiling grille
  add('clima', box(4.4, 4.5, 1.2, 0.56, 0.245, cy + 0.03, 0.02), unit); add('clima', merge([box(4.35, 4.1, 1.3, 0.4, 0.22, cy + 0.04, 0.015), box(4.5, 4.58, 1, 0.4, 0.03, cy)]), zinc);
  const ribs = [], flex = (n, p) => add('clima', tube(log('duct', n, p, 0.075, 0.1), 0.075, { bend: 0.1, seg: 26, sides: 16 }), foil); // insulated ducts, one per bedroom
  flex('cam1', [[4.36, 4.3, m], [4.24, 4.3, m], [4.13, 4.3, m]]); flex('cam2', [[5.64, 4.3, m], [5.76, 4.3, m], [5.87, 4.3, m]]);
  add('clima', merge([box(4.35, 3.98, 0.55, 0.14, 0.18, cy + 0.06), box(5.1, 3.98, 0.55, 0.14, 0.18, cy + 0.06), box(4.02, 4.05, 0.12, 0.5, 0.18, cy + 0.06), box(5.86, 4.05, 0.12, 0.5, 0.18, cy + 0.06)]), zinc);
  const slats = (n, fn) => { for (let i = 0; i < n; i++) ribs.push(fn(i)); }; [4.35, 5.1].forEach((x) => slats(5, (i) => box(x, 3.885, 0.55, 0.02, 0.014, cy + 0.085 + i * 0.03))); [4.035, 5.945].forEach((x) => slats(5, (i) => box(x, 4.05, 0.02, 0.5, 0.014, cy + 0.085 + i * 0.03))); add('clima', merge(ribs), grille, { cast: false });
  add('clima', merge(Array.from({ length: 11 }, (_, i) => box(4.5, 4.59 + i * 0.035, 1, 0.018, 0.012, cy - 0.02))), ret, { cast: false });
  add('clima', box(4.15, 4, 1.7, 3.75, 0.0125, cy - 0.0125), mat('clima', 'gyp', { color: 0xf3efe8, transparent: true, opacity: 0.16, depthWrite: false, roughness: 1 }), { cast: false, receive: false });
  // insulated copper pair to the outdoor unit, condensate to the stack through a trap
  pipes('clima', 'cu', [[[5.6, 4.86, cy + 0.2], [5.7, 4.92, cy + 0.2], [5.7, 5.3, cy + 0.2], [5.46, 5.55, cy + 0.2], [5.46, 8.12, cy + 0.2], [5.46, 8.12, ha(0.62)], [5.98, 8.2, ha(0.5)]], [[5.6, 4.8, cy + 0.14], [5.66, 4.86, cy + 0.14], [5.66, 5.28, cy + 0.14], [5.42, 5.53, cy + 0.14], [5.42, 8.12, cy + 0.14], [5.42, 8.12, ha(0.54)], [5.98, 8.2, ha(0.42)]]], 0.018, 0xe08a4a, 0.3, { bend: 0.08, phase: [0, 1] });
  pipes('clima', 'cond', [[[5.3, 5.05, cy + 0.07], [5.3, 5.5, cy + 0.066], [5.58, 5.8, cy + 0.062], [5.58, 7.5, cy + 0.045], [5.58, 7.5, cy - 0.12], [5.66, 7.5, cy - 0.12], [5.66, 7.5, cy - 0.03], [STACK[0], STACK[1], cy - 0.06]]], 0.014, 0x7fd4ff, 0.25, { bend: 0.035, seg: 30, phase: [0, 1] });
  add('clima', box(5.95, 8.12, 0.8, 0.3, 0.55, ha(0.25), 0.03), unit); const fan = []; for (let r = 1; r < 5; r++) { const g = new TorusGeometry(0.048 * r, 0.006, 6, 34); g.translate(6.28 - CX, ha(0.525), 8.425 - CZ); fan.push(g); } add('clima', merge(fan), mat('clima', 'fan', { color: 0x3a3a3e, roughness: 0.5 })); add('clima', merge([box(6.0, 8.05, 0.04, 0.38, 0.03, ha(0.21)), box(6.66, 8.05, 0.04, 0.38, 0.03, ha(0.21))]), mat('clima', 'br', { color: 0x55585c, roughness: 0.5, metalness: 0.6 }));
}
