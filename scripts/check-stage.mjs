// Clash check of the 3D flat (home): every pipe, conduit and duct is sampled along its axis, and the run stops if two of
// them touch, if a waste climbs or falls less than 0.8%, or if something under the floor sticks out of the light fill.
// Runs before every build (npm "prebuild"). Lines of the same net may meet only near an end (a junction).
globalThis.document = { createElement: () => ({ getContext: () => new Proxy({}, { get: () => () => ({ addColorStop() {} }), set: () => true }) }) };
const { Group, Vector3 } = await import('three');
const { CX, CZ, Layers, route, RUNS } = await import('../src/scripts/stage/kit.js');
const { FLOOR } = await import('../src/scripts/stage/plan.js');
const { buildSystems } = await import('../src/scripts/stage/systems.js');
buildSystems(new Layers(new Group()), []);

const errors = [], STEP = 0.01, END = 0.13;
const runs = RUNS.map((r) => {
  const c = route(r.pts, r.bend), p = c.getSpacedPoints(Math.max(2, Math.ceil(c.getLength() / STEP)));
  return { ...r, p, a: p[0], b: p[p.length - 1], ground: r.pts.length > 2 || r.pts[0][2] !== r.pts[1][2] };
});
const at = (v) => `x ${(v.x + CX).toFixed(2)} z ${(v.z + CZ).toFixed(2)} y ${v.y.toFixed(3)}`;
for (let i = 0; i < runs.length; i++) {
  for (let j = i + 1; j < runs.length; j++) {
    const A = runs[i], B = runs[j], need = A.r + B.r; let worst = null;
    // electrical circuits share trunks and boxes: only checked against the other systems
    if (['luci', 'giorno', 'notte', 'cucina'].includes(A.net) && A.net === B.net) continue;
    const joint = A.net === B.net || (A.net === 'waste' && B.net === 'cond') || (A.net === 'cond' && B.net === 'waste');
    for (const p of A.p) for (const q of B.p) {
      const d = p.distanceTo(q); if (d >= need - 0.0005 || (worst && d >= worst.d)) continue;
      if (joint && [A.a, A.b].some((e) => e.distanceTo(p) < END) | [B.a, B.b].some((e) => e.distanceTo(q) < END)) continue;
      worst = { d, p };
    }
    if (worst) errors.push(`${A.net}/${A.name} touches ${B.net}/${B.name}: ${(worst.d * 100).toFixed(1)} cm between axes, ${(need * 100).toFixed(1)} needed, at ${at(worst.p)}`);
  }
}
for (const r of runs) {
  if (r.net === 'waste') for (let k = 1; k < r.pts.length; k++) {
    const [x0, z0, y0] = r.pts[k - 1], [x1, z1, y1] = r.pts[k], run = Math.hypot(x1 - x0, z1 - z0), fall = (y0 - y1) / run;
    if (run > 0.4 && fall < 0.008) errors.push(`waste/${r.name}: slope ${(fall * 100).toFixed(1)}%`);
  }
  for (const p of r.p) if (p.y > 0 && p.y < FLOOR.light - 0.005 && p.y + r.r > FLOOR.light + 0.001) { // axis inside the fill, skin above it: fine only on a vertical
    const k = r.p.indexOf(p), n = r.p[Math.min(k + 3, r.p.length - 1)], b = r.p[Math.max(k - 3, 0)], t = new Vector3().subVectors(n, b).normalize();
    if (Math.abs(t.y) < 0.2) { errors.push(`${r.net}/${r.name} sticks out of the fill at ${at(p)}`); break; }
  }
}
if (errors.length) { console.error(`Model flat, ${errors.length} problems:\n- ${errors.join('\n- ')}`); process.exit(1); }
console.log(`Model flat: ${runs.length} runs, no clashes.`);
