// The garden side of Körnerstraße 12, 14 and 16: flat dormers along the eaves with a strip of sheet metal behind them, two roof terraces
// cut into the ridge, a third one before a box on the roof, balconies as wide as a room, and the tower of balconies in the corner of no. 16.
//
// MEASURED: places and widths from the aerial picture (10 cm, so about 20 cm), heights from the surface model (a point every metre, so
// 0.5 m). GUESSED: every window and door, the railings, the downpipes, the lower balconies, which the upper ones hide from above, and the
// colour of the dormers. No free photo shows this side.
import type { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { prism, type Face } from '../../../../../kit/shapes.ts'
import { bump, foot, line, pipe, plate, rect, roofWindow, skin, windows, type P3 } from './fronts.ts'
import { rails } from './haus.ts'
import { BRICK, FRAME, HUNG, LEAD, PAINT, PIPE, passage, SHADE, slanted, win } from './kreuz-ziegel.ts'
import { kasten, stack, type Kasten } from './nord-rear.ts'
import { spot } from './plain.ts'

export const PALE: Paint = { mat: 'paint', tint: '#c4c5c0' },
  DECK: Paint = { mat: 'paving', tint: '#8d8a82' }

/** A piece cut out of a roof from ridge to slope: along the front from u0 to u1, in depth from d0 back to d1 (both negative). */
export type Cut = { u0: number; u1: number; d0: number; d1: number }

/** What is left of a roof plane on one side of a line: where `k` (0 is u, 1 is d) is at most `at`, or at least, if `over`. */
function clip(q: readonly P3[], k: 0 | 1, at: number, over: boolean): P3[] {
  const side = (p: P3) => (over ? p[k] - at : at - p[k]),
    out: P3[] = []
  q.forEach((a, i) => {
    const b = q[(i + 1) % q.length],
      [s, t] = [side(a), side(b)]
    if (s >= 0) out.push(a)
    if (s * t < 0) {
      const w = s / (s - t)
      out.push([a[0] + (b[0] - a[0]) * w, a[1] + (b[1] - a[1]) * w, a[2] + (b[2] - a[2]) * w])
    }
  })
  return out
}
/** Is it more than a line? */
const real = (q: readonly P3[]) =>
  Math.abs(
    q.reduce((s, [u, d], i) => {
      const [x, y] = q[(i + 1) % q.length]
      return s + u * y - x * d
    }, 0),
  ) > 0.02
/** The planes of a roof without the piece that was cut out. */
export const without = (roofs: readonly (readonly P3[])[], c: Cut): P3[][] =>
  roofs
    .flatMap(q => {
      const mid = clip(clip(q, 0, c.u0, true), 0, c.u1, false)
      return [clip(q, 0, c.u0, false), clip(q, 0, c.u1, true), clip(mid, 1, c.d0, true), clip(mid, 1, c.d1, false)]
    })
    .filter(q => q.length > 2 && real(q))

/** Shape of a roof with one ridge: `deep` from wall to wall, the ridge at the share `at` of it. */
export type Dach = { eave: number; ridge: number; deep: number; at: number }
/** Top of the tiles `d` behind the front (negative). The kit lays them 10 cm above the plane. */
const top = (r: Dach, d: number) => {
  const R = -r.deep * r.at
  return 0.1 + (d > R ? r.eave + (d / R) * (r.ridge - r.eave) : r.eave + ((d + r.deep) / (R + r.deep)) * (r.ridge - r.eave))
}
/** The terrace in the hole: floor, four walls hung with tiles, sheet metal along the edge. */
function terrace(out: Part, f: Face, c: Cut, r: Dach, floor: number, fine: boolean) {
  const m = out.m,
    R = -r.deep * r.at,
    { u0, u1, d0, d1 } = c,
    edge: V2[] = [
      [d0, top(r, d0)],
      [R, top(r, R)],
      [d1, top(r, d1)],
    ],
    side = (u: number): V3[] => [f.at(u, floor, d0), ...edge.map(([d, v]) => f.at(u, v, d)), f.at(u, floor, d1)]
  m.face([f.at(u0, floor, d0), f.at(u1, floor, d0), f.at(u1, floor, d1), f.at(u0, floor, d1)], DECK)
  m.face(side(u0), HUNG)
  m.face(side(u1).reverse(), HUNG)
  m.face([f.at(u0, floor, d1), f.at(u1, floor, d1), f.at(u1, edge[2][1], d1), f.at(u0, edge[2][1], d1)], HUNG)
  m.face([f.at(u1, floor, d0), f.at(u0, floor, d0), f.at(u0, edge[0][1], d0), f.at(u1, edge[0][1], d0)], HUNG)
  if (!fine) return
  const w = 0.14,
    strip = (a: number, b: number, [d, v]: V2, [e, h]: V2) =>
      plate(m, f, [[a, d, v - 0.1], [b, d, v - 0.1], [b, e, h - 0.1], [a, e, h - 0.1]], LEAD, LEAD, fine, 0.15) // prettier-ignore
  for (const [a, b] of [
    [u0 - w, u0 + 0.03],
    [u1 - 0.03, u1 + w],
  ])
    for (const i of [0, 1]) strip(a, b, edge[i], edge[i + 1])
  strip(u0 - w, u1 + w, [d0 + w, top(r, d0 + w)], [d0 - 0.03, edge[0][1]])
  strip(u0 - w, u1 + w, [d1 + 0.03, edge[2][1]], [d1 - w, top(r, d1 - w)])
}
/** The strip of sheet metal that joins the tops of the dormers with the tiles above them, from u0 to u1, between two depths. */
const metal = (out: Part, f: Face, u0: number, u1: number, [d, v]: V2, [e, w]: V2, fine: boolean) =>
  plate(out.m, f, [[u0, d, v], [u1, d, v], [u1, e, w], [u0, e, w]], LEAD, LEAD, fine, 0.05) // prettier-ignore

/** A railing along a front between two heights, `d` before it. */
export function rail(m: Mesh, f: Face, u0: number, u1: number, d: number, v0: number, v1: number, fine: boolean) {
  const p: Paint = { mat: 'metal', tint: '#8d9194' }
  f.block(m, u0, v1 - 0.035, u1, v1, d - 0.02, d + 0.02, p)
  if (!fine) return
  f.block(m, u0, v0 + 0.06, u1, v0 + 0.085, d - 0.012, d + 0.012, p)
  const n = Math.max(1, Math.round((u1 - u0) / 0.115))
  for (let i = 0; i <= n; i++) {
    const u = u0 + ((u1 - u0) * i) / n,
      // every tenth bar is a post that carries the rail
      [w, low] = i % 10 && i < n ? [0.006, v0 + 0.06] : [0.016, v0]
    f.block(m, u - w, low, u + w, v1 - 0.03, d - w, d + w, p)
  }
}

/** A glazed door to a balcony or the garden, two leaves of unequal width, and a window; `v` is the floor. */
export const door = (out: Part, g: Face, fine: boolean, u0: number, u1: number, v: number, seed: number) =>
  win(out, g, fine, u0, v + 0.06, u1, v + 2.2, { sashes: u1 - u0 > 1.2 ? [0.42, 0.58] : undefined, sill: null, room: 'home', seed })
export const fenster = (out: Part, g: Face, fine: boolean, u0: number, u1: number, v: number, seed: number, shut = 0) =>
  win(out, g, fine, u0, v + 0.92, u1, v + 2.2, { sashes: u1 - u0 > 1.05 ? [0.5, 0.5] : undefined, seed }, shut)
/** The small window of a bathroom, high up in the wall. */
export const bath = (out: Part, g: Face, fine: boolean, u: number, v: number, seed: number) =>
  win(out, g, fine, u - 0.3, v + 1.4, u + 0.3, v + 2.2, { seed })

/** The flat dormers of a row, all with the same top. */
const boxes = (out: Part, f: Face, z: number, list: readonly Partial<Kasten>[], all: Omit<Kasten, 'u0' | 'u1'>, fine: boolean) => {
  for (const o of list) kasten(out, f, z, { u0: 0, u1: 1, sill: 0.5, h: 1.25, w: 1.15, wall: HUNG, ...all, ...o }, fine)
}

export const CUT12: Cut = { u0: 1.4, u1: 4.6, d0: -3.6, d1: -7.7 },
  CUT14: Cut = { u0: 10.8, u1: 14.2, d0: -3.6, d1: -7.6 }

/** No. 12. `c` are the two corners of its back wall, left and right as seen from the garden. */
export function rear12(out: Part, f: Face, c: readonly [V2, V2], r: Dach, fine: boolean) {
  const Z = f.o[2],
    { f: g, L } = line(c[0], c[1], Z),
    F = [0.75, 3.5, 6.2]
  skin(
    out,
    g,
    rect(0, -0.6, L, r.eave),
    BRICK,
    F.flatMap((v, k) => [
      k ? door(out, g, fine, 1.1, 2.9, v, k + 12) : door(out, g, fine, 1.1, 2.05, v, 1),
      fenster(out, g, fine, k ? 3.3 : 2.6, 4.0, v, k + 3),
      door(out, g, fine, 4.9, 7.1, v, k + 6),
      fenster(out, g, fine, 8.0, 9.25, v, k + 9, k === 1 ? 0.45 : 0),
    ]),
    fine,
    0,
    0.3,
  )
  bump(out, g, 0, -0.6, L, r.eave)
  boxes(out, f, Z, [{ u0: 5.95, u1: 9.35, at: [0.9, 2.5] }, { u0: 0.75, u1: 4.25, at: [0.95, 2.55] }], { near: 9.9, far: 11.75, low: r.eave, top: 11.3 }, fine) // prettier-ignore
  metal(out, f, 0.15, L - 0.1, [-8.85, top(r, -8.85) - 0.02], [-10.0, 11.27], fine)
  terrace(out, f, CUT12, r, 11.6, fine)
  stack(out, f, Z, 6.0, 9.4, r.deep, 2.1, F.slice(1), fine)
  stack(out, f, Z, 0.55, 5.8, r.deep, 2.1, F.slice(1), fine)
  if (!fine) return
  for (const u of [1.6, 2.5]) roofWindow(out, g, u, 4.1, r.eave, 0.894, 0.72, 1.1)
  roofWindow(out, g, 4.15, 4.4, r.eave, 0.894, 0.78, 0.9)
  for (const u of [0.25, L - 0.2]) pipe(out, g, u, r.eave - 0.1, 0.4, 0.12, PIPE)
  foot(out, g, L, 0.7)
}

/** No. 14: the drive from the street comes out under its right half. */
export function rear14(out: Part, f: Face, c: readonly [V2, V2], r: Dach, fine: boolean) {
  const Z = f.o[2],
    { f: g, L } = line(c[0], c[1], Z),
    F = [1.05, 3.7, 6.35]
  skin(
    out,
    g,
    rect(0, -0.6, L, r.eave),
    BRICK,
    [
      ...F.flatMap((v, k) => [
        door(out, g, fine, 1.0, 2.9, v, k + 20),
        fenster(out, g, fine, 3.25, 4.15, v, k + 23),
        ...(k ? [bath(out, g, fine, 5.15, v, k + 26)] : [door(out, g, fine, 4.75, 5.7, v, 26)]),
        door(out, g, fine, 6.3, 8.3, v, k + 29),
        ...(k ? [fenster(out, g, fine, 8.8, 9.9, v, k + 32, k === 2 ? 0.6 : 0), door(out, g, fine, 10.7, 12.6, v, k + 35), fenster(out, g, fine, 13.75, 14.85, v, k + 38)] : []), // prettier-ignore
      ]),
      passage(out, g, fine, 9.95, 0.9, 14.5, 3.05, 5.5),
    ],
    fine,
    0,
    0.3,
  )
  bump(out, g, 0, -0.6, L, r.eave)
  const all = { near: 10.1, far: 11.75, low: r.eave, top: 11.4 }
  boxes(out, f, Z, [{ u0: 11.2, u1: 14.5, at: [0.9, 2.4] }, { u0: 6.2, u1: 9.4, at: [0.85, 2.35] }, { u0: 1.0, u1: 4.3, near: 10.75, at: [0.9, 2.4] }], all, fine) // prettier-ignore
  metal(out, f, 4.45, L - 0.15, [-9.15, top(r, -9.15) - 0.02], [-10.25, 11.37], fine)
  terrace(out, f, CUT14, r, 11.7, fine)
  // the box on the roof, and the terrace between it and the eaves
  kasten(out, f, Z, { u0: 1.0, u1: 4.3, near: 8.8, far: 10.8, low: r.eave, top: 11.42, rail: true, wall: HUNG }, fine)
  kasten(out, f, Z, { u0: 1.0, u1: 4.3, near: 6.1, far: 8.85, low: 11.0, top: 14.45, sill: 0.5, h: 2.2, w: 1.35, at: [0.9, 2.4], wall: PALE }, fine) // prettier-ignore
  stack(out, f, Z, 11.0, 14.7, r.deep, 2.4, F.slice(1), fine)
  stack(out, f, Z, 5.2, 9.5, r.deep, 2.2, F.slice(1), fine)
  stack(out, f, Z, 2.0, 5.1, r.deep, 2.3, F.slice(1), fine)
  if (!fine) return
  roofWindow(out, g, 8.7, 5.1, r.eave, 0.86, 0.66, 0.8)
  for (const u of [0.25, 9.7, L - 0.2]) pipe(out, g, u, r.eave - 0.1, u === 9.7 ? 3.0 : 0.5, 0.12, PIPE)
  foot(out, g, L, 0.7)
}

/** A dormer with a gable of its own on the slope of the wing of no. 16. It looks along the front of the house: `u` is its face, `back` where
 *  its ridge ends, `s` 1 if it looks to higher u. Middle, and both eaves, as depth and height; `slope` is the roof it stands on. */
function giebel(
  out: Part,
  f: Face,
  o: { u: number; back: number; s: 1 | -1; ridge: V2; near: V2; far: V2 },
  slope: (u: number) => number,
  list: readonly number[],
  fine: boolean,
) {
  // prettier-ignore
  const m = out.m,
    { u, back, s, ridge, near, far } = o,
    // seen from before it: at s = 1 the far eaves are on the right
    [l, r] = s > 0 ? [near, far] : [far, near],
    { f: g, L } = line(spot(f, u, l[0]), spot(f, u, r[0]), f.o[2]),
    low = slope(u) - 0.05,
    mid = Math.abs(ridge[0] - l[0]),
    pane = windows({ w: 1.0, h: 1.25, frame: FRAME, e: 0.07, deep: 0.08, side: PAINT, sill: PAINT, sashes: [0.5, 0.5] }, fine)
  skin(out, g, [[0, low], [L, low], [L, r[1]], [mid, ridge[1]], [0, l[1]]], BRICK, list.map(x => pane(x, low + 0.55)), fine, 0, 0) // prettier-ignore
  // where the eaves of each side run into the slope
  const run = (v: number) => {
      let w = back
      for (let i = 0; i < 400 && slope(w) > v; i++) w += s * 0.02
      return w
    },
    R = u + s * 0.14
  for (const [q, left] of [
    [l, true],
    [r, false],
  ] as const) {
    const a = run(q[1]),
      cheek: V3[] = [f.at(u, low, q[0]), f.at(u, q[1], q[0]), f.at(a, q[1], q[0])],
      tiles: P3[] = [
        [R, ridge[0], ridge[1]],
        [back, ridge[0], ridge[1]],
        [a, q[0], q[1]],
        [R, q[0], q[1]],
      ],
      turn = left === s > 0
    m.face(turn ? cheek : [...cheek].reverse(), BRICK)
    m.face(turn ? [...cheek].reverse() : cheek, BRICK)
    // `plate` wants its corners counter-clockwise from above, with u to the right and the street below
    const area = tiles.reduce((t, [x, d], i) => t + x * tiles[(i + 1) % 4][1] - tiles[(i + 1) % 4][0] * d, 0)
    plate(m, f, area < 0 ? tiles : [...tiles].reverse(), { mat: 'roof-tile', tint: '#6b3b31' }, SHADE, fine, 0.1)
  }
}

/** Back of no. 16: its main wall left of the wing, the gable of the wing and its southern wall, as lines for `closed`. */
export const edges16 = (f: Face, L: number): [V2, V2][] => [
  [spot(f, L, -11.85), spot(f, 17, -11.85)],
  [spot(f, 17, -16.7), spot(f, 6.5, -16.7)],
  [spot(f, 6.5, -16.7), spot(f, 6.5, -6.7)],
]
/** Top of the low extension south of the wing. */
const ROOF16 = 3.6
/** That extension, as the survey has it: as long as the wing, 2.9 m deep, with a flat roof. Its bay comes to a point in the garden and
 *  carries a balcony. `c` is the wall it stands on, `q` the same wall seen from within. */
function annex16(out: Part, c: Face, q: Face, fine: boolean) {
  const m = out.m,
    Z = c.o[2],
    deep = 2.9,
    [l, tip, r]: V2[] = [
      [4.25, deep],
      [5.45, 4.05],
      [6.3, deep],
    ],
    at = ([u, d]: V2): V2 => [c.at(u, 0, d)[0], c.at(u, 0, d)[1]]
  kasten(out, q, Z, { u0: 0, u1: 10, near: 0, far: deep, low: -0.6, top: ROOF16, sill: 1.5, h: 2.15, w: 1.7, at: [1.5, 3.2, 8.2], wall: BRICK }, fine) // prettier-ignore
  for (const [a, b, seed] of [
    [l, tip, 92],
    [tip, r, 93],
  ] as [V2, V2, number][]) {
    const { f, L } = line(at(a), at(b), Z)
    slanted(out, f, 0, -0.6, L, ROOF16, BRICK, [win(out, f, fine, L / 2 - 0.45, 1.6, L / 2 + 0.45, 3.05, { seed })], fine, 0)
    bump(out, f, 0, -0.6, L, ROOF16)
    rail(m, f, 0.02, L - 0.02, -0.08, ROOF16 + 0.16, ROOF16 + 1.15, fine)
  }
  prism(m, [[4.25, 0], l, [5.45, 4.11], r, [6.3, 0]].map(p => at(p as V2)), Z + ROOF16 - 0.14, Z + ROOF16 + 0.16, PALE, DECK) // prettier-ignore
  for (const u of [l[0], r[0]]) {
    const { f, L } = line(at([u, 0]), at([u, deep]), Z)
    rail(m, f, 0.05, L, 0, ROOF16 + 0.16, ROOF16 + 1.15, fine)
  }
}
export function rear16(out: Part, f: Face, L: number, fine: boolean) {
  const Z = f.o[2],
    E = 10.35,
    F = [0.75, 3.5, 6.2, 8.95],
    [a, b, c] = edges16(f, L).map(([p, q]) => line(p, q, Z))
  skin(
    out,
    a.f,
    // it leaves room for the box on top
    [[0, -0.6], [a.L, -0.6], [a.L, E], [a.L - 0.12, E], [a.L - 0.12, 9], [0.38, 9], [0.38, E], [0, E]], // prettier-ignore
    BRICK,
    F.slice(0, 3).flatMap((v, k) => [fenster(out, a.f, fine, 0.9, 2.2, v, k + 50), door(out, a.f, fine, 3.55, 5.3, v, k + 53)]),
    fine,
    0,
    0.3,
  )
  bump(out, a.f, 0, -0.6, a.L, E)
  // the top floor is a box with a flat roof that stands flush on the wall
  kasten(out, f, Z, { u0: 17.15, u1: L - 0.35, near: 9.7, far: 11.93, low: 8.95, top: 12.25, sill: 0.08, h: 2.15, w: 1.15, at: [1.3, 3.9], wall: HUNG }, fine) // prettier-ignore
  // balconies in the corner: each one reaches less far into the garden than the one below
  for (const [v, deep] of [
    [3.5, 4.5],
    [6.2, 3.5],
    [8.95, 2.45],
  ])
    stack(out, f, Z, 17.08, 19.6, 11.85, deep, [v], fine)
  // gable of the wing
  skin(
    out,
    b.f,
    [[0, -0.6], [b.L, -0.6], [b.L, E], [5.5, 16.1], [0, E]], // prettier-ignore
    BRICK,
    [
      ...F.slice(0, 3).flatMap((v, k) => [
        fenster(out, b.f, fine, 1.1, 2.4, v, k + 60, k === 2 ? 0.35 : 0),
        bath(out, b.f, fine, 4.3, v, k + 63),
        door(out, b.f, fine, 6.8, 8.6, v, k + 66),
        fenster(out, b.f, fine, 9.1, 10.0, v, k + 69),
      ]),
      ...[3.2, 6.4].map((u, k) => fenster(out, b.f, fine, u, u + 1.3, 8.95, k + 72)),
      win(out, b.f, fine, 5.1, 12.6, 5.9, 13.7, { seed: 75 }),
    ],
    fine,
    0,
    0.3,
  )
  bump(out, b.f, 0, -0.6, b.L, E)
  stack(out, f, Z, 6.7, 10.7, 16.7, 0.45, F.slice(1, 3), fine)
  // southern wall of the wing, with two balconies in the corner
  skin(
    out,
    c.f,
    // a little into the wall it meets: the sun finds every crack in a corner
    [[0, -0.6], [c.L + 0.05, -0.6], [c.L + 0.05, 15.4], [4.85, E], [0, E]], // prettier-ignore
    BRICK,
    [
      ...F.slice(1, 3).map((v, k) => fenster(out, c.f, fine, 1.1, 2.4, v, k + 81)),
      door(out, c.f, fine, 4.6, 6.0, ROOF16 + 0.1, 84),
      fenster(out, c.f, fine, 3.9, 5.2, F[2], 85),
      door(out, c.f, fine, 6.9, 8.0, F[2], 86),
      door(out, c.f, fine, 8.7, 9.7, F[3], 87),
      fenster(out, c.f, fine, 7.0, 8.1, F[1], 88),
    ],
    fine,
    0,
    0.3,
  )
  bump(out, c.f, 0, -0.6, c.L, E)
  // behind the thin wall in the corner a dark sheet, else the sun draws a bright line where the two walls meet
  const w = line(spot(f, 6.45, -6.28), spot(f, 0.3, -6.28), Z)
  if (fine) w.f.panel(out.m, 0, -0.6, w.L, 12, 0, { mat: 'plain', tint: '#1d1b19' })
  const q = line(spot(f, 6.5, -6.7), spot(f, 6.5, -16.7), Z).f
  stack(out, q, Z, 0.05, 1.75, 0, 2.3, [F[3]], fine)
  stack(out, q, Z, 1.8, 3.6, 0, 2.4, [F[2]], fine)
  annex16(out, c.f, q, fine)
  // the two dormers of the wing
  giebel(out, f, { u: 15.45, back: 11.6, s: 1, ridge: [-10.9, 16.0], near: [-9.6, 14.7], far: [-15.6, 13.9] }, u => 16.1 - (u - 11.5) * 1.045, [2.3, 4.2], fine) // prettier-ignore
  giebel(out, f, { u: 8.15, back: 10.9, s: -1, ridge: [-12, 15.4], near: [-10.7, 14.2], far: [-13.3, 14.2] }, u => 16.1 - (11.5 - u) * 1.15, [1.3], fine) // prettier-ignore
  if (!fine) return
  for (const u of [1.4, 2.5]) roofWindow(out, a.f, u, 3.6, E, 0.983, 0.9, 0.75)
  pipe(out, a.f, 0.3, E - 0.1, 0.4, 0.12, PIPE)
  for (const u of [0.2, b.L - 0.2]) pipe(out, b.f, u, E - 0.1, 0.4, 0.12, PIPE)
  foot(out, a.f, a.L, 0.7)
  foot(out, b.f, b.L, 0.7)
  foot(out, c.f, c.L, 0.7)
}
