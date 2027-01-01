// The new apartment house between Bismarckallee 23 and Körnerstraße: pale long bricks, three to four storeys stepping down to the lake,
// windows in white surrounds, loggias, terraces behind parapets, and low walls of the same brick along the pavement.
//
// The survey does not know it yet, so it has no body to hide. MEASURED: outline, heights of all roofs and terraces from the surface model and
// the true orthophoto (Geobasis NRW, dl-de/zero-2-0); the sides that face the street from frames of the drive of 29 August 2025, whose
// cameras were solved on those edges (2 to 4 pixels of 1920, good to 10 or 20 cm). Guessed: all windows towards the garden, and the last two
// columns of windows towards Körnerstraße.
//
// Places are given in the building's own grid: p along the street to the north-east, q away from the street, both from the corner of no. 23.
import type { Opening } from '../../../../../kit/classical.ts'
import { Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { Face, prism, random, sweep, tube } from '../../../../../kit/shapes.ts'
import { bump, curb, flush, gap, gridAt, line, recess, rect, skin, solid, windows } from './fronts.ts'
import { border, plaster } from './haus.ts'
import { ground } from './plans.ts'

const Z = 57,
  O: V2 = [89.16, 154.64],
  at = (p: number, q: number): V2 => [O[0] + 0.8687 * p + 0.4953 * q, O[1] + 0.4953 * p - 0.8687 * q],
  BRICK = flush('#c5c1c0'),
  ODD = ['#918b84', '#9c968f', '#aaa49c', '#87817b'],
  WHITE = plaster('#dcdcd8'),
  COPE: Paint = { mat: 'paint', tint: '#cfcfca' },
  CREAM = plaster('#cfc9bb'),
  COAL: Paint = { mat: 'paint', tint: '#34373a' },
  PALE = '#c9cac6',
  DECK: Paint = { mat: 'paving', tint: '#6c6b68' },
  GRAVEL: Paint = { mat: 'roof-flat', tint: '#7c7d78' }

/** The four kinds of walls, each read from its left end as one sees it from outside. */
const street = (q: number, p0: number, p1: number) => line(at(p1, q), at(p0, q), Z), // u = p1 - p
  east = (p: number, q0: number, q1: number) => line(at(p, q1), at(p, q0), Z), // u = q1 - q
  garden = (q: number, p0: number, p1: number) => line(at(p0, q), at(p1, q), Z), // u = p - p0
  west = (p: number, q0: number, q1: number) => line(at(p, q0), at(p, q1), Z) // u = q - q0

/** Single darker stones, as they come from the kiln: three or four to the square metre of the box u0, v0, u1, v1. */
function odd(out: Part, f: Face, [u0, v0, u1, v1]: readonly [number, number, number, number], list: readonly Opening[]) {
  const q = random(`${u0} ${v1} ${f.o[0]} odd`),
    holes = list.map(h => {
      const r = h.ring(f, h.u, h.v).map(p => f.uv(p)),
        [a, b] = [r.map(p => p[0]), r.map(p => p[1])]
      // the white surrounds stay clean
      return [Math.min(...a) - 0.36, Math.min(...b) - 0.36, Math.max(...a) + 0.36, Math.max(...b) + 0.36]
    })
  for (let i = Math.round((u1 - u0) * (v1 - v0) * 3.6); i > 0; i--) {
    const w = q.pick([0.13, 0.24, 0.3, 0.3, 0.48]),
      u = q.range(u0, u1 - w),
      v = v0 + 0.0714 * Math.floor(q.range(0, (v1 - v0) / 0.0714 - 1)) + 0.01,
      tint = q.pick(ODD),
      k = q.range(0.88, 1.1)
    if (u < u0 || holes.some(([a, b, c, d]) => u + w > a && u < c && v + 0.06 > b && v < d)) continue
    f.panel(out.m, u, v, u + w, v + 0.056, 0.004, { ...flush(tint), k })
  }
}
function wall(out: Part, f: Face, ring: readonly V2[], list: readonly Opening[], fine: boolean, d = 0) {
  skin(out, f, ring, BRICK, list, fine, d, 0)
  if (!fine) return
  // a stepped sheet is done piece by piece
  const vs = [...new Set(ring.map(q => q[1]))].sort((a, b) => a - b)
  for (let i = 0; i + 1 < vs.length; i++) {
    const v = (vs[i] + vs[i + 1]) / 2,
      cut: number[] = []
    ring.forEach((a, k) => {
      const b = ring[(k + 1) % ring.length]
      if (a[0] === b[0] && Math.min(a[1], b[1]) < v && Math.max(a[1], b[1]) > v) cut.push(a[0])
    })
    cut.sort((a, b) => a - b)
    for (let k = 0; k + 1 < cut.length; k += 2) odd(out, f, [cut[k], Math.max(0.1, vs[i]), cut[k + 1], vs[i + 1]], list)
  }
}
/** A frame of smooth white render round an opening, a hand proud of the brick. */
const white = (out: Part, f: Face, u0: number, v0: number, u1: number, v1: number, e: number, foot = e) =>
  border(out.m, f, u0, v0, u1, v1, e, WHITE, 0.03, foot)

/** Flat roof, its parapet and the pale coping on it. `ring` runs with the outside on its right. */
function deck(
  out: Part,
  ring: readonly V2[],
  floor: number,
  top: number,
  paint: Paint,
  fine: boolean,
  rim: readonly V2[] = ring,
  closed = true,
) {
  const m = out.m,
    flat = (z: number): V3[] => ring.map(([x, y]): V3 => [x, y, z])
  m.face(flat(floor), paint)
  out.hit.face(flat(floor), 'plain')
  sweep(m, rim, [[0.03, -0.07], [0.03, 0], [-0.66, 0], [-0.66, -0.06]], top, COPE, closed, fine) // prettier-ignore
  sweep(m, rim, [[-0.63, -0.05], [-0.63, floor - top]], top, CREAM, closed, false) // prettier-ignore
}

export function neu(fine: boolean): Part {
  const out = new Part(),
    dark = (w: number, h: number, split: readonly number[] = [1], deep = 0.2, side: Paint = WHITE) =>
      windows({ w, h, frame: '#34373a', sashes: split, e: 0.055, deep, side, sill: COPE, ledge: [0.04, 0.03, 0], seed: w * 7 }, fine),
    pale = (w: number, h: number, split: readonly number[] = [0.5, 0.5]) =>
      windows({ w, h, frame: PALE, sashes: split, e: 0.06, deep: 0.16, side: { mat: 'paint', tint: '#8f908c' }, sill: { mat: 'metal', tint: '#8d9193' }, ledge: [0.05, 0.03, 0.02], shutter: '#c9c9c4', seed: h * 5 }, fine) // prettier-ignore

  // ---- the low part in front, next to the street
  {
    const { f, L } = street(-3.35, 7.8, 19),
      list = [dark(2.45, 2.1)(3.33, 4.6), dark(4.4, 2.4, [0.43, 0.57], 0.3)(4.2, 0.9), gap(7.85, 0.2, 10.7, 3.3)]
    wall(out, f, [[0, -0.6], [L, -0.6], [L, 5.15], [7.35, 5.15], [7.35, 6.95], [L, 6.95], [L, 8.45], [0, 8.45]], list, fine) // prettier-ignore
    bump(out, f, 0, -0.6, 7.85, 8.45)
    bump(out, f, 7.85, 3.3, L, 8.45)
    white(out, f, 2.1, 4.6, 4.55, 6.7, 0.31)
    // the entrance lies deep in the wall, lined with brown wood
    const OAK: Paint = { mat: 'wood', tint: '#7a5a41' }
    if (fine) {
      const b = recess(out, f, 7.85, 0.2, 10.7, 3.3, 1.4, OAK, { mat: 'paving', tint: '#8f8d86' }, OAK)
      out.on(b, gridAt({ w: 2.85, h: 3.1, cols: [[1.05, [[0, 'glass']]], [1.1, [[2.35, 'leaf'], [0, 'glass']]], [0.7, [[0, 'solid']]]], frame: COAL, door: COAL, fill: OAK, side: OAK, deep: -0.02, e: 0.07, room: 'hall' }, fine)(0, 0).part, 0, 0, 0) // prettier-ignore
      b.block(out.m, 2.3, 1.05, 2.65, 1.5, 0.02, 0.05, { mat: 'metal', tint: '#9a9da0' })
    } else f.panel(out.m, 7.85, 0.2, 10.7, 3.3, 0.04, { mat: 'plain', tint: '#3d3129' })
    f.block(out.m, 7.8, -0.3, 10.75, 0.2, -0.02, 0.4, { mat: 'concrete', tint: '#a3a19a' })
    border(out.m, f, 7.85, 0.2, 10.7, 3.3, 0.1, OAK, 0.015, 0)
    // the loggia at the corner is open on two sides
    const side = west(7.8, -3.35, 0)
    wall(out, side.f, [[0, -0.6], [3.35, -0.6], [3.35, 8.45], [0, 8.45], [0, 6.95], [1.35, 6.95], [1.35, 5.15], [0, 5.15]], [], fine) // prettier-ignore
    bump(out, side.f, 0, -0.6, 3.35, 8.45)
    loggia(out, fine)
    const e = east(19, -3.35, 3.6),
      big = pale(2.3, 3.05)(1.7, 3.6),
      low = dark(2, 1.55)(5.3, 0.9)
    wall(out, e.f, rect(0, -1, e.L, 8.45), [big, low], fine)
    bump(out, e.f, 0, -1, e.L, 8.45)
    white(out, e.f, 4.3, 0.9, 6.3, 2.45, 0.3)
    deck(out, [at(19, 3.6), at(19, -3.35), at(7.8, -3.35), at(7.8, 0), at(15.05, 0), at(15.05, 3.6)], 64.62, 65.5, DECK, fine, [at(19, 3.6), at(19, -3.35), at(7.8, -3.35), at(7.8, 0)], false) // prettier-ignore
  }

  // ---- the part behind it towards Körnerstraße
  {
    const { f, L } = street(3.6, 15.05, 21.1)
    wall(out, f, [[0, -1.2], [2.1, -1.2], [2.1, 7.6], [L, 7.6], [L, 11.9], [0, 11.9]], [pale(1.95, 1.5, [0.34, 0.33, 0.33])(2.88, 8.6)], fine) // prettier-ignore
    bump(out, f, 0, -1.2, L, 11.9)
    const e = east(21.1, 3.6, 19.6),
      tall = pale(1.9, 2.9),
      wide = pale(2.45, 2.05),
      half = pale(1.9, 2.0),
      low = pale(2.2, 1.5)
    wall(out, e.f, rect(0, -2.6, e.L, 11.9), [wide(13.1, 7.7, 0.35), tall(12.9, 3.4), low(12.8, 0.75), pale(2.1, 2.6)(8.6, 7.1, 0.25), half(8.6, 3.4, 0.4), low(8.6, 0.55), pale(2.1, 2.6)(3.65, 7.1), half(3.65, 3.4, 0.2), low(3.65, 0.55)], fine) // prettier-ignore
    bump(out, e.f, 0, -2.6, e.L, 11.9)
    const g = garden(19.6, 11, 21.1)
    wall(out, g.f, rect(0, -2.6, g.L, 11.9), [pale(3.2, 2.45, [0.34, 0.33, 0.33])(2.6, 7.8), pale(1.9, 2.45)(7.6, 7.8)], fine) // prettier-ignore
    bump(out, g.f, 0, -2.6, g.L, 11.9)
    const w = west(11, 16, 19.6)
    wall(out, w.f, rect(0, 7.6, w.L, 11.9), [], fine)
    deck(out, [at(21.1, 19.6), at(21.1, 3.6), at(15.05, 3.6), at(15.05, 16), at(11, 16), at(11, 19.6)], 68.25, 68.9, DECK, fine, [at(11, 16), at(11, 19.6), at(21.1, 19.6), at(21.1, 3.6), at(15.05, 3.6)], false) // prettier-ignore
  }

  // ---- the highest part, flush with no. 23
  {
    const { f, L } = street(0, 0, 15.05),
      // measured from the corner where the front part stands
      s = 7.25,
      list = [dark(2.1, 1.9)(s + 5.6, 0.9), gap(s + 4.25, 4.1, s + 6.85, 6.9), dark(1.75, 1.85)(s + 2.48, 4.6), dark(2.1, 2.05)(s + 5.6, 8.15), dark(2.55, 2.6, [0.6, 0.4], 0.14, { mat: 'paint', tint: '#6f716f' })(s + 5.62, 11.4), dark(2.1, 2.3)(s + 2.25, 11.6), dark(2.3, 2.85, [0.5, 0.5], 0.14, { mat: 'paint', tint: '#6f716f' })(3.5, 11.75), pale(1.9, 2.3)(3.4, 7.75)] // prettier-ignore
    wall(out, f, [[0, 7.6], [s, 7.6], [s, -0.6], [L, -0.6], [L, 15.15], [0, 15.15]], list, fine) // prettier-ignore
    bump(out, f, 0, -0.6, L, 15.15)
    white(out, f, s + 4.55, 0.9, s + 6.65, 2.8, 0.28)
    white(out, f, s + 1.6, 4.6, s + 3.35, 6.45, 0.3)
    white(out, f, s + 4.55, 8.15, s + 6.65, 10.2, 0.31)
    white(out, f, s + 1.2, 11.6, s + 3.3, 13.9, 0.28)
    if (fine) {
      const b = recess(out, f, s + 4.25, 4.1, s + 6.85, 6.9, 1.4, BRICK, DECK, CREAM)
      out.on(b, gridAt({ w: 2.6, h: 2.8, cols: [[1.3, [[0, 'leaf']]], [1.3, [[0, 'glass']]]], frame: COAL, door: COAL, side: BRICK, deep: -0.02, e: 0.06 }, fine)(0, 0).part, 0, 0, 0) // prettier-ignore
    } else f.panel(out.m, s + 4.25, 5.2, s + 6.85, 6.9, 0.04, { mat: 'plain', tint: '#5b5751' })
    balustrade(out, f, s + 4.27, s + 6.83, 4.1, 1.08, -0.06, fine)
    const e = east(15.05, 0, 16)
    wall(out, e.f, [[0, 11.2], [12.4, 11.2], [12.4, 7.6], [16, 7.6], [16, 15.15], [0, 15.15]], [pale(2.4, 2.3)(4.2, 11.6), pale(1.5, 2.3)(8.6, 11.6)], fine) // prettier-ignore
    bump(out, e.f, 0, 7.6, 16, 15.15)
    const g = garden(16, 0, 15.05),
      wide = pale(3.3, 2.45, [0.34, 0.33, 0.33]),
      one = pale(1.9, 2.45)
    wall(out, g.f, [[0, -2.6], [11, -2.6], [11, 11.2], [g.L, 11.2], [g.L, 15.15], [0, 15.15]], [wide(3.1, 1.6), wide(3.1, 4.9), wide(3.1, 8.2), wide(3.1, 11.6), one(8.9, 8.2, 0.3), one(8.9, 11.6), one(13, 11.6)], fine) // prettier-ignore
    bump(out, g.f, 0, -2.6, g.L, 15.15)
    const w = west(0, 0, 16)
    wall(out, w.f, rect(0, -2.6, w.L, 15.15), [pale(1.1, 1.5, [1])(14.6, 8.9)], fine)
    bump(out, w.f, 0, -2.6, w.L, 15.15)
    deck(out, [at(15.05, 0), at(0, 0), at(0, 16), at(15.05, 16)], 71.85, 72.2, GRAVEL, fine)
  }
  rear(out, fine)
  plant(out, fine)
  walls(out, fine)
  return out
}

/** Panes before a loggia, held by a rail of steel below. */
function balustrade(out: Part, f: Face, u0: number, u1: number, v: number, h: number, d: number, fine: boolean) {
  const n = Math.max(1, Math.round((u1 - u0) / 1.35))
  for (let i = 0; i < n; i++) {
    const [a, b] = [u0 + ((u1 - u0) * i) / n + 0.01, u0 + ((u1 - u0) * (i + 1)) / n - 0.01]
    out.clear.face([f.at(a, v + 0.08, d), f.at(b, v + 0.08, d), f.at(b, v + h, d), f.at(a, v + h, d)], { mat: 'plain', tint: '#c9dcd8' })
  }
  f.block(out.m, u0, v, u1, v + 0.1, d - 0.04, d + 0.04, { mat: 'metal', tint: '#8f9496' })
  if (fine) f.block(out.m, u0, v + h, u1, v + h + 0.03, d - 0.02, d + 0.02, { mat: 'metal', tint: '#a5a9aa' })
  f.block(out.hit, u0, v, u1, v + h, d - 0.05, d + 0.05, 'plain')
}
/** Inside the loggia at the corner of the front part: parapet with a pale coping, a floor, a cream ceiling, a glazed door in the dark. */
function loggia(out: Part, fine: boolean) {
  const m = out.m,
    f = street(-3.35, 7.8, 19).f,
    s = west(7.8, -3.35, 0).f,
    [u0, u1, lo, hi, deep] = [7.35, 11.2, 4.12, 6.95, 1.35]
  f.block(m, u0, 5.15, u1 + 0.04, 5.28, -0.3, 0.04, COPE)
  s.block(m, 0.3, 5.15, deep, 5.28, -0.3, 0.04, COPE)
  const back = new Face(f.at(0, 0, -deep), f.n, f.t)
  m.face([f.at(u0, hi, -deep), f.at(u1, hi, -deep), f.at(u1, hi, 0), f.at(u0, hi, 0)], CREAM)
  if (!fine) {
    back.panel(m, u0, lo, u1, hi, 0, BRICK)
    back.panel(m, 8, lo, 10.4, 6.8, 0.02, { mat: 'plain', tint: '#26282b' })
    return
  }
  m.face([f.at(u0, lo, 0), f.at(u1, lo, 0), f.at(u1, lo, -deep), f.at(u0, lo, -deep)], DECK)
  m.face([f.at(u0, lo, 0), f.at(u0, lo, -deep), f.at(u0, hi, -deep), f.at(u0, hi, 0)], BRICK)
  // the inner sides of the parapet
  m.face([f.at(u1, lo, -0.26), f.at(u0, lo, -0.26), f.at(u0, 5.15, -0.26), f.at(u1, 5.15, -0.26)], CREAM)
  m.face([s.at(deep, lo, -0.26), s.at(0, lo, -0.26), s.at(0, 5.15, -0.26), s.at(deep, 5.15, -0.26)], CREAM)
  const g = gridAt({ w: 2.4, h: 2.68, cols: [[1.2, [[0, 'leaf']]], [1.2, [[0, 'glass']]]], frame: COAL, door: COAL, side: BRICK, deep: 0.12, e: 0.06 }, fine)(8, lo) // prettier-ignore
  skin(out, back, rect(u0, lo, u1, hi), BRICK, [g], fine, 0, 0)
}

/** Two storeys with terraces on them stand out towards the garden, over a garage that one enters from the ramp beside the house. */
function rear(out: Part, fine: boolean) {
  const wide = windows({ w: 3.3, h: 2.45, frame: PALE, sashes: [0.34, 0.33, 0.33], e: 0.06, deep: 0.16, side: { mat: 'paint', tint: '#8f908c' }, sill: COPE, ledge: [0.05, 0.03, 0.02], seed: 3 }, fine), // prettier-ignore
    g = garden(23.4, 7.4, 18.8),
    w = west(7.4, 16, 23.4),
    e = east(18.8, 19.6, 23.4)
  wall(out, g.f, rect(0, -2.6, g.L, 8.2), [wide(3, 1.6), wide(3, 4.9), wide(8.3, 1.6), wide(8.3, 4.9)], fine)
  wall(out, w.f, rect(0, -2.6, w.L, 8.2), [], fine)
  wall(out, e.f, rect(0, -2.6, e.L, 8.2), [], fine)
  for (const s of [g, w, e]) bump(out, s.f, 0, -2.6, s.L, 8.2)
  deck(out, [at(18.8, 19.6), at(11, 19.6), at(11, 16), at(7.4, 16), at(7.4, 23.4), at(18.8, 23.4)], 64.62, 65.25, DECK, fine, [at(7.4, 16), at(7.4, 23.4), at(18.8, 23.4), at(18.8, 19.6)], false) // prettier-ignore
  // a narrow bay beside it, closed up to its flat roof
  const bay = windows({ w: 2.5, h: 2.35, frame: PALE, sashes: [0.5, 0.5], e: 0.06, deep: 0.16, side: { mat: 'paint', tint: '#8f908c' }, sill: COPE, ledge: [0.05, 0.03, 0.02], seed: 6 }, fine), // prettier-ignore
    b = garden(18.5, 3.6, 7),
    sides = [west(3.6, 16, 18.5), east(7, 16, 18.5)]
  wall(out, b.f, rect(0, -2.6, b.L, 7.9), [bay(b.L / 2, 1.6), bay(b.L / 2, 4.9)], fine)
  for (const q of sides) wall(out, q.f, rect(0, -2.6, q.L, 7.9), [], fine)
  for (const q of [b, ...sides]) bump(out, q.f, 0, -2.6, q.L, 7.9)
  deck(
    out,
    [at(7, 16), at(3.6, 16), at(3.6, 18.5), at(7, 18.5)],
    64.55,
    64.92,
    GRAVEL,
    fine,
    [at(3.6, 16), at(3.6, 18.5), at(7, 18.5), at(7, 16)],
    false,
  )
  // the lid of the garage is the garden of the ground floor
  const ring = [at(21, 16), at(0.4, 16), at(0.4, 26.2), at(21, 26.2)],
    ground0 = [garden(26.2, 0.4, 21), west(0.4, 16, 26.2), east(21, 19.6, 26.2)]
  for (const s of ground0) {
    skin(out, s.f, rect(0, -3, s.L, 2.1), { mat: 'concrete', tint: '#a8a59c' }, [], fine, 0, 0.3)
    bump(out, s.f, 0, -3, s.L, 2.1)
  }
  deck(out, ring, 58.5, 59.15, DECK, fine, [at(0.4, 16), at(0.4, 26.2), at(21, 26.2), at(21, 19.6)], false)
  const bed = [at(2, 26.4), at(2, 30.4), at(21, 30.4), at(21, 26.4)]
  curb(out, bed, 0.24, 0.7, { mat: 'concrete', tint: '#a8a59c' }, COPE, fine)
  solid(out, bed, 0.7)
  // a low house for bicycles and bins beside the ramp, with a pale rim like all roofs here
  for (const q of [street(20, 21.6, 24.6), east(24.6, 20, 24.8), garden(24.8, 21.6, 24.6), west(21.6, 20, 24.8)]) {
    wall(out, q.f, rect(0, -2.4, q.L, 1.15), [], fine)
    bump(out, q.f, 0, -2.4, q.L, 1.15)
  }
  deck(out, [at(24.6, 20), at(21.6, 20), at(21.6, 24.8), at(24.6, 24.8)], 57.95, 58.15, GRAVEL, fine)
}
/** Ducts, vents and a skylight on the highest roof. */
function plant(out: Part, fine: boolean) {
  const block = (p0: number, q0: number, p1: number, q1: number, h: number, t: Paint) =>
    prism(out.m, [at(p0, q0), at(p0, q1), at(p1, q1), at(p1, q0)], 71.85, 71.85 + h, t, t)
  const TIN: Paint = { mat: 'metal', tint: '#9ca1a3' }
  // as they lie in the aerial picture: one long duct, a pair beside it, and one that joins them at their ends
  block(4.1, 9.85, 12.3, 10.35, 0.55, TIN)
  block(6.8, 6.15, 12.4, 6.6, 0.6, TIN)
  block(6.8, 7.1, 12.4, 7.55, 0.6, TIN)
  block(12.4, 6.15, 12.95, 14.9, 0.5, TIN)
  block(8.6, 4.6, 9.9, 5.6, 0.95, { mat: 'metal', tint: '#7f8587' })
  block(8.2, 13.15, 9.5, 14.45, 0.35, COPE)
  block(8.35, 13.3, 9.35, 14.3, 0.42, { mat: 'paint', tint: '#a9bcc0' })
  if (fine)
    for (const [p, q, r] of [
      [10.4, 3.8, 0.22],
      [11.4, 4, 0.22],
      [6.95, 4.2, 0.13],
      [6.9, 5.3, 0.13],
    ]) {
      const [x, y] = at(p, q)
      tube(out.m, [[x, y, 71.8], [x, y, 72.75]], r, 10, TIN, true) // prettier-ignore
      tube(out.m, [[x, y, 72.75], [x, y, 72.9]], r * 1.45, 10, TIN, true) // prettier-ignore
    }
}
/** Walls along the pavement. Their tops are level while the ground falls a little, so each is given by its height above the sea. */
function walls(out: Part, fine: boolean) {
  const THICK = 0.55
  const run = (ps: readonly V2[], top: number) => {
    const ring = ps.map(p => at(...p))
    // the path is the outer face; from the air these walls are as broad as the parapets
    sweep(out.m, ring, [[0, -2.4], [0, -0.05]], top, BRICK, false, false) // prettier-ignore
    sweep(out.m, [...ring].reverse(), [[THICK, -2.4], [THICK, -0.05]], top, BRICK, false, false) // prettier-ignore
    sweep(out.m, ring, [[0.03, -0.06], [0.03, 0], [-THICK - 0.03, 0], [-THICK - 0.03, -0.06]], top, COPE, false, true) // prettier-ignore
    sweep(out.hit, ring, [[0, -2.4], [0, 0], [-THICK, 0], [-THICK, -2.4]], top, 'plain', false, true) // prettier-ignore
    for (let i = 0; i + 1 < ring.length; i++) {
      const s = line(ring[i], ring[i + 1], Z),
        h = top - Z
      // the open end of the wall shows its narrow side
      if (fine) odd(out, s.f, [0, Math.max(0, ground(...ring[i]) - Z), s.L, h - 0.06], [])
      if (i === 0) s.f.block(out.m, -0.002, h - 2.4, 0.02, h - 0.05, -THICK, 0, BRICK)
      if (i + 2 === ring.length) s.f.block(out.m, s.L - 0.02, h - 2.4, s.L + 0.002, h - 0.05, -THICK, 0, BRICK)
    }
  }
  run([[20.95, 3.55], [20.95, -5.9], [10.9, -5.9], [10.9, -4.1]], 58.87) // prettier-ignore
  run([[7.7, -3.1], [0.15, -3.1], [0.15, -0.05]], 58.7) // prettier-ignore
  const ramp: V2[] = [
    [117.6, 157],
    [124.8, 145.5],
  ]
  curb(out, ramp, 0.22, 0.55, { mat: 'concrete', tint: '#a8a59c' }, COPE, fine)
  solid(out, ramp, 0.6)
  // paving from the gap between both walls to the door
  const c = (p: number, q: number): V3 => {
    const [x, y] = at(p, q)
    return [x, y, ground(x, y) + 0.014]
  }
  for (let q = -6.1; q < -3.5; q += 0.65)
    out.m.face([c(7.9, q + 0.65), c(7.9, q), c(10.7, q), c(10.7, q + 0.65)], { mat: 'paving', tint: '#9b9992' })
}
