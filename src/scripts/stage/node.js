// The window installation joint, taken apart: wall, subframe, the three sealing planes of UNI 11673-1 (inner, middle,
// outer), frame, sashes, double glazing. Built on the bedroom window; the parts slide outwards (z) with setNode(e).
import { MeshPhysicalMaterial } from 'three';
import { box, merge } from './kit.js';
import { FF, WALLS } from './plan.js';

export const NODE_PARTS = { muro: 0, controtelaio: 0.62, interno: 1.02, intermedio: 1.27, esterno: 1.52, telaio: 1.98, ante: 2.42, vetri: 2.86, porte: 0 };
export function buildNode(L) {
  const [a, b, , sill, head] = WALLS[1].op[0], y0 = FF + sill, hh = head - sill, zi = 7.75;
  const ring = (o, t, z, d, i = 0) => { const x0 = a + i - o, x1 = b - i + o, yb = y0 + i - o, yt = y0 + hh - i + o; return merge([box(x0, z, x1 - x0, d, t, yb), box(x0, z, x1 - x0, d, t, yt - t), box(x0, z, t, d, yt - yb - 2 * t, yb + t), box(x1 - t, z, t, d, yt - yb - 2 * t, yb + t)]); };
  Object.keys(NODE_PARTS).forEach((k) => L.layer(`n-${k}`, 0)); const M = (k, n, p, C) => L.mat(`n-${k}`, n, p, C), add = (k, g, m, o) => L.add(`n-${k}`, g, m, o);
  // wall in its layers, stepped so each one can be read: plaster, block 8, insulation 6, block 12, render
  const wall = [[0.62, 0.015, 0xe9e3d8], [0.54, 0.08, 0xb4623f], [0.46, 0.06, 0xe6c66a], [0.38, 0.12, 0xb4623f], [0.3, 0.025, 0xd8d2c6]]; let z = zi;
  wall.forEach(([o, d, color], i) => { add('muro', ring(o, o, z, d), M('muro', `w${i}`, { color, roughness: 0.95 })); z += d; });
  const joints = []; for (let k = 0; k < 7; k++) { const y = y0 - 0.38 + k * 0.26; joints.push(box(a - 0.381, zi + 0.156, 0.378, 0.121, 0.012, y), box(b + 0.003, zi + 0.156, 0.378, 0.121, 0.012, y)); } add('muro', merge(joints), M('muro', 'j', { color: 0xd9cdbb, roughness: 1 }), { cast: false });
  add('controtelaio', ring(0, 0.035, zi + 0.1, 0.12, 0.02), M('controtelaio', 'm', { color: 0xc49a63, roughness: 0.7 }));
  // each plane is two rings: wall to subframe (primary joint) and subframe to window (secondary joint)
  const seal2 = (z, d) => merge([ring(0, 0.02, z, d, 0), ring(0, 0.02, z, d, 0.055)]);
  add('interno', seal2(zi + 0.12, 0.02), M('interno', 'm', { color: 0x37b778, roughness: 0.55 })); add('intermedio', seal2(zi + 0.14, 0.045), M('intermedio', 'm', { color: 0xf2c230, roughness: 0.9 })); add('esterno', seal2(zi + 0.185, 0.02), M('esterno', 'm', { color: 0x3a8ee6, roughness: 0.55 }));
  const wood = { color: 0xb07c4c, roughness: 0.6 }, alu = { color: 0x4a4d52, roughness: 0.38, metalness: 0.6 }, seal = { color: 0x1e1e20, roughness: 0.8 }; add('telaio', merge([ring(0, 0.055, zi + 0.12, 0.05, 0.075), ring(0, 0.03, zi + 0.12, 0.03, 0.117)]), M('telaio', 'm', wood)); add('telaio', ring(0, 0.055, zi + 0.17, 0.025, 0.075), M('telaio', 'a', alu)); add('telaio', ring(0, 0.008, zi + 0.15, 0.01, 0.139), M('telaio', 's', seal), { cast: false });
  const mid = (a + b) / 2, yb = y0 + 0.117, yh = hh - 0.234; const sash = (x0, x1, z, d) => merge([box(x0, z, x1 - x0, d, 0.07, yb), box(x0, z, x1 - x0, d, 0.07, yb + yh - 0.07), box(x0, z, 0.07, d, yh - 0.14, yb + 0.07), box(x1 - 0.07, z, 0.07, d, yh - 0.14, yb + 0.07)]);
  const S = [[a + 0.117, mid - 0.003], [mid + 0.003, b - 0.117]]; add('ante', merge(S.map(([p, q]) => sash(p, q, zi + 0.12, 0.052))), M('ante', 'm', wood)); add('ante', merge(S.map(([p, q]) => sash(p, q, zi + 0.172, 0.026))), M('ante', 'a', alu)); add('ante', merge([box(mid + 0.03, zi + 0.08, 0.02, 0.04, 0.03, yb + yh / 2), box(mid + 0.03, zi + 0.07, 0.02, 0.018, 0.12, yb + yh / 2 - 0.1)]), M('ante', 'h', { color: 0xb9bdc2, roughness: 0.3, metalness: 0.8 }));
  const g = M('vetri', 'g', { color: 0xbfe3f0, roughness: 0.05, transparent: true, opacity: 0.3, depthWrite: false }, MeshPhysicalMaterial), sp = M('vetri', 's', { color: 0x2b2b2e, roughness: 0.6 }), panes = [], spacers = [];
  S.forEach(([p, q]) => { const x0 = p + 0.055, w = q - p - 0.11, y = yb + 0.055, h = yh - 0.11; panes.push(box(x0, zi + 0.135, w, 0.004, h, y), box(x0, zi + 0.155, w, 0.004, h, y)); spacers.push(box(x0, zi + 0.139, w, 0.016, 0.012, y), box(x0, zi + 0.139, w, 0.016, 0.012, y + h - 0.012), box(x0, zi + 0.139, 0.012, 0.016, h, y), box(x0 + w - 0.012, zi + 0.139, 0.012, 0.016, h, y)); });
  // interior door with a glass insert and armoured entrance door with electronic lock and viewer, standing free
  const door = (x, z, w, h, skin, extra) => { const F = FF, dark = M('porte', 'd', { color: 0x26262a, roughness: 0.45, metalness: 0.4 }); add('porte', merge([box(x - 0.08, z, 0.08, 0.14, h + 0.08, F), box(x + w, z, 0.08, 0.14, h + 0.08, F), box(x, z, w, 0.14, 0.08, F + h)]), extra.frame || dark); extra.leaf(x, z + 0.05, w, h, F, skin, dark); };
  door(6.75, 8.3, 0.9, 2.1, M('porte', 'l', { color: 0xf2eee6, roughness: 0.35 }), { frame: M('porte', 'lf', { color: 0xf2eee6, roughness: 0.4 }), leaf: (x, z, w, h, F, skin, dark) => {
    add('porte', merge([box(x, z, 0.3, 0.05, h, F), box(x + 0.62, z, w - 0.62, 0.05, h, F), box(x + 0.3, z, 0.32, 0.05, 0.22, F), box(x + 0.3, z, 0.32, 0.05, 0.22, F + h - 0.22)]), skin); add('porte', box(x + 0.3, z + 0.02, 0.32, 0.012, h - 0.44, F + 0.22), M('porte', 'g', { color: 0xcfe9f2, roughness: 0.25, transparent: true, opacity: 0.45, depthWrite: false }, MeshPhysicalMaterial), { cast: false });
    add('porte', merge([box(x + 0.79, z + 0.05, 0.03, 0.05, 0.03, F + 1.02), box(x + 0.7, z + 0.09, 0.12, 0.02, 0.025, F + 1.02)]), dark); } });
  door(8.35, 8.3, 0.95, 2.15, M('porte', 'b', { color: 0x7a4a2c, roughness: 0.55 }), { leaf: (x, z, w, h, F, skin, dark) => {
    add('porte', merge([0, 1, 2, 3, 4].map((k) => box(x + 0.004, z, w - 0.008, 0.09, h / 5 - 0.012, F + (k * h) / 5))), skin); add('porte', box(x, z - 0.01, w, 0.09, h, F), dark);
    add('porte', merge([box(x + w - 0.13, z + 0.09, 0.05, 0.06, 0.62, F + 0.8, 0.01), box(x + w - 0.2, z + 0.09, 0.14, 0.014, 0.2, F + 1.5, 0.004)]), M('porte', 's', { color: 0xc3c7cc, roughness: 0.28, metalness: 0.8 }));
    add('porte', merge([box(x + w - 0.185, z + 0.102, 0.11, 0.006, 0.12, F + 1.56), box(x + w / 2 - 0.05, z + 0.09, 0.1, 0.008, 0.07, F + 1.6)]), M('porte', 'k', { color: 0x7fd4ff, emissive: 0x4fb8ff, emissiveIntensity: 1.8 }), { cast: false }); } });
  add('vetri', merge(panes), g, { cast: false, receive: false }); add('vetri', merge(spacers), sp);
}
export const setNode = (L, e) => Object.entries(NODE_PARTS).forEach(([k, z]) => { L.map[`n-${k}`].group.position.z = z * e; });
