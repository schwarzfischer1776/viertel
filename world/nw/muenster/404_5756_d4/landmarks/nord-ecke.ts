// The corner of Scharnhorststraße 38a and Richard-Schirrmann-Weg: the white west side with its stair windows and two blind arches, the hip with
// its wide dormer and the white hoop before it, chimneys and aerial, and the front garden with its portal and the curved brick wall.
//
// MEASURED: two free pictures of 20 August 2023, s23/2 and s23/3, their cameras fitted to the windows of the front (10 to 20 cm):
// every opening of the west wall except the left half of its left column, the arch on the right, the dormer, the hoop, both chimneys, the
// aerial. The garden wall and the depth of the portal from the same pictures and the aerial picture (30 cm).
// GUESSED: the left blind arch below its crown and the lowest window pair on the left, hidden by a tree and a lamp post and drawn as the
// mirror image of the right side; the door itself, behind leaves in both pictures; the end of the garden wall at the gate.
import type { Opening } from '../../../../../kit/classical.ts'
import { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { Face, tube } from '../../../../../kit/shapes.ts'
import type { SurveyBuilding } from '../../../../../kit/types.ts'
import { bump, chimney, clinker, dormerLean, flank, foot, gap, line, overhang, rect, skin, windows, type P3 } from './fronts.ts'
import { DIM, GUTTER, local, plaster, porch, sash, WHITE } from './haus.ts'
import { ivy } from './ivy.ts'
import { ground } from './plans.ts'

const Z = 57.2,
  /** North and south corner of the west wall; the front runs on from the south one. */
  D: V2 = [39.41, 41.5],
  A: V2 = [46.4, 30.8],
  B: V2 = [56.5, 37.4],
  EAVE = 9.85,
  RIDGE = 15.3,
  /** Both ends of the short ridge over the hip, as u and d of the west wall. */
  P: V2 = [7.48, -3.5],
  R: V2 = [4.88, -3.54],
  TAN = (RIDGE - EAVE) / 3.52,
  /** The hip is steeper than the front slope. Its eaves are narrower by as much, so that one gutter runs level round the corner. */
  REACH = (0.42 * 1.028) / TAN,
  LOW = EAVE - TAN * REACH
export const SOFFIT = plaster('#a9a59d')
const METAL: Paint = { mat: 'paint', tint: '#dcdcd6' },
  SILL: Paint = { mat: 'paint', tint: '#cdccc7' },
  PIPE: Paint = { mat: 'paint', tint: '#bdbbb4' },
  BRICK = clinker('#70473a')

/** The surveyed house without its west wall, the hip over it and the little flat on top: these are drawn here. */
export function opened(plan: SurveyBuilding): SurveyBuilding {
  const { f } = line(D, A, Z),
    near = (q: number[], deep: number) => {
      for (let i = 0; i < q.length; i += 3) if (local(f, [q[i] / 100, q[i + 1] / 100])[1] < deep) return false
      return true
    },
    flat = (q: number[]) => q.every((v, i) => i % 3 !== 2 || v / 100 > Z + RIDGE - 0.05)
  return { ...plan, walls: plan.walls.filter(w => !near(w, -0.1)), roofs: plan.roofs.filter(r => !near(r[0], -3.7) && !flat(r[0])) }
}

/** A half circle standing on two legs, from the foot of the right leg to the foot of the left one. */
const arch = (c: number, r: number, v: number, low: number, n: number): V2[] => [
  [c + r, low],
  ...Array.from({ length: n + 1 }, (_, i): V2 => [c + r * Math.cos((i / n) * Math.PI), v + r * Math.sin((i / n) * Math.PI)]),
  [c - r, low],
]
/** A hoop of white steel: an inner and an outer tube with rungs between them, the same again `deep` behind it. */
function hoop(m: Mesh, f: Face, c: number, r0: number, r1: number, v: number, low: number, d: number, deep: number, fine: boolean) {
  const n = fine ? 14 : 5,
    at = (q: V2[], d: number) => q.map(p => f.at(p[0], p[1], d))
  if (!fine) {
    tube(m, at(arch(c, (r0 + r1) / 2, v, low, n), d), 0.06, 3, METAL)
    return
  }
  const [a, b] = [arch(c, r0, v, low, n), arch(c, r1, v, low, n)]
  for (const e of [d, d - deep]) {
    tube(m, at(a, e), 0.013, 4, METAL)
    tube(m, at(b, e), 0.016, 4, METAL)
  }
  const rung = (p: V2, q: V2) => {
    for (const e of [d, d - deep]) tube(m, at([p, q], e), 0.01, 4, METAL)
    tube(m, [f.at(...q, d), f.at(...q, d - deep)], 0.01, 4, METAL)
  }
  for (let i = 1; i <= n + 1; i += 2) rung(a[i], b[i])
  for (let y = v - 0.38; y > low; y -= 0.38) for (const s of [-1, 1]) rung([c + s * r0, y], [c + s * r1, y])
}
/** The rays of half a sun between the legs of a hoop. */
function rays(m: Mesh, f: Face, c: number, r: number, v: number, d: number, n: number) {
  for (let i = 1; i < n; i++) {
    const [x, y] = [Math.cos((i / n) * Math.PI), Math.sin((i / n) * Math.PI)]
    tube(m, [f.at(c + x * 0.12, v + y * 0.12, d), f.at(c + x * r, v + y * r, d)], 0.013, 4, METAL)
  }
  tube(m, [f.at(c - r, v, d), f.at(c + r, v, d)], 0.015, 4, METAL)
}
/** A field with a round top that lies a little deeper than the wall. */
function blind(w: number, h: number, wall: Paint, fine: boolean) {
  const deep = 0.045,
    r = w / 2,
    q = arch(r, r, h - r, 0, 20),
    part = new Part(),
    f = new Face([0, 0, 0], [0, -1, 0]),
    m = part.m
  m.solid = false
  if (fine) {
    m.face(q.map(p => f.at(p[0], p[1], -deep)), wall) // prettier-ignore
    m.paint(typeof wall === 'object' ? { ...wall, k: 0.8 } : wall)
    for (let i = 0; i + 1 < q.length; i++) m.face([f.at(...q[i], 0), f.at(...q[i + 1], 0), f.at(...q[i + 1], -deep), f.at(...q[i], -deep)])
  }
  return (u: number, v: number): Opening => ({ u: u - r, v, part, ring: (g, u, v) => q.map(p => g.at(u + p[0], v + p[1])) })
}

/** The wall itself, with its plinth, eaves and pipes. */
function side(out: Part, f: Face, L: number, wall: Paint, fine: boolean) {
  const m = out.m,
    pair = (h: number, seed: number) => windows(sash(0.64, h, wall, { deep: 0.24, e: 0.055, sill: h > 0.6 ? SILL : null, ledge: [0.06, 0.05, 0.06], room: 'hall', seed }), fine), // prettier-ignore
    [tall, small] = [pair(1.03, 5), pair(0.46, 6)],
    stair = (h: number, sill: Paint | null) => windows(sash(0.9, h, wall, { deep: 0.24, e: 0.065, sill, ledge: [0.06, 0.05, 0.05], room: 'hall', seed: 8 }), fine), // prettier-ignore
    field = blind(2.56, 7.6, wall, fine),
    door = porch(out, f, fine, { u0: 5.55, u1: 7.25, v1: 2.3, v0: 0.42, deep: 0.6, side: plaster('#b3a68c'), door: METAL, leaf: 1.0 })
  skin(
    out,
    f,
    rect(0, -0.6, L, EAVE),
    wall,
    [
      ...[4.37, 8.41].flatMap(u => [1.63, 4.42, 7.3].flatMap(v => [tall(u, v), small(u, v + 1.28)])),
      stair(1.4, SILL)(6.4, 3.35),
      stair(1.3, SILL)(6.4, 6.18),
      stair(0.98, null)(6.4, 7.7),
      ...[2.28, 10.5].map(u => field(u, 0.88)),
      door,
    ],
    fine,
    0,
    0.08,
  )
  bump(out, f, 0, -0.6, L, EAVE)
  if (fine) foot(out, f, L, 0.5)
  for (const [a, b] of [[0, 5.5], [7.3, L + 0.025]] as V2[]) f.block(m, a, -0.6, b, 0.88, 0, 0.025, plaster('#7c7b78')) // prettier-ignore
  // ---- eaves: run on past both corners as far as the roofs of the neighbouring sides do
  const over = 0.435,
    at = (u: number, d = 0): V2 => [f.at(u, 0, d)[0], f.at(u, 0, d)[1]]
  overhang(out, [at(-over), at(L + over)], Z + EAVE, REACH, TAN, SOFFIT, fine, DIM, GUTTER)
  const ends: [number, 1 | -1][] = [[-over, -1], [L + over, 1]] // prettier-ignore
  for (const [u, s] of ends) {
    const q = [f.at(u, LOW - 0.07, 0), f.at(u, LOW - 0.07, REACH + 0.015), f.at(u, LOW + 0.14, REACH + 0.015), f.at(u, LOW + 0.14, 0)]
    m.face(s > 0 ? [...q].reverse() : q, DIM)
  }
  if (!fine) return
  for (const u of [0.42, 12.32]) {
    const e = REACH + 0.07
    tube(m, [f.at(u, LOW + 0.02, e), f.at(u, LOW - 0.2, e), f.at(u, LOW - 0.5, 0.09), f.at(u, 0.5, 0.09)], 0.045, 8, PIPE)
    tube(m, [f.at(u, 2.9, 0.09), f.at(u, 0.2, 0.09)], 0.055, 8, PIPE, true)
    for (const v of [2.9, 4.9, 6.9]) f.block(m, u - 0.06, v - 0.015, u + 0.06, v + 0.015, 0, 0.15, PIPE)
  }
  // plain bell plate on the left cheek of the recess
  const cheek = flank(f, 5.55, -0.6, 0, 'right')
  cheek.f.block(m, 0.12, 1.5, 0.42, 1.78, 0, 0.02, { mat: 'metal', tint: '#b9b5a9' })
  cheek.f.block(m, 0.16, 1.56, 0.24, 1.72, 0.02, 0.026, DIM)
}

/** The hip with its ridges, and the dormer that is half as wide as the house. */
function roof(out: Part, f: Face, L: number, tile: Paint, wall: Paint, fine: boolean) {
  const m = out.m,
    T = 0.13,
    k = REACH / 3.52,
    far = (q: V2, u: number): V2 => [u + (u - q[0]) * k, REACH],
    [a, b] = [far(R, 0), far(P, L)],
    at = ([u, d]: V2, v: number): V3 => f.at(u, v, d),
    Q: V2 = [L - 5.3, -(12.07 - 3.45)],
    top = [at(a, LOW + T), at(b, LOW + T), at(P, RIDGE + T), at(R, RIDGE + T)]
  m.face(top, tile)
  out.hit.face(top, 'plain')
  m.face([at(a, LOW - 0.05), at(b, LOW - 0.05), at(b, LOW + T), at(a, LOW + T)], DIM)
  m.face([at(R, RIDGE + T), at(P, RIDGE + T), at(Q, RIDGE + T)], tile)
  const cap: Paint = typeof tile === 'object' ? { ...tile, k: 1.12 } : tile
  for (const [p, v, q] of [
    [a, LOW, R],
    [b, LOW, P],
    [R, RIDGE, P],
    [P, RIDGE, Q],
    [R, RIDGE, Q],
  ] as [V2, number, V2][])
    // prettier-ignore
    tube(m, [at(p, v + T + 0.02), at(q, RIDGE + T + 0.02)], fine ? 0.125 : 0.11, fine ? 7 : 4, cap, true)
  // ---- the dormer: white panels, dark round the windows
  const dark: Paint = { mat: 'paint', tint: '#3b3d3f' },
    pane = (w: number) => windows(sash(w, 0.9, dark, { deep: 0.1, e: 0.055, sill: null, seed: Math.round(w * 9) }), fine),
    s = { at: 0, eave: EAVE, tan: TAN },
    v0 = EAVE + TAN * 0.36,
    list = [[4.32, 0.72], [6.35, 1.0], [8.36, 0.72]] as const // prettier-ignore
  dormerLean(out, f, s, { u0: 3.65, u1: 9.2, v0, v1: 11.55, rise: 0.9, front: wall, cheek: wall, tile, soffit: DIM, over: 0.26, list: list.map(([u, w]) => pane(w)(u, 10.46)), gutter: GUTTER }, fine) // prettier-ignore
  const g = new Face(f.at(0, 0, -0.36), f.n, f.t)
  for (const [u, w] of list)
    for (const s of [-1, 1]) {
      const c = u + s * (w / 2 + 0.07)
      g.block(m, c - 0.07, 10.43, c + 0.07, 11.5, 0, 0.015, dark)
    }
  for (const [u, w] of list) g.block(m, u - w / 2, 11.36, u + w / 2, 11.5, 0, 0.015, dark)
  if (fine) {
    for (const [u, w] of list) g.block(m, u - w / 2 - 0.1, 10.4, u + w / 2 + 0.1, 10.45, 0, 0.1, SILL)
    tube(m, [f.at(8.98, 11.28, -0.02), f.at(8.98, 11.1, -0.02), f.at(8.98, 10.9, -0.27), f.at(8.98, 10.5, -0.27)], 0.04, 7, PIPE)
  }
  // ---- the hoop on the gutter, half a sun of dark glass in its top, and a box of flowers between its legs
  hoop(m, f, 6.35, 0.9, 1.12, 11.75, 9.95, 0.08, 0.2, fine)
  const sun = arch(6.35, 0.84, 11.75, 11.75, fine ? 16 : 6).slice(1, -1)
  m.face(sun.map(p => f.at(p[0], p[1], 0)), { mat: 'lacquer', tint: '#39424c' }) // prettier-ignore
  m.face(sun.map(p => f.at(p[0], p[1], -0.01)).reverse(), { mat: 'lacquer', tint: '#39424c' }) // prettier-ignore
  if (!fine) return
  rays(m, f, 6.35, 0.84, 11.75, 0.015, 6)
  tube(m, [f.at(7.4, 12.2, -0.05), f.at(7.75, 12.35, -1.55)], 0.012, 4, DIM)
  f.block(m, 5.5, 10.52, 7.2, 10.74, -0.16, 0.06, { mat: 'wood', tint: '#a49a86' })
  f.block(m, 5.5, 10.46, 7.2, 10.52, -0.16, 0.06, { mat: 'wood', tint: '#6b4236' })
  const bed = new Face(f.at(0, 0, -0.06), f.n, f.t)
  ivy(out, bed, [[5.55, 10.7], [7.15, 10.7], [7.1, 10.86], [6.7, 10.98], [6.3, 10.88], [5.9, 11.0], [5.6, 10.88]], fine, { thick: 0.12, size: 0.1, dense: 130, seed: 'box' }) // prettier-ignore
}

/** Two chimneys on the front slope and the old aerial at the wall to no. 38, with a red dish. */
function skyline(out: Part, fine: boolean) {
  const { f } = line(A, B, Z),
    turn = Math.atan2(f.t[1], f.t[0]),
    stack = (u: number, d: number, low: number, top: number, w: number, deep: number) => {
      const [x, y] = f.at(u, 0, d)
      chimney(out, x, y, Z + low, Z + top, w, deep, turn, BRICK, 0)
    }
  stack(4.35, -4.3, 13.6, 16.45, 0.74, 0.44)
  stack(9.03, -5.0, 14.2, 16.1, 0.52, 0.42)
  if (!fine) return
  const m = out.m,
    steel: Paint = { mat: 'metal', tint: '#8d9193' },
    at = (u: number, v: number, d = -5.2) => f.at(u, v, d)
  tube(m, [at(11.9, 15.0), at(11.9, 18.75)], 0.028, 6, steel)
  const boom = (v: number, u0: number, u1: number, n: number, l: number) => {
    tube(m, [at(u0, v), at(u1, v)], 0.014, 4, steel)
    for (let i = 0; i < n; i++) {
      const u = u0 + ((u1 - u0) * i) / (n - 1)
      tube(m, [at(u, v, -5.2 - l), at(u, v, -5.2 + l)], 0.008, 3, steel)
    }
  }
  boom(17.1, 10.6, 12.2, 8, 0.28)
  boom(17.9, 11.5, 12.3, 4, 0.5)
  // the dish looks south
  const c = at(12.08, 16.65, -4.98),
    g = new Face(c, [0.25, -0.87, 0.42]),
    ring = (r: number, d: number) =>
      Array.from({ length: 16 }, (_, i) => g.at(Math.cos((i / 8) * Math.PI) * r, Math.sin((i / 8) * Math.PI) * r, d)),
    [rim, mid] = [ring(0.4, 0.1), ring(0.2, 0.025)],
    red: Paint = { mat: 'paint', tint: '#a2503f' }
  for (let i = 0; i < 16; i++) {
    const j = (i + 1) % 16
    m.face([mid[i], rim[i], rim[j], mid[j]], red)
    m.face([rim[i], mid[i], mid[j], rim[j]], red)
  }
  m.face(mid, red)
  m.face([...mid].reverse(), red)
  tube(m, [g.at(0, -0.38, 0.08), g.at(0, -0.1, 0.42)], 0.012, 4, steel)
  tube(m, [at(11.9, 16.55), c], 0.02, 4, steel)
}

/** Climbers in the sun: the leaves of `ivy.ts`, which has the dark green of old ivy on a shady wall, in a fresh one. */
function vine(out: Part, f: Face, q: readonly V2[], fine: boolean, o: { thick: number; size: number; dense: number; seed: string }) {
  const p = new Part(),
    { col, verts } = (ivy(p, f, q, fine, o), p.m)
  p.m.solid = false
  for (let i = 0; i < verts; i++) {
    col[i * 4] *= 2.6
    col[i * 4 + 1] *= 2.2
    col[i * 4 + 2] *= 1.7
  }
  out.put(p, [0, 0, 0])
}

/** The way to the door: three hoops with a sheet bent over them, overgrown at the street and at the wall. */
function portal(out: Part, f: Face, fine: boolean) {
  const m = out.m,
    c = 6.4,
    v = 2.3,
    n = fine ? 12 : 5,
    sheet: Paint = { mat: 'paint', tint: '#a79d84' },
    q = arch(c, 1.06, v, v, n).slice(1, -1)
  for (let i = 0; i < n; i++) {
    const [a, b] = [q[i], q[i + 1]],
      o = [f.at(...a, 2.2), f.at(...a, 0), f.at(...b, 0), f.at(...b, 2.2)]
    m.face(o, sheet)
    if (fine) m.face([...o].reverse(), { ...sheet, k: 0.8 }) // prettier-ignore
  }
  for (const d of fine ? [0.3, 1.3, 2.4] : [2.4]) hoop(m, f, c, 1.1, 1.32, v, 0.2, d, 0.2, fine)
  if (fine) rays(m, f, c, 1.1, v, 2.32, 8)
  // ---- climbers: all round the hoop at the street, the right half of the one at the wall
  const front = new Face(f.at(0, 0, 2.38), f.n, f.t),
    rear = new Face(f.at(0, 0, 0.3), f.n, f.t),
    o = { thick: 0.3, size: 0.15, dense: 300 },
    right = (low: number, r: number): V2[] => arch(c, r, v, low, 12).slice(0, 8)
  vine(out, front, [[7.85, 0.2], ...right(1.2, 1.5).slice(1), [6.1, 3.95], [5.3, 3.75], [4.75, 3.2], [4.5, 2.4], [4.4, 1.2], [4.45, 0.2], [5.25, 0.2], [5.3, 2.3], [5.6, 3.05], [6.2, 3.38], [6.8, 3.3], [7.35, 2.85], [7.45, 2.2], [7.4, 0.2]], fine, { ...o, seed: 'gate' }) // prettier-ignore
  vine(out, rear, [[7.95, 0.3], [7.98, 2.2], [7.75, 3.0], [7.2, 3.6], [6.5, 3.85], [6.3, 3.55], [6.9, 3.35], [7.35, 2.9], [7.5, 2.3], [7.45, 0.3]], fine, { ...o, seed: 'wall' }) // prettier-ignore
  if (!fine) return
  // the same legs seen from the street side and from the north
  const edge = (u: number, d0: number, d1: number, s: 'left' | 'right', top: number, seed: string) => {
    const { f: g, L } = flank(f, u, d0, d1, s)
    vine(out, g, [[-0.08, 0.25], [L + 0.05, 0.2], [L + 0.1, top * 0.6], [L - 0.02, top], [L * 0.4, top + 0.15], [-0.05, top - 0.3]], fine, { ...o, thick: 0.2, seed }) // prettier-ignore
  }
  edge(7.74, 2.0, 2.5, 'right', 2.9, 'a')
  edge(7.86, 0.02, 0.45, 'right', 2.9, 'b')
  edge(4.6, 2.0, 2.5, 'left', 2.9, 'c')
  // over the crown of the hoop at the street, where one looks down on it from the houses opposite
  for (const [a, b] of [
    [7.55, 6.95],
    [6.95, 6.3],
    [6.3, 5.6],
    [5.6, 4.95],
  ] as V2[]) {
    // prettier-ignore
    const y = (u: number) => v + Math.sqrt(Math.max(0, 1.5 ** 2 - (u - c) ** 2)),
      [p, q] = [f.at(a, y(a), 2.5), f.at(b, y(b), 2.5)],
      l = Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]),
      t: V3 = [(p[0] - q[0]) / l, (p[1] - q[1]) / l, (p[2] - q[2]) / l],
      // up and away from the middle of the hoop
      w: V3 = [f.n[1] * t[2], -f.n[0] * t[2], f.n[0] * t[1] - f.n[1] * t[0]],
      s = w[2] < 0 ? -1 : 1
    vine(out, new Face(q, [w[0] * s, w[1] * s, w[2] * s], t), [[0, 0], [l, 0], [l, 0.5], [0, 0.5]], fine, { ...o, thick: 0.15, seed: `top ${a}` }) // prettier-ignore
  }
}

/** The low wall of the front garden, from the gate round the corner to the house, where it climbs in a quarter circle. */
const PATH: readonly V2[] = [[7.95, 3.95], [8.5, 4.22], [9.2, 4.44], [9.9, 4.4], [10.6, 4.12], [11.25, 3.62], [11.8, 2.95], [12.2, 2.25], [12.42, 1.55], [12.52, 0.95]] // prettier-ignore
function garden(out: Part, f: Face, fine: boolean) {
  const end: V2 = [12.72, 0.03],
    last = PATH[PATH.length - 1],
    steps = fine ? 6 : 2,
    base = 0.78,
    rise = (x: number) => base + 0.5 * Math.sqrt(1 - (1 - x) ** 2),
    pts = [
      ...PATH.filter((_, i) => fine || i % 3 === 0).map(p => [...p, base]),
      ...Array.from({ length: steps }, (_, i) => {
        const x = (i + 1) / steps
        return [last[0] + (end[0] - last[0]) * x, last[1] + (end[1] - last[1]) * x, rise(x)]
      }),
    ],
    brick = clinker('#857a71'),
    upright = clinker('#80756c', true),
    W = 0.24,
    flat = (p: number[]): V2 => [f.at(p[0], 0, p[1])[0], f.at(p[0], 0, p[1])[1]]
  for (let i = 0; i + 1 < pts.length; i++) {
    const [p, q] = [pts[i], pts[i + 1]],
      { f: g, L } = line(flat(p), flat(q), Z),
      [a, b] = [p[2], q[2]],
      low = -0.6,
      face = (q: V3[], p: Paint) => out.m.face(q, p),
      C = 0.115
    face([g.at(0, low), g.at(L, low), g.at(L, b - C), g.at(0, a - C)], brick)
    face([g.at(L, low, -W), g.at(0, low, -W), g.at(0, a - C, -W), g.at(L, b - C, -W)], brick)
    face([g.at(0, a - C, 0.012), g.at(L, b - C, 0.012), g.at(L, b, 0.012), g.at(0, a, 0.012)], upright)
    face([g.at(L, b - C, -W - 0.012), g.at(0, a - C, -W - 0.012), g.at(0, a, -W - 0.012), g.at(L, b, -W - 0.012)], upright)
    face([g.at(0, a, 0.012), g.at(L, b, 0.012), g.at(L, b, -W - 0.012), g.at(0, a, -W - 0.012)], upright)
    if (!i) face([g.at(0, low, -W), g.at(0, low), g.at(0, a), g.at(0, a, -W)], brick)
    out.hit.face([g.at(0, low), g.at(L, low), g.at(L, b), g.at(0, a)], 'plain')
    out.hit.face([g.at(L, low, -W), g.at(0, low, -W), g.at(0, a, -W), g.at(L, b, -W)], 'plain')
    out.hit.face([g.at(0, a), g.at(L, b), g.at(L, b, -W), g.at(0, a, -W)], 'plain')
    if (fine) out.stain('damp', g, 0, ground(...flat(p)) - Z - 0.05, L, ground(...flat(p)) - Z + 0.3, 0.5, 0.02)
  }
}

/** Everything of no. 38a that one sees from Richard-Schirrmann-Weg. */
export function ecke(out: Part, wall: Paint, tile: Paint, fine: boolean) {
  const { f, L } = line(D, A, Z)
  side(out, f, L, wall, fine)
  roof(out, f, L, tile, wall, fine)
  skyline(out, fine)
  portal(out, f, fine)
  garden(out, f, fine)
  // the eaves of the front end at the corner; here is the piece over the corner itself
  const front = line(A, B, Z).f,
    at = (u: number): V2 => [front.at(u, 0)[0], front.at(u, 0)[1]]
  overhang(out, [at(-REACH - 0.015), at(0.02)], Z + EAVE, 0.42, 1.028, SOFFIT, fine, DIM, GUTTER)
  // the same box under the eaves of the yard, as far as the annex
  const yard = (u: number): V2 => [f.at(0.02, 0, 0)[0] + front.t[0] * u, f.at(0.02, 0, 0)[1] + front.t[1] * u]
  overhang(out, [yard(7.9), yard(0)], Z + EAVE, 0.42, 1.117, SOFFIT, fine, DIM, GUTTER)
  // a stand pipe on the corner, up to the sills of the first floor
  if (fine) tube(out.m, [front.at(0.03, 0.1, 0.09), front.at(0.03, 3.6, 0.09)], 0.055, 8, PIPE, true)
}
