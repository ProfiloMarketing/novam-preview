// Building kit of the 3D flat: layers, materials, boxes, pipes. Plan coordinates in metres (see plan.js), y up.
import {
  BoxGeometry, BufferGeometry, CanvasTexture, CurvePath, EdgesGeometry, Float32BufferAttribute, Group, LineBasicMaterial, LineCurve3, LineSegments, Mesh,
  MeshStandardMaterial, QuadraticBezierCurve3, RepeatWrapping, SRGBColorSpace, TubeGeometry, Vector3,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { OUT } from './plan.js';

export const CX = OUT.w / 2, CZ = OUT.d / 2;
export const V = (x, y, z) => new Vector3(x - CX, y, z - CZ);
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (t) => t * t * (3 - 2 * t);
export const rnd = (() => { let s = 7; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; })();

export const canvasTex = (w, h, draw, rx = 1, ry = 1) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new CanvasTexture(c); t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(rx, ry); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t;
};
export const merge = (gs) => mergeGeometries(gs.map((g) => (g.index ? g.toNonIndexed() : g)));
// Box from its corner (x, z), plan size, height, base height, corner radius.
export const box = (x, z, w, d, h, y = 0, r = 0) => {
  const g = r ? new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01)) : new BoxGeometry(w, h, d);
  g.translate(x + w / 2 - CX, y + h / 2, z + d / 2 - CZ); return g;
};
export const uvPlan = (g, s) => { const p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / s, p.getZ(i) / s); return g; };
export const edges = (gs) => { const pos = gs.flatMap((g) => [...new EdgesGeometry(g).attributes.position.array]); const b = new BufferGeometry(); b.setAttribute('position', new Float32BufferAttribute(pos, 3)); return b; };

const LIT = new Set(['idrico', 'elettrico', 'clima']); // drawn after the glass house, at full colour
export class Layers {
  constructor(root) { this.root = root; this.map = {}; this.growing = []; }
  layer(name, y = 0) { const g = new Group(); g.position.y = y; this.root.add(g); return (this.map[name] = { name, group: g, y, o: 1, mats: new Map(), meshes: [] }); }
  mat(l, key, p, Cls = MeshStandardMaterial) { const L = this.map[l]; if (!L.mats.has(key)) { const m = new Cls(p); m.userData.o = m.opacity; m.userData.dw = m.depthWrite; L.mats.set(key, m); } return L.mats.get(key); }
  add(l, geo, mat, { cast = true, receive = true, parent } = {}) { const m = new Mesh(geo, mat); if (LIT.has(l)) { m.renderOrder = 5; mat.transparent = true; mat.userData.top = true; } m.castShadow = cast; m.receiveShadow = receive; m.userData.cast = cast; (parent || this.map[l].group).add(m); this.map[l].meshes.push(m); return m; }
  lines(l, geo, color, opacity = 1) { const m = this.mat(l, `line${color}${opacity}`, { color, transparent: true, opacity }, LineBasicMaterial); const s = new LineSegments(geo, m); this.map[l].group.add(s); return s; }
  alpha(l, o) {
    const L = this.map[l]; if (Math.abs(L.o - o) < 0.002) return false; L.o = o; L.group.visible = o > 0.01;
    L.mats.forEach((m) => { m.opacity = m.userData.o * o; const tr = !!m.userData.top || m.opacity < 0.995; if (tr !== m.transparent) { m.transparent = tr; m.needsUpdate = true; } m.depthWrite = m.userData.dw && o > 0.7; });
    L.meshes.forEach((m) => { m.castShadow = m.userData.cast && o > 0.7; }); return true;
  }
}

/* ---------- pipes and conduits ---------- */
// pts: [x, z, y] in plan metres; every corner gets a bend of radius r.
export const route = (pts, r = 0.08) => {
  const v = pts.map(([x, z, y]) => V(x, y, z)); const c = new CurvePath(); let from = v[0];
  for (let i = 1; i < v.length - 1; i++) {
    const a = v[i].clone().sub(v[i - 1]), b = v[i + 1].clone().sub(v[i]); const f = Math.min(r, a.length() / 2.1, b.length() / 2.1);
    const p = v[i].clone().sub(a.setLength(f)), q = v[i].clone().add(b.setLength(f)); c.add(new LineCurve3(from, p)); c.add(new QuadraticBezierCurve3(p, v[i].clone(), q)); from = q;
  }
  c.add(new LineCurve3(from, v[v.length - 1])); return c;
};
export const RUNS = []; // { net, name, r, pts, bend }: read by scripts/check-stage.mjs
export const tube = (pts, radius, { bend = 0.08, seg = 14, sides = 10, uv = 2.4 } = {}) => {
  const c = route(pts, bend), len = c.getLength(), g = new TubeGeometry(c, Math.max(16, Math.round(len * seg)), radius, sides);
  const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, (u.getX(i) * len) / uv); return g;
};
// Dim pipe with one bright pulse that slides along it.
export const flowTex = (base = '#5a5a5a') => canvasTex(256, 4, (x, w, h) => {
  const g = x.createLinearGradient(0, 0, w, 0);
  g.addColorStop(0, base); g.addColorStop(0.6, base); g.addColorStop(0.84, '#fff'); g.addColorStop(0.89, base); g.addColorStop(1, base); x.fillStyle = g; x.fillRect(0, 0, w, h);
});
