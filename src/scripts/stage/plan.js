// The model flat: one set of measures (metres, origin at the outer north-west corner) for the drawing sheet, the 3D model
// and the figures printed on the page. Sources of the criteria are listed in docs/criteri-impianti.md.
export const OUT = { w: 10, d: 8.05 }; // 80,5 m² gross
export const H = { room: 2.7, low: 2.4, cut: 1.5, slab: 0.24 };
// Floor build-up above the slab, bottom to top (m).
// Screed: 5 cm with mesh is the minimum under glued wood, plus 1 cm of tolerance (Conpaviper, tables A.2 and A.4).
export const FLOOR = { light: 0.1, mat: 0.008, screed: 0.06, finish: 0.015 };
export const FF = FLOOR.light + FLOOR.mat + FLOOR.screed + FLOOR.finish; // finished floor above the slab
export const T = { ext: 0.3, int: 0.1 };

export const ROOMS = [
  { id: 'giorno', name: 'Soggiorno e cucina', x0: 0.3, x1: 9.7, z0: 0.3, z1: 3.9, at: [4.9, 0.95] },
  { id: 'cam1', name: 'Camera', x0: 0.3, x1: 4.05, z0: 4, z1: 7.75, at: [2.2, 5.9] },
  { id: 'cam2', name: 'Camera', x0: 5.95, x1: 9.7, z0: 4, z1: 7.75, at: [7.8, 5.9] },
  { id: 'dis', name: 'Disimpegno', x0: 4.15, x1: 5.85, z0: 4, z1: 5.1, at: [5, 4.5] },
  { id: 'bagno', name: 'Bagno', x0: 4.15, x1: 5.85, z0: 5.2, z1: 7.75, at: [4.87, 6.35] },
].map((r) => ({ ...r, area: (r.x1 - r.x0) * (r.z1 - r.z0) }));

// axis: 'x' = wall running along x at z0..z1; openings [from, to, type, sill, head]
export const WALLS = [
  { ax: 'x', c0: 0, c1: 0.3, a: 0, b: 10, ext: 1, op: [[1.2, 2.8, 'pf', 0, 2.3], [6.4, 7.8, 'win', 0.9, 2.3]] },
  { ax: 'x', c0: 7.75, c1: 8.05, a: 0, b: 10, ext: 1, op: [[1.4, 3, 'win', 0.9, 2.3], [4.6, 5.2, 'win', 1.3, 2.3], [7, 8.6, 'win', 0.9, 2.3]] },
  { ax: 'z', c0: 0, c1: 0.3, a: 0.3, b: 7.75, ext: 1, op: [[1.4, 2.8, 'win', 0.9, 2.3]] },
  { ax: 'z', c0: 9.7, c1: 10, a: 0.3, b: 7.75, ext: 1, op: [[2.6, 3.5, 'entry', 0, 2.1]] },
  { ax: 'x', c0: 3.9, c1: 4, a: 0.3, b: 9.7, op: [[4.45, 5.55, 'gap', 0, 2.4]] },
  { ax: 'z', c0: 4.05, c1: 4.15, a: 4, b: 7.75, op: [[4.15, 4.95, 'door', 0, 2.1]] },
  { ax: 'z', c0: 5.85, c1: 5.95, a: 4, b: 7.75, op: [[4.15, 4.95, 'door', 0, 2.1]] },
  { ax: 'x', c0: 5.1, c1: 5.2, a: 4.15, b: 5.85, op: [[4.2, 4.9, 'slide', 0, 2.1]] },
];
// openable area: the hole in the wall minus the frame (7 cm on each side)
export const FRAME = 0.07; const net = ([p, q, , sill, head]) => (q - p - 2 * FRAME) * (head - sill - 2 * FRAME);
const winArea = { giorno: net(WALLS[0].op[0]) + net(WALLS[0].op[1]) + net(WALLS[2].op[0]), cam1: net(WALLS[1].op[0]), cam2: net(WALLS[1].op[2]) };
ROOMS.forEach((r) => { if (winArea[r.id]) { r.win = winArea[r.id]; r.rai = r.win / r.area; } });
export const GROSS = OUT.w * OUT.d, NET = ROOMS.reduce((s, r) => s + r.area, 0);

// Shower tray and stack: the bathroom zones (CEI 64-8 sect. 701) and the waste runs start here.
export const SHOWER = { x0: 4.15, x1: 5.35, z0: 7, z1: 7.75 };
// Counter-wall on the east side of the bathroom (16 cm, 1.20 m high) and full height shaft in the corner: cistern, wastes,
// manifold and risers stay in there and the partition behind is never cut.
export const COUNTER = { x0: 5.69, x1: 5.85, z0: 5.2, z1: 7.42, h: 1.2 }, SHAFT = { x0: 5.42, x1: 5.85, z0: 7.42, z1: 7.75 };
export const SLIDE = 0.76; // leaf of the bathroom door: slides along the hall side of the wall
export const STACK = [5.77, 7.67], KSTACK = [9.55, 0.45], BOARD = [9.66, 2.15];

/* ---------- electrical points: [x, z, height above the finished floor, side the plate faces] ---------- */
export const CIRCUITS = [
  { id: 'luci', name: 'Luci', color: '#ffe59a' }, { id: 'giorno', name: 'Prese zona giorno', color: '#ffb02e' },
  { id: 'notte', name: 'Prese zona notte e bagno', color: '#ff7a45' }, { id: 'cucina', name: 'Cucina', color: '#ff4f86' },
];
export const SOCKETS = {
  giorno: { circuit: 'giorno', min: 6, room: 'Soggiorno', p: [[9.7, 1.75, 0.3], [6.6, 3.9, 0.3], [3.5, 3.9, 0.3], [0.3, 3.3, 0.3], [0.3, 0.9, 0.3], [3.4, 0.3, 0.3]] },
  ingresso: { circuit: 'giorno', min: 1, room: 'Ingresso', p: [[8.9, 3.9, 0.3]] },
  cucina: { circuit: 'cucina', min: 2, room: 'Cucina', p: [[8.6, 0.3, 1.1], [6.15, 0.3, 1.1], [7.75, 0.3, 0.3], [9.1, 0.3, 0.3]] },
  cam1: { circuit: 'notte', min: 4, room: 'Camera 1', p: [[4.05, 5.15, 0.3], [0.3, 4.95, 0.55], [0.3, 7.05, 0.55], [3.5, 7.75, 0.3], [4.05, 6.4, 0.3]] },
  cam2: { circuit: 'notte', min: 4, room: 'Camera 2', p: [[5.95, 5.15, 0.3], [9.7, 4.95, 0.55], [9.7, 7.05, 0.55], [6.5, 7.75, 0.3], [5.95, 6.4, 0.3]] },
  dis: { circuit: 'notte', min: 1, room: 'Disimpegno', p: [[5.76, 5.1, 0.3]] },
  bagno: { circuit: 'notte', min: 2, room: 'Bagno', p: [[4.15, 5.5, 1.1], [5.35, 5.2, 1.1]] },
};
export const LIGHTS = [[2.2, 2.1], [6.6, 2.3], [9, 3.05], [2.2, 5.9], [7.8, 5.9], [5, 4.3, 1], [5, 6.25, 1]]; // ceiling; 1 = in the lowered one
export const WALL_LIGHT = [4.15, 6.25, 1.9];
export const SWITCHES = [[9.7, 2.42], [5.75, 3.9], [4.05, 5.05], [5.95, 5.05], [5.76, 5.1]];
export const N_SOCKETS = Object.values(SOCKETS).reduce((s, r) => s + r.p.length, 0);
export const N_MIN = Object.values(SOCKETS).reduce((s, r) => s + r.min, 0);
export const N_LIGHTS = LIGHTS.length + 1;

/* ---------- water points ---------- */
export const WATER = { basin: [4.15, 6.25, 0.55], bidet: [5.69, 6.05, 0.2], wc: [5.69, 6.62, 1], shower: [4.15, 7.375, 1.1], washer: [5.69, 5.3, 0.7], sink: [7.1, 0.3, 0.55] };

// Checks: the build stops if a change breaks one of the criteria the page declares.
const need = (ok, msg) => { if (!ok) throw new Error(`Model flat: ${msg}`); };
ROOMS.forEach((r) => { if (r.id.startsWith('cam')) need(r.area >= 14, `${r.id} below 14 m²`); if (r.rai) need(r.rai >= 1 / 8, `${r.id} windows below 1/8`); });
Object.values(SOCKETS).forEach((s) => need(s.p.length >= s.min, `${s.room}: sockets below level 1`));
SOCKETS.bagno.p.forEach(([x, z]) => { const dx = Math.max(SHOWER.x0 - x, 0, x - SHOWER.x1), dz = Math.max(SHOWER.z0 - z, 0, z - SHOWER.z1); need(Math.hypot(dx, dz) > 0.6, 'bathroom socket inside zone 2'); });
need(FLOOR.screed >= 0.05, 'floating screed under glued wood below 5 cm');
WALLS.forEach((w) => w.op.forEach(([, q, type]) => { if (type === 'slide') need(q + SLIDE <= w.b, 'the sliding door has no room to open'); }));
need(COUNTER.x1 - COUNTER.x0 >= 0.15, 'counter-wall too thin for the cistern and the Ø 110 waste');
// Pipe against pipe: scripts/check-stage.mjs, run before every build.
