// Bismarckallee 15/17: the long white double house with a hipped roof, its low additions at the back, its garages and its front garden.
//
// MEASURED: outline, ridge and eaves from the survey. The street front and the north-east wall were laid flat from three frames of the drive
// of 21 May 2026, whose cameras were solved together (2 to 3 pixels of 3840); balconies, gate and pillar, seen from several of them, meet
// within 6 cm. The side towards no. 19 comes from a photo of 5 May 2020. Dormers, chimneys and roof windows lie where the aerial picture has
// them. Guessed: the ground floor behind the gate, which no photo shows (it mirrors no. 17), the small window there, and the back.
import type { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, random, sweep, tube } from '../../../../../kit/shapes.ts'
import type { Opening } from '../../../../../kit/classical.ts'
import type { BuildingEdit, SurveyBuilding } from '../../../../../kit/types.ts'
import {
  BARE,
  body,
  bump,
  chimney,
  curb,
  dormerLean,
  foot,
  gridAt,
  house,
  IRON,
  line,
  pillar,
  pipe,
  rect,
  roofWindow,
  skin,
  solid,
  windows,
  ZINC,
  type P3,
  type Slope,
} from './fronts.ts'
import { local, plaster, rails, TAR } from './haus.ts'
import { PLAN } from './plan-allee.ts'
import { ground } from './plans.ts'

// ---- what the houses of this street share
/** A point of the block for u and d of a front. */
export const there = (f: Face, u: number, d: number): V2 => {
  const [x, y] = f.at(u, 0, d)
  return [x, y]
}
/** Boards under the eaves and a broad board in front of them, all round a hipped roof. `path` runs along the walls with the outside on its
 *  right, `low` and `high` are the edges of the board above sea level. */
export function boxed(out: Part, path: readonly V2[], reach: number, low: number, high: number, soffit: Paint, board: Paint) {
  const r = reach + 0.02
  sweep(out.m, path, [[0, 0], [r, 0]], low, soffit, false, false) // prettier-ignore
  sweep(out.m, path, [[r, 0], [r, high - low], [r - 0.06, high - low]], low, board, false, false) // prettier-ignore
}
/** A half-round gutter of zinc that hangs free in front of the eaves. */
export function hung(out: Part, path: readonly V2[], reach: number, z: number, p: Paint, fine: boolean) {
  const r = reach + 0.02,
    half: V2[] = fine
      ? [[r, 0.07], [r, 0.02], [r + 0.03, -0.035], [r + 0.075, -0.052], [r + 0.12, -0.035], [r + 0.15, 0.02], [r + 0.15, 0.075], [r + 0.135, 0.075], [r + 0.13, 0.03], [r + 0.015, 0.03]] // prettier-ignore
      : [[r, 0.05], [r, -0.05], [r + 0.14, -0.05], [r + 0.14, 0.07]] // prettier-ignore
  sweep(out.m, path, half, z, p, false, fine)
}
/** A sill of stone or sheet metal is often a little wider than its opening. */
const SLATE: Paint = { mat: 'stone', tint: '#77776f' }
/** A railing of thin rods between two points of the ground or of a slab: `z` is its foot above sea level. */
export function rods(m: Mesh, a: V3, b: V3, h: number, p: Paint, fine: boolean, pitch = 0.12, e = 0.014) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]),
    n = Math.max(1, Math.round(L / (fine ? pitch : 1.4))),
    turn = Math.atan2(b[1] - a[1], b[0] - a[0]),
    up = (q: V3, v: number): V3 => [q[0], q[1], q[2] + v]
  for (const v of [0.05, h]) tube(m, [up(a, v), up(b, v)], 0.017, 5, p, true)
  for (let i = 0; i <= n; i++) {
    const t = i / n
    box(m, [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t + 0.05], e, e, h - 0.05, turn, p)
  }
}

/** A hipped roof over four walls: the two corners of the front, the two of the back, and both ends of the ridge, `eave` and `ridge` above z.
 *  The survey has each of these double houses as two halves with a step of a few centimetres between them; one sees no such step. */
export function hipped(
  id: string,
  z: number,
  [a, b, c, g]: readonly V2[],
  [p, q]: readonly V2[],
  eave: number,
  ridge: number,
): SurveyBuilding {
  const { f } = line(a, b, z),
    [A, B, C, G] = [a, b, c, g].map((k): P3 => [...local(f, k), eave]),
    [P, Q] = [p, q].map((k): P3 => [...local(f, k), ridge])
  return body(id, f, [A, B, C, G].map(([u, d]): V2 => [u, d]), [[A, B, Q], [A, Q, P], [B, C, Q], [C, G, P], [C, P, Q], [G, A, P]]) // prettier-ignore
}

const inside = (q: readonly V2[], u: number, v: number) => {
  let c = false
  for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
    const [a, b] = [q[i], q[j]]
    if (a[1] > v !== b[1] > v && u < ((b[0] - a[0]) * (v - a[1])) / (b[1] - a[1]) + a[0]) c = !c
  }
  return c
}
/** How far a point lies inside an outline, in metres; less than 0 outside. */
const depth = (q: readonly V2[], u: number, v: number) => {
  let d = 9
  q.forEach((a, i) => {
    const b = q[(i + 1) % q.length],
      [x, y] = [b[0] - a[0], b[1] - a[1]],
      t = Math.max(0, Math.min(1, ((u - a[0]) * x + (v - a[1]) * y) / (x * x + y * y || 1)))
    d = Math.min(d, Math.hypot(u - a[0] - x * t, v - a[1] - y * t))
  })
  return inside(q, u, v) ? d : -d
}
export type Coat = {
  /** How far it stands out in the middle. */ thick: number
  size?: number
  /** Leaves to the square metre. */ dense?: number
  greens?: readonly string[]
  /** Clusters of flowers to the square metre, hanging down. */ bloom?: number
  seed: string
}
const IVY = ['#4f7030', '#5d8036', '#6b8f3c', '#456428', '#7b9c47'],
  LILAC = ['#a491c6', '#8f7cb8', '#b9a9d4', '#7d6aa8']
/** A climber that has grown into a thick coat: a bulging mass of foliage, and single leaves that hang over it like tiles. */
export function coat(out: Part, f: Face, outline: readonly V2[], fine: boolean, o: Coat) {
  const { thick, size = 0.125, dense = 120, greens = IVY, bloom = 0 } = o,
    m = out.m,
    r = random(`coat ${o.seed} ${f.o[0]}`),
    [us, vs] = [outline.map(q => q[0]), outline.map(q => q[1])],
    [u0, u1, v0, v1] = [Math.min(...us), Math.max(...us), Math.min(...vs), Math.max(...vs)],
    bulge = (u: number, v: number) => {
      const k = Math.min(1, Math.max(0, depth(outline, u, v) / 0.38))
      return 0.03 + thick * Math.sqrt(k) * (0.74 + 0.16 * Math.sin(u * 3.1 + v * 1.7) + 0.1 * Math.sin(u * 7.3 - v * 5.1))
    },
    // light comes from above and from in front, whichever way a leaf happens to hang
    n: V3 = f.n[2] ? [0, 0, 1] : [f.n[0] * 0.86, f.n[1] * 0.86, 0.51]
  if (!fine) {
    m.face(outline.map(q => f.at(q[0], q[1], thick * 0.6)), { mat: 'foliage', tint: bloom ? '#8d80a0' : '#55743a' }) // prettier-ignore
    return
  }
  const [nu, nv] = [Math.max(2, Math.ceil((u1 - u0) / 0.24)), Math.max(2, Math.ceil((v1 - v0) / 0.2))],
    at = (i: number, j: number): V2 => [u0 + ((u1 - u0) * i) / nu, v0 + ((v1 - v0) * j) / nv]
  m.paint({ mat: 'foliage', tint: '#4e6a34', uv: 2.2 })
  for (let i = 0; i < nu; i++)
    for (let j = 0; j < nv; j++) {
      const q = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)]
      if (q.filter(([u, v]) => depth(outline, u, v) > -0.02).length < 3) continue
      m.face(q.map(([u, v]) => f.at(u, v, bulge(u, v) * 0.82)), undefined, [], undefined, n) // prettier-ignore
    }
  for (let i = Math.round((u1 - u0) * (v1 - v0) * dense); i > 0; i--) {
    const u = r.range(u0 - 0.08, u1 + 0.08),
      v = r.range(v0 - 0.08, v1 + 0.08),
      deep = depth(outline, u, v)
    if (deep < -0.1 || (deep < 0.05 && r() < 0.4)) continue
    const s = size * r.range(0.65, 1.25),
      tilt = r.range(0.1, 0.7),
      turn = r.range(-0.9, 0.9),
      [c, e] = [Math.cos(turn), Math.sin(turn)],
      d = bulge(u, v) * r.range(0.86, 1.06) + 0.02,
      leaf = (a: number, b: number): V3 => f.at(u + (a * c - b * e) * s, v + (a * e + b * c) * s, d - b * s * tilt)
    m.face([leaf(0, 0.5), leaf(-0.47, 0.2), leaf(-0.27, -0.24), leaf(0, -0.6), leaf(0.27, -0.24), leaf(0.47, 0.2)], { mat: 'plain', tint: r.pick(greens), k: r.range(0.78, 1.12) }, [], undefined, n) // prettier-ignore
  }
  for (let i = Math.round((u1 - u0) * (v1 - v0) * bloom); i > 0; i--) {
    const u = r.range(u0, u1),
      v = r.range(v0, v1 + 0.05)
    if (depth(outline, u, v) < 0) continue
    // a cluster is a hand wide at its stalk and tapers to a tip
    const len = r.range(0.2, 0.36),
      d = bulge(u, v) + 0.05
    for (let k = 0; k < 9; k++) {
      const t = k / 8.5,
        w = 0.055 * (1 - t * 0.8),
        [a, b] = [u + r.range(-w, w), d + r.range(-w, w)],
        s = 0.028 + 0.022 * (1 - t),
        y = v - len * t
      m.face([f.at(a - s, y, b), f.at(a, y - s, b + 0.01), f.at(a + s, y, b), f.at(a, y + s, b - 0.01)], { mat: 'plain', tint: r.pick(LILAC), k: r.range(0.85, 1.12) }, [], undefined, n) // prettier-ignore
    }
  }
}

// ---- Bismarckallee 15/17
const Z = 57,
  /** Upper edge of the walls and pitch of the roof. */ EAVE = 8.4,
  TAN = 0.7,
  REACH = 0.4,
  wall = plaster('#dddad9'),
  BROWN: Paint = { mat: 'paint', tint: '#4a423c' },
  TILES: Paint = { mat: 'roof-tile', tint: '#523b33' },
  GREEN = '#33453d',
  A: V2 = [175.43, 216.12],
  B: V2 = [161.72, 204.38],
  C: V2 = [169.49, 195.3],
  G: V2 = [183.21, 207.03]

/** Thin white beads round the panes of a dark window: the seals of the glass, which one sees from the street. */
function beads(m: Mesh, f: Face, u0: number, v0: number, u1: number, v1: number, d: number) {
  const e = 0.014,
    p: Paint = { mat: 'paint', tint: '#dcdedb' }
  for (const [a, b, c, g] of [
    [u0, v0, u1, v0 + e],
    [u0, v1 - e, u1, v1],
    [u0, v0, u0 + e, v1],
    [u1 - e, v0, u1, v1],
  ])
    f.panel(m, a, b, c, g, d, p)
}
/** The low dormers with a roof that climbs more gently than the one they stand on. */
function dormer(
  out: Part,
  f: Face,
  s: Slope,
  u0: number,
  u1: number,
  v1: number,
  list: readonly V2[],
  cheek: Paint,
  fine: boolean,
  back = 1.5,
  frame = '#9a9c98',
) {
  const v0 = s.eave + back * s.tan,
    h = v1 - v0 - 0.13
  dormerLean(
    out,
    f,
    s,
    {
      u0,
      u1,
      v0,
      v1,
      rise: 0.3,
      front: { mat: 'paint', tint: '#57504a' },
      cheek,
      tile: TILES,
      soffit: BROWN,
      over: 0.2,
      list: list.map(([u, w]) => windows({ w, h, frame, e: 0.05, deep: 0.05, side: BROWN, sill: null }, fine)(u, v0 + 0.06)),
      // dull, or the sky makes a white angle of it when one looks down from a window
      gutter: { mat: 'paint', tint: '#4f4a46' },
    },
    fine,
  )
}

export function no15(fine: boolean): Part {
  const edit: BuildingEdit = {
      ...BARE,
      style: 'house-plaster',
      wall,
      roof: TILES,
      eave: REACH,
      floors: 2,
      storey: 2.85,
      win: { frame: GREEN, w: 1.05, h: 1.45, sashes: 1, transom: 0, bars: [1, 1] },
    },
    { f, L } = line(A, B, Z),
    plan = hipped('b24aa', Z, [A, B, C, G], [[176.12, 208.83], [168.26, 202.11]], EAVE, 12.58), // prettier-ignore
    out = house(plan, edit, [[A, B], [B, C], [C, G], [G, A]], fine) // prettier-ignore

  // the street front
  const upper = windows({ w: 1.02, h: 1.47, frame: GREEN, e: 0.07, deep: 0.2, side: wall, sill: SLATE, ledge: [0.07, 0.05, 0.12], seed: 15 }, fine),
    high = windows({ w: 0.96, h: 2.28, frame: GREEN, e: 0.08, deep: 0.2, side: wall, sill: null, seed: 4 }, fine),
    wide = windows({ w: 1.95, h: 1.91, frame: GREEN, sashes: [0.25, 0.5, 0.25], e: 0.055, deep: 0.27, side: wall, sill: ZINC, ledge: [0.06, 0.05, 0.02], seed: 8 }, fine),
    small = windows({ w: 1.0, h: 1.36, frame: GREEN, e: 0.07, deep: 0.2, side: wall, sill: SLATE, ledge: [0.06, 0.05, 0.08], seed: 2 }, fine),
    WIDE = [5.64, 7.72, 10.28, 12.36],
    list: Opening[] = [
      ...[5.17, 7.71, 10.25, 12.83].map(u => upper(u, 5.98)),
      ...[2.61, 15.45].map(u => high(u, 5.15)),
      ...WIDE.map(u => wide(u, 2.39)),
      ...[2.66, 15.4].map(u => small(u, 2.95)),
    ] // prettier-ignore
  skin(out, f, rect(0, -0.6, L, EAVE), wall, list, fine, 0, 0.16)
  bump(out, f, 0, -0.6, L, EAVE)
  if (fine) {
    // between the two halves of each large window stands a white post, a hand's breadth wide
    for (const u of [6.68, 11.32]) f.block(out.m, u - 0.062, 2.39, u + 0.062, 4.3, -0.2, 0.004, { mat: 'paint', tint: '#dcdeda' })
    for (const u of WIDE)
      for (const [a, b] of [
        [-0.94, -0.49],
        [-0.47, 0.47],
        [0.49, 0.94],
      ])
        beads(out.m, f, u + a + 0.05, 2.49, u + b - 0.05, 4.2, -0.283)
    // the case of a roller blind under the upper windows' lintels
    for (const u of [5.17, 7.71, 10.25, 12.83, 2.61, 15.45])
      f.block(out.m, u - 0.47, 7.33, u + 0.47, 7.43, -0.2, -0.13, { mat: 'paint', tint: '#b9bab5' })
    foot(out, f, L, 0.35)
    // where a climber was torn off, its stains are still on the wall
    for (const [u0, v0, u1, v1, s] of [
      [16.1, 2.3, 18, 4.8, 0.5],
      [16.6, 0.9, 18, 2.3, 0.5],
    ])
      out.stain('damp', f, u0, v0, u1, v1, s)
    f.block(out.m, 14.58, 7.72, 14.84, 7.86, 0, 0.12, IRON)
  }
  // the two balconies, mirrored like the whole house
  for (const [u0, u1] of [
    [0.86, 3.4],
    [14.66, 17.2],
  ]) {
    f.block(out.m, u0, 4.99, u1, 5.13, 0, 1.1, { mat: 'concrete', tint: '#a9a8a1' })
    f.block(out.hit, u0, 4.99, u1, 6.1, 0, 1.1, 'plain')
    rails(out.m, f, u0 + 0.05, u1 - 0.05, 0, 1.05, 5.13, 0.92, IRON, fine, 0.125)
    if (fine) out.stain('ledge', f, u0, 4.2, u1, 4.99, 0.5)
  }

  // the wall towards the yard of no. 15, and the one towards no. 19 with its glazed door and its leaded window
  const g = line(G, A, Z),
    h = line(B, C, Z),
    EMERALD = '#23805a',
    door = gridAt(
      {
        w: 3.1,
        h: 2.05,
        cols: [
          [0.95, [[0, 'leaf']]],
          [1.08, [[0.75, 'solid'], [0, 'glass']]],
          [1.07, [[0.75, 'solid'], [0, 'glass']]],
        ],
        frame: { mat: 'paint', tint: '#d9dad6' },
        fill: { mat: 'paint', tint: '#cfd0cc' },
        side: wall,
        deep: 0.14,
        e: 0.1,
        room: 'hall',
      },
      fine,
    ), // prettier-ignore
    sideA = [
      windows({ w: 1.02, h: 1.48, frame: GREEN, sashes: [0.5, 0.5], e: 0.07, deep: 0.16, side: wall, sill: SLATE, ledge: [0.06, 0.05, 0.1] }, fine)(2.85, 6.02),
      windows({ w: 1.06, h: 1.5, frame: GREEN, sashes: [0.5, 0.5], e: 0.07, deep: 0.16, side: wall, sill: SLATE, ledge: [0.06, 0.05, 0.1], lattice: [0.13, 0.19], room: 'hall' }, fine)(5.98, 4.52),
      windows({ w: 0.56, h: 1.48, frame: GREEN, e: 0.06, deep: 0.16, side: wall, sill: SLATE, ledge: [0.06, 0.05, 0.1] }, fine)(10.3, 6.02),
      door(4.2, 0.86),
    ], // prettier-ignore
    sideB = [
      windows({ w: 1.3, h: 1.5, frame: EMERALD, e: 0.08, deep: 0.1, side: wall, sill: SLATE, ledge: [0.05, 0.04, 0.06], lattice: [0.22, 0.12], room: 'hall' }, fine)(6.15, 4.7),
      windows({ w: 1.02, h: 1.48, frame: GREEN, e: 0.07, deep: 0.16, side: wall, sill: SLATE, ledge: [0.06, 0.05, 0.1] }, fine)(9.1, 6.02),
      windows({ w: 0.56, h: 1.48, frame: GREEN, e: 0.06, deep: 0.16, side: wall, sill: SLATE, ledge: [0.06, 0.05, 0.1] }, fine)(1.65, 6.02),
      door(4.6, 0.86),
    ] // prettier-ignore
  for (const [s, list] of [
    [g, sideA],
    [h, sideB],
  ] as const) {
    skin(out, s.f, rect(0, -0.6, s.L, EAVE), wall, list, fine, 0, 0.12)
    bump(out, s.f, 0, -0.6, s.L, EAVE)
    if (fine) foot(out, s.f, s.L, 0.3)
  }
  // the back above the terraces: as far as one can tell from the air, the same windows once more
  const r = line(C, G, Z)
  skin(out, r.f, rect(0, -0.4, r.L, EAVE), wall, [...[5.17, 7.71, 10.25, 12.83].map(u => upper(u, 5.98)), ...[2.61, 15.45].map(u => high(u, 5.15))], fine, 0, 0.12) // prettier-ignore
  bump(out, r.f, 0, -0.4, r.L, EAVE)
  for (const [q, u] of [
    [g.f, 4.0],
    [h.f, 4.4],
  ] as const)
    canopy(out, q, u, u + 3.5, 3.1, fine)

  // eaves, pipes, roof
  const M: V2 = [(G[0] + A[0]) / 2, (G[1] + A[1]) / 2]
  boxed(out, [M, A, B, C, G, M], REACH, Z + 7.76, Z + 8.22, BROWN, BROWN)
  if (fine) {
    pipe(out, f, 0.15, 7.8, 0.75, 0.36, { mat: 'paint', tint: '#b5b5ae' })
    pipe(out, h.f, 0.16, 7.8, 0.75, 0.36, { mat: 'paint', tint: '#5c5f60' })
  }
  const s: Slope = { at: 0, eave: EAVE, tan: TAN },
    SIENNA: Paint = { mat: 'roof-tile', tint: '#6a2f26' }
  dormer(out, f, s, 5.15, 6.1, 10.02, [[5.62, 0.72]], TILES, fine)
  dormer(out, f, s, 7.7, 8.65, 10.02, [[8.17, 0.72]], TILES, fine)
  dormer(out, f, s, 10.1, 13.75, 10.12, [[10.62, 0.84], [11.5, 0.8], [12.34, 0.8], [13.2, 0.84]], SIENNA, fine) // prettier-ignore
  // the hips at both ends are steeper than the long sides
  const ne: Slope = { at: 0, eave: EAVE, tan: 0.995 },
    sw: Slope = { at: 0, eave: EAVE, tan: 1.2 }
  dormer(out, g.f, ne, 6.2, 7.15, 10.2, [[6.67, 0.72]], TILES, fine, 1.2)
  dormer(out, h.f, sw, 5.4, 6.35, 10.2, [[5.87, 0.72]], TILES, fine, 1.0, EMERALD)
  if (fine) {
    roofWindow(out, f, 3.45, 1.7, EAVE, TAN)
    roofWindow(out, h.f, 3.6, 1.0, EAVE, 1.2, 0.55, 0.9)
    // towards the garden: three roof windows, and the glazed hatch to a terrace cut into the slope
    roofWindow(out, r.f, 2.0, 3.0, EAVE, TAN, 0.7, 1.1)
    roofWindow(out, r.f, 10.6, 4.3, EAVE, TAN, 0.7, 1.1)
    roofWindow(out, r.f, 14.2, 1.4, EAVE, TAN, 0.7, 1.1)
    roofWindow(out, r.f, 6.3, 2.2, EAVE, TAN, 1.9, 1.9)
    roofWindow(out, h.f, 7.6, 0.9, EAVE, 1.2, 0.7, 1.1)
  }
  const ridge = Math.atan2(6.72, 7.86),
    SOOT: Paint = { mat: 'plaster', tint: '#786a60' }
  chimney(out, 175.65, 208.55, 69, 70.4, 1.15, 0.62, ridge, SOOT, 0)
  chimney(out, 168.65, 202.55, 69, 70.3, 0.95, 0.62, ridge, SOOT, 0)
  if (fine) {
    const mast: V3 = [175.45, 208.35, 70.4]
    tube(out.m, [mast, [mast[0], mast[1], 72.6]], 0.02, 5, ZINC, true)
    for (const [z, n] of [
      [71.7, 5],
      [72.45, 4],
    ])
      for (let i = 0; i < n; i++) {
        const t = -0.5 + i * 0.28
        tube(out.m, [[mast[0] + t - 0.14, mast[1] + 0.3 + t * 0.4, z], [mast[0] + t + 0.14, mast[1] - 0.3 + t * 0.4, z]], 0.006, 4, ZINC) // prettier-ignore
      }
  }
  back(out, fine)
  garages(out, fine)
  garden(out, f, fine)
  return out
}

/** A canopy of white steel with a pane on it, held by two rods. */
function canopy(out: Part, f: Face, u0: number, u1: number, v: number, fine: boolean) {
  const P: Paint = { mat: 'paint', tint: '#dfe1de' },
    m = out.m
  f.block(m, u0, v, u1, v + 0.09, 0.94, 1.0, P)
  for (const u of [u0, (u0 + u1) / 2, u1]) f.block(m, u - 0.03, v, u + 0.03, v + 0.09, 0, 0.94, P)
  out.clear.face([f.at(u0, v + 0.1, 1.05), f.at(u1, v + 0.1, 1.05), f.at(u1, v + 0.22, 0), f.at(u0, v + 0.22, 0)], {
    mat: 'plain',
    tint: '#dfe9e6',
  })
  if (!fine) return
  for (const u of [u0, (u0 + u1) / 2, u1]) tube(m, [f.at(u, v + 0.52, 0), f.at(u, v + 0.07, 0.95)], 0.014, 5, P)
  f.block(m, u0, v + 0.46, u1, v + 0.52, 0, 0.04, P)
}

/** One storey towards the garden: terraces on both sides of a glass roof. */
function back(out: Part, fine: boolean) {
  const low: BuildingEdit = {
    ...BARE,
    style: 'house-plaster',
    wall,
    roof: TAR,
    floors: 1,
    eave: 0.15,
    win: { frame: '#d9dad6', w: 1.9, h: 2.1, sill: 0.15, sashes: 2, transom: 0, bars: [1, 1] },
  }
  for (const p of [PLAN.b0eda, PLAN.b509d, PLAN.bc8dc])
    out.put(house(p, p === PLAN.bc8dc ? { ...low, roof: { mat: 'metal', tint: '#9aa3a3' } } : low, [], fine), [0, 0, 0])
  for (const [a, b, c, z] of [
    [[183.21, 207.03], [184.74, 205.24], [177.85, 199.34], 62.12],
    [[174.55, 196.51], [171.03, 193.5], [169.49, 195.3], 62.1],
  ] as [V2, V2, V2, number][])
    // prettier-ignore
    for (const [p, q] of [
      [a, b],
      [b, c],
    ])
      rods(out.m, [p[0], p[1], z], [q[0], q[1], z], 0.95, IRON, fine)
}

/** The flat garage in the yard of no. 17, a terrace with a balustrade of glass on it, and the one behind no. 15. */
function garages(out: Part, fine: boolean) {
  const edit: BuildingEdit = { ...BARE, style: 'garage', wall, roof: TAR, eave: 0.05, parapet: 0 },
    P: Paint = { mat: 'paint', tint: '#dcdcd7' },
    a: V2 = [168.27, 196.73],
    b: V2 = [164.99, 193.91],
    { f, L } = line(a, b, Z)
  out.put(house(PLAN.bataE, edit, [[a, b]], fine), [0, 0, 0])
  const gate = (w: number, h: number) =>
      gridAt({ w, h, cols: [[w, [[0, 'solid']]]], frame: P, fill: P, side: wall, deep: 0.16, e: 0.05 }, fine),
    slats = (q: Face, u0: number, v0: number, w: number, h: number) => {
      if (fine) for (let v = v0 + 0.14; v < v0 + h - 0.05; v += 0.145) q.block(out.m, u0 + 0.06, v - 0.006, u0 + w - 0.06, v + 0.006, -0.18, -0.172, { mat: 'paint', tint: '#a9aaa5' })
    } // prettier-ignore
  skin(out, f, rect(0, -0.3, L, 3.6), wall, [gate(2.75, 2.5)(1.27, 0.93)], fine, 0, 0.3)
  slats(f, 1.27, 0.93, 2.75, 2.5)
  bump(out, f, 0, -0.3, L, 3.6)
  f.block(out.m, 0, 3.46, L + 0.05, 3.78, 0, 0.3, P)
  f.block(out.m, -0.02, 3.78, L + 0.07, 3.85, -0.2, 0.33, { mat: 'metal', tint: '#50555a' })
  const pane = (p: V3, q: V3) =>
    out.clear.face([p, q, [q[0], q[1], q[2] + 0.92], [p[0], p[1], p[2] + 0.92]], { mat: 'plain', tint: '#cfe0dc' })
  const z = Z + 3.84,
    [x0, y0] = there(f, 0.1, 0.1),
    [x1, y1] = there(f, L - 0.05, 0.1),
    [x2, y2] = there(f, L - 0.05, -5.9)
  for (let i = 0; i < 4; i++) {
    const [s, t] = [i / 4 + 0.006, (i + 1) / 4 - 0.006]
    pane([x0 + (x1 - x0) * s, y0 + (y1 - y0) * s, z], [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, z])
    pane([x1 + (x2 - x1) * s, y1 + (y2 - y1) * s, z], [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t, z])
  }
  const n = line([184.71, 212.45], [182.25, 210.32], Z)
  out.put(house(PLAN.bataL, edit, [[[184.71, 212.45], [182.25, 210.32]]], fine), [0, 0, 0]) // prettier-ignore
  skin(out, n.f, rect(0, -0.3, n.L, 3.33), wall, [gate(2.5, 2.15)(0.38, 0.1)], fine, 0, 0.3)
  slats(n.f, 0.38, 0.1, 2.5, 2.15)
  bump(out, n.f, 0, -0.3, n.L, 3.33)
}

/** Gate, pillars and the ivy wall before the yard of no. 15; a low fence towards no. 19. Hedges come from the block's recipe. */
function garden(out: Part, f: Face, fine: boolean) {
  const D = 3.2,
    at = (u: number, d = D): V2 => there(f, u, d),
    turn = Math.atan2(f.t[1], f.t[0]),
    CREAM = plaster('#c3bca8'),
    GREY: Paint = { mat: 'concrete', tint: '#9a978f' },
    BLACK: Paint = { mat: 'paint', tint: '#2f3132' },
    m = out.m,
    up = ([x, y]: V2, h: number): V3 => [x, y, ground(x, y) + h]
  // the sliding gate: a closed strip below, rods above
  const [a, b] = [at(-4.6), at(-0.68)]
  curb(out, [a, b], 0.07, 0.47, BLACK, null, fine)
  rods(m, up(a, 0.45), up(b, 0.45), 1.5, BLACK, fine, 0.125, 0.018)
  solid(out, [a, b], 1.9)
  box(m, up(at(-0.78), 0.4), 0.09, 0.09, 1.55, turn, { mat: 'paint', tint: '#dddedb' })
  pillar(out, at(-0.2), turn, 0.9, 1.88, CREAM, CREAM, fine, 0)
  // the wall one hardly sees for ivy, its plastered end, a pillar of concrete and a white gate to the neighbour's drive
  const wallAt = line(at(-8.65), at(-4.6), ground(...at(-6.6)))
  curb(out, [at(-8.65), at(-4.62)], 0.24, 1.95, CREAM, null, fine)
  solid(out, [at(-8.65), at(-4.6)], 2)
  coat(out, new Face(wallAt.f.at(0, 0, 0.12), wallAt.f.n, wallAt.f.t), [[-0.1, 0.05], [3.2, 0.05], [3.25, 1.3], [4.1, 1.5], [4.15, 2.3], [-0.1, 2.35]], fine, { thick: 0.34, seed: 'yard' }) // prettier-ignore
  const inner = new Face(wallAt.f.at(wallAt.L, 0, -0.12), [-wallAt.f.n[0], -wallAt.f.n[1], 0])
  coat(out, inner, [[0, 0.9], [4.1, 0.5], [4.1, 2.35], [0, 2.3]], fine, { thick: 0.3, dense: 70, seed: 'inside' }) // prettier-ignore
  pillar(out, at(-9.02), turn, 0.72, 1.62, GREY, GREY, fine, 0)
  const [c, e] = [at(-12.3), at(-9.45)],
    PALE: Paint = { mat: 'paint', tint: '#dcdedb' }
  rods(m, up(c, 0.08), up(e, 0.08), 1.45, PALE, fine, 0.16, 0.035)
  for (const q of [c, e]) box(m, up(q, 0), 0.07, 0.07, 1.6, turn, PALE)
  solid(out, [c, e], 1.5)
  // a sign board of the people in the house, here without its words
  const [x, y] = at(-6.55, D + 0.5)
  box(m, [x, y, ground(x, y) - 0.1], 1.5, 0.3, 2.72, turn, { mat: 'paint', tint: '#4a4c4d' })
  const board = line(at(-7.22, D + 0.66), at(-5.88, D + 0.66), ground(x, y))
  board.f.panel(m, 0, 0.72, board.L, 1.95, 0, { mat: 'paint', tint: '#c3c4bf' })
  board.f.panel(m, 0, 2.0, board.L, 2.52, 0, { mat: 'paint', tint: '#dcddda' })
  box(out.hit, [x, y, ground(x, y) - 0.1], 1.5, 0.3, 2.72, turn)
  // where the hedge ends
  pillar(out, at(9.75, 2.5), turn, 0.3, 0.72, GREY, GREY, fine, 0)
  // the yard of no. 17 is open to the street; towards no. 19 runs a low railing
  const [p, q]: V2[] = [
    [157.3, 202.9],
    [164.4, 195.6],
  ]
  curb(out, [p, q], 0.14, 0.1, GREY, null, fine)
  rods(m, up(p, 0.08), up(q, 0.08), 0.78, { mat: 'metal', tint: '#8a8f92' }, fine, 0.13)
  solid(out, [p, q], 0.85)
}
