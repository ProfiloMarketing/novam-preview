// The project sheet the model grows from: a 1:50 plan drawn line by line, with dimensions, room names and a table of
// areas computed from plan.js. The ink is real geometry placed exactly under the model's walls.
import { BufferAttribute, BufferGeometry, Color, Mesh, MeshBasicMaterial, PlaneGeometry, ShaderMaterial, SRGBColorSpace, CanvasTexture } from 'three';
import { CX, CZ } from './kit.js';
import { COUNTER, GROSS, KSTACK, NET, OUT, ROOMS, SHAFT, SHOWER, SLIDE, WALLS } from './plan.js';

export const SHEET = { x0: -2.1, x1: 14.6, z0: -1.75, z1: 10.06 }; // same proportions as an A-size sheet
const n1 = (v, d = 1) => v.toLocaleString('it-IT', { minimumFractionDigits: d, maximumFractionDigits: d });

function strokes() { // [x1, z1, x2, z2, width, start 0-1, end 0-1, red]
  const L = []; const add = (x1, z1, x2, z2, w, t0, t1, red = 0) => L.push([x1, z1, x2, z2, w, t0, t1, red]);
  const S = SHEET, m = 0.28;
  // frame
  [[S.x0 + m, S.z0 + m, S.x1 - m, S.z0 + m], [S.x1 - m, S.z0 + m, S.x1 - m, S.z1 - m], [S.x1 - m, S.z1 - m, S.x0 + m, S.z1 - m], [S.x0 + m, S.z1 - m, S.x0 + m, S.z0 + m]].forEach(([a, b, c, d]) => add(a, b, c, d, 0.022, 0, 0.18));
  // walls: outlines, jambs and 45 degree section hatch
  WALLS.forEach((w, k) => {
    const t = 0.08 + k * 0.035, X = w.ax === 'x'; let cur = w.a;
    const solid = (p, q) => {
      if (q - p < 0.02) return; const P = (u, v) => (X ? [u, v] : [v, u]); const ln = (u1, v1, u2, v2, wd, a, b) => { const [x1, z1] = P(u1, v1), [x2, z2] = P(u2, v2); add(x1, z1, x2, z2, wd, a, b); };
      ln(p, w.c0, q, w.c0, 0.034, t, t + 0.22); ln(p, w.c1, q, w.c1, 0.034, t, t + 0.22); ln(p, w.c0, p, w.c1, 0.034, t, t + 0.1); ln(q, w.c0, q, w.c1, 0.034, t + 0.15, t + 0.22);
      const th = w.c1 - w.c0; for (let u = p + 0.04; u < q; u += w.ext ? 0.13 : 0.075) { const e = Math.min(th, q - u); ln(u, w.c1, u + e, w.c1 - e, 0.012, t + 0.2, t + 0.38); }
    };
    w.op.forEach(([p, q, type]) => {
      solid(cur, p); cur = q; const mid = (w.c0 + w.c1) / 2, P = (u, v) => (X ? [u, v] : [v, u]), ln = (u1, v1, u2, v2, wd = 0.014) => { const [x1, z1] = P(u1, v1), [x2, z2] = P(u2, v2); add(x1, z1, x2, z2, wd, 0.42, 0.6); };
      if (type === 'win' || type === 'pf') { ln(p, w.c0, q, w.c0); ln(p, w.c1, q, w.c1); ln(p, mid - 0.03, q, mid - 0.03); ln(p, mid + 0.03, q, mid + 0.03); }
      if (type === 'slide') { ln(p, w.c0, q, w.c0); ln(p, w.c1, q, w.c1); ln(q, w.c0 - 0.05, q + SLIDE, w.c0 - 0.05, 0.024); }
      if (type === 'door' || type === 'entry') { // leaf and swing arc
        const r = q - p, dir = w.c0 > 5 ? 1 : -1, s = type === 'entry' ? -1 : dir; ln(p, mid, p, mid + s * r); let a = [q, mid]; for (let i = 1; i <= 12; i++) { const f = (i / 12) * Math.PI / 2, b = [p + r * Math.cos(f), mid + s * r * Math.sin(f)]; ln(a[0], a[1], b[0], b[1], 0.01); a = b; }
      }
    });
    solid(cur, w.b);
  });
  // fixtures
  const rect = (x, z, w, d, wd = 0.014) => { add(x, z, x + w, z, wd, 0.5, 0.68); add(x + w, z, x + w, z + d, wd, 0.5, 0.68); add(x + w, z + d, x, z + d, wd, 0.5, 0.68); add(x, z + d, x, z, wd, 0.5, 0.68); };
  rect(SHOWER.x0, SHOWER.z0, 1.2, 0.75); add(4.15, 7, 5.35, 7.75, 0.008, 0.6, 0.72); add(5.35, 7, 4.15, 7.75, 0.008, 0.6, 0.72);
  rect(4.17, 5.85, 0.42, 0.8); rect(5.17, 6.44, 0.52, 0.36); rect(5.17, 5.87, 0.52, 0.36); rect(5.09, 5.22, 0.6, 0.6); [COUNTER, SHAFT].forEach((q) => rect(q.x0, q.z0, q.x1 - q.x0, q.z1 - q.z0, 0.02)); rect(KSTACK[0] - 0.14, KSTACK[1] - 0.14, 0.28, 0.28, 0.02);
  rect(5.95, 0.32, 2.85, 0.6); rect(6.8, 0.42, 0.6, 0.4); rect(8.05, 0.42, 0.56, 0.42); rect(8.82, 0.32, 0.6, 0.62); rect(6.35, 1.95, 1.8, 0.8); rect(4.6, 1.45, 0.9, 1.8); rect(0.75, 2.75, 2.5, 0.92); rect(1.45, 1.6, 1.1, 0.6);
  rect(0.35, 5.2, 2, 1.6); rect(7.65, 5.2, 2, 1.6); rect(0.35, 4.03, 2.7, 0.6); rect(6.95, 4.03, 2.7, 0.6);
  // dimension chains, in red
  const chain = (stops, at, X) => { const a = stops[0], b = stops[stops.length - 1]; const ln = (u1, v1, u2, v2, wd) => (X ? add(u1, v1, u2, v2, wd, 0.62, 0.86, 1) : add(v1, u1, v2, u2, wd, 0.62, 0.86, 1)); ln(a - 0.15, at, b + 0.15, at, 0.014); stops.forEach((s) => { ln(s - 0.07, at + 0.07, s + 0.07, at - 0.07, 0.024); ln(s, at - 0.16, s, at + 0.16, 0.01); }); };
  chain([0, 1.2, 2.8, 6.4, 7.8, 10], -0.62, true); chain([0, 10], -1.05, true); chain([0, 0.3, 3.9, 4, 7.75, 8.05], -0.62, false); chain([0, 8.05], -1.05, false);
  chain([0.3, 4.05, 4.15, 5.85, 5.95, 9.7], 8.6, true);
  // title block and table
  const tx = 11.0, tw = S.x1 - m; [[tx, S.z0 + m, tx, S.z1 - m], [tx, 5.72, tw, 5.72], [tx, 8.05, tw, 8.05]].forEach(([a, b, c, d]) => add(a, b, c, d, 0.018, 0.1, 0.3));
  for (let i = 0; i <= ROOMS.length + 2; i++) add(tx + 0.25, 0.1 + i * 0.52, tw - 0.25, 0.1 + i * 0.52, 0.01, 0.6, 0.85);
  return L;
}

export function createSheet(root) {
  const L = strokes(), n = L.length, pos = new Float32Array(n * 12), meta = new Float32Array(n * 16), idx = new Uint32Array(n * 6);
  L.forEach(([x1, z1, x2, z2, w, t0, t1, red], i) => {
    const dx = x2 - x1, dz = z2 - z1, l = Math.hypot(dx, dz) || 1, nx = (-dz / l) * w / 2, nz = (dx / l) * w / 2, ex = (dx / l) * w / 2, ez = (dz / l) * w / 2;
    [[x1 - ex + nx, z1 - ez + nz, 0], [x1 - ex - nx, z1 - ez - nz, 0], [x2 + ex + nx, z2 + ez + nz, 1], [x2 + ex - nx, z2 + ez - nz, 1]].forEach(([x, z, u], k) => { pos.set([x - CX, 0.004, z - CZ], (i * 4 + k) * 3); meta.set([u, t0, t1, red], (i * 4 + k) * 4); });
    idx.set([0, 2, 1, 1, 2, 3].map((v) => v + i * 4), i * 6);
  });
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(pos, 3)); g.setAttribute('meta', new BufferAttribute(meta, 4)); g.setIndex(new BufferAttribute(idx, 1));
  const ink = new ShaderMaterial({
    transparent: true, depthWrite: false, side: 2,
    uniforms: { uP: { value: 0 }, uInk: { value: new Color(0x1d1c1a) }, uRed: { value: new Color(0xc92a31) }, uO: { value: 1 } },
    vertexShader: 'attribute vec4 meta; varying vec4 vM; void main(){ vM = meta; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'uniform float uP; uniform float uO; uniform vec3 uInk; uniform vec3 uRed; varying vec4 vM; void main(){ if (uP <= vM.y || vM.x > (uP - vM.y) / (vM.z - vM.y)) discard; gl_FragColor = vec4(mix(uInk, uRed, vM.w), uO);\n #include <colorspace_fragment>\n }',
  });
  const S = SHEET, w = S.x1 - S.x0, d = S.z1 - S.z0, cx = (S.x0 + S.x1) / 2 - CX, cz = (S.z0 + S.z1) / 2 - CZ;
  const paperMat = new MeshBasicMaterial({ color: 0xe9e2d3, transparent: true, toneMapped: false });
  const plane = (mat, y) => { const m = new Mesh(new PlaneGeometry(w, d), mat); m.rotation.x = -Math.PI / 2; m.position.set(cx, y, cz); root.add(m); return m; };
  const paper = plane(paperMat, -0.004); const lines = new Mesh(g, ink); lines.renderOrder = 2; root.add(lines);

  // lettering
  const K = 220, c = document.createElement('canvas'); c.width = Math.round(w * K); c.height = Math.round(d * K); const x = c.getContext('2d');
  const P = (px, pz) => [(px - S.x0) * K, (pz - S.z0) * K];
  const text = (s, px, pz, size, { font = '500 {}px "JetBrains Mono", monospace', align = 'center', color = '#fff', rot = 0 } = {}) => { const [a, b] = P(px, pz); x.save(); x.translate(a, b); x.rotate(rot); x.font = font.replace('{}', Math.round(size * K)); x.textAlign = align; x.textBaseline = 'middle'; x.fillStyle = color; x.fillText(s, 0, 0); x.restore(); };
  const sans = '650 {}px "Archivo Variable", Archivo, sans-serif', red = '#ff0000';
  ROOMS.forEach((r) => { if (r.id === 'dis') { text(`${n1(r.area)} m²`, r.at[0], r.at[1], 0.15); return; } text(r.name, r.at[0], r.at[1] - 0.12, r.id === 'bagno' ? 0.17 : 0.23, { font: sans }); text(`${n1(r.area)} m²`, r.at[0], r.at[1] + 0.17, 0.17); });
  const dims = (st, at, X) => { for (let i = 0; i < st.length - 1; i++) { const len = st[i + 1] - st[i], m = (st[i] + st[i + 1]) / 2; if (len < 0.25) continue; const s = n1(len, 2); if (X) text(s, m, at - 0.15, len < 0.5 ? 0.12 : 0.17, { color: red }); else text(s, at - 0.15, m, len < 0.5 ? 0.12 : 0.17, { color: red, rot: -Math.PI / 2 }); } };
  dims([0, 1.2, 2.8, 6.4, 7.8, 10], -0.62, true); dims([0, 10], -1.05, true); dims([0, 0.3, 3.9, 4, 7.75, 8.05], -0.62, false); dims([0, 8.05], -1.05, false); dims([0.3, 4.05, 4.15, 5.85, 5.95, 9.7], 8.95, true);
  const tx = 11.25, te = S.x1 - 0.53, left = { align: 'left' }, right = { align: 'right' };
  text('Superfici', tx, -0.62, 0.3, { font: sans, align: 'left' }); text('m²', te - 0.72, -0.12, 0.14, right); text('finestre', te, -0.12, 0.14, right);
  ROOMS.forEach((r, i) => { const y = 0.36 + i * 0.52; text(r.name, tx, y, 0.165, { font: '500 {}px "Archivo Variable", Archivo, sans-serif', align: 'left' }); text(n1(r.area), te - 0.72, y, 0.18, right); text(r.rai ? `1/${n1(1 / r.rai)}` : '–', te, y, 0.18, right); });
  text('Netta', tx, 0.36 + 5 * 0.52, 0.18, { font: sans, align: 'left' }); text(n1(NET), te - 0.72, 0.36 + 5 * 0.52, 0.18, right); text('Lorda', tx, 0.36 + 6 * 0.52, 0.18, { font: sans, align: 'left' }); text(n1(GROSS), te - 0.72, 0.36 + 6 * 0.52, 0.18, right);
  ['Finestre apribili: minimo 1/8', 'Camera doppia: minimo 14 m²', 'Altezza 2,70 m, disimpegno 2,40'].forEach((s, i) => text(s, tx, 4.35 + i * 0.33, 0.135, left));
  text('Schema tipo', tx, 6.3, 0.34, { font: sans, align: 'left' }); text('Pianta di esempio', tx, 6.8, 0.2, left); text('Misure in metri', tx, 7.15, 0.2, left); text('Scala 1:50', tx, 7.5, 0.2, left);
  text('NOVAM', tx, 8.75, 0.62, { font: '780 {}px "Archivo Variable", Archivo, sans-serif', align: 'left' }); text('Tavola 01', tx, 9.3, 0.2, left);
  const tex = new CanvasTexture(c); tex.colorSpace = SRGBColorSpace; tex.anisotropy = 8;
  // White = ink, red = dimension colour: recoloured in the shader so the lettering can turn light with the lines.
  const letters = new ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { t: { value: tex }, uInk: ink.uniforms.uInk, uRed: ink.uniforms.uRed, uO: { value: 0 } },
    vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'uniform sampler2D t; uniform vec3 uInk; uniform vec3 uRed; uniform float uO; varying vec2 v; void main(){ vec4 c = texture2D(t, v); gl_FragColor = vec4(mix(uRed, uInk, step(.5, c.g / max(c.r, .001))), c.a * uO);\n #include <colorspace_fragment>\n }',
  });
  plane(letters, 0.006).renderOrder = 3;

  const cream = new Color(0xe9e2d3), night = new Color(0x1d1b19), inkA = new Color(0x1d1c1a), inkB = new Color(0xcfc7b8), redA = new Color(0xc92a31), redB = new Color(0xe2343b);
  return {
    // draw: lines appear; text: lettering; dusk: the paper goes dark and the ink light while the model rises
    set({ draw, text: tt, dusk, o }) {
      ink.uniforms.uP.value = draw; ink.uniforms.uO.value = o * (1 - dusk * 0.45); letters.uniforms.uO.value = tt * o * (1 - dusk * 0.45);
      paperMat.color.lerpColors(cream, night, dusk); paperMat.opacity = o; ink.uniforms.uInk.value.lerpColors(inkA, inkB, dusk); ink.uniforms.uRed.value.lerpColors(redA, redB, dusk); paper.visible = lines.visible = o > 0.01;
    },
  };
}
