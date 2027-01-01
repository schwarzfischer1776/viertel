// Blumenstraße 25, the corner house of about 1905 with its balconies on one steel post, and Körnerstraße 21 beside it, a narrow house of
// the 1960s in nearly black clinker with two garage doors.
//
// MEASURED: outlines, eaves and ridges from the survey, the roofs with their dormers, flat parts and the terrace from the surface model
// (1 m) and the aerial picture. Both fronts on Körnerstraße were laid flat from three frames of the ride of 8 February 2017: 10 cm along
// the street, 15 cm in height. The balcony slabs and their post were found by following the same frames to their corners (20 cm).
// GUESSED, because no free photo shows them: the whole front on Blumenstraße, which carries on the rows and ledges of the west front
// without its stucco, the doors behind the balconies, both yard sides with the railings and doors of the balconies on the east side of
// no. 25 (the surface model shows only that they are there), and the faces of the dormers.
import { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2 } from '../../../../../kit/mesh.ts'
import { Face, tube } from '../../../../../kit/shapes.ts'
import {
  bar,
  bump,
  chimney,
  clinker,
  cove,
  dormerLean,
  flank,
  foot,
  gap,
  gridAt,
  letters,
  line,
  pipe,
  plate,
  recess,
  rect,
  roofWindow,
  skin,
  windows,
  type P3,
  type Slope,
} from './fronts.ts'
import type { Opening } from '../../../../../kit/classical.ts'
import { border, plaster, sash, WHITE } from './haus.ts'
import { box } from './plain.ts'
import { balconies, bay, GUTTER, steps } from './koerner-reihe.ts'
import { lift, scroll } from './stuck.ts'

/** Zero of both houses, above sea level. The pavement lies 0.05 to 0.3 higher. */
export const Z = 59.2,
  /** The land seen from above: u runs east, d south, so that (x, −y, height) is a point of the block. */
  LAND = new Face([0, 0, Z], [0, -1, 0]),
  mix = (a: P3, b: P3, t: number): P3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t],
  IRON: Paint = { mat: 'paint', tint: '#4f575b' },
  FLAT: Paint = { mat: 'roof-flat', tint: '#a8a294' }

/** The same line `r` metres further out, its corners mitred. The street is on the right. */
function wider(path: readonly V2[], r: number): V2[] {
  const n = path.slice(1).map((b, i): V2 => {
    const a = path[i],
      l = Math.hypot(b[0] - a[0], b[1] - a[1])
    return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]
  })
  return path.map((p, i) => {
    const [a, b] = [n[Math.max(0, i - 1)], n[Math.min(n.length - 1, i)]],
      k = r / (1 + a[0] * b[0] + a[1] * b[1])
    return [p[0] + (a[0] + b[0]) * k, p[1] + (a[1] + b[1]) * k]
  })
}
/** A flat piece of stucco of any outline, `d` thick. */
export function slab(m: Mesh, f: Face, ring: readonly V2[], d: number, p: Paint, fine: boolean, from = 0) {
  m.face(
    ring.map(q => f.at(q[0], q[1], from + d)),
    p,
  )
  if (!fine) return
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length]
    m.face([f.at(a[0], a[1], from), f.at(b[0], b[1], from), f.at(b[0], b[1], from + d), f.at(a[0], a[1], from + d)])
  })
}
/** A bell-shaped line from u0 to u1, its feet at v and its crown `h` higher. */
const bell = (u0: number, u1: number, v: number, h: number, n: number): V2[] =>
  Array.from({ length: n + 1 }, (_, i) => [u0 + ((u1 - u0) * i) / n, v + h * Math.sin((Math.PI * i) / n) ** 1.5])
/** Half an ellipse from u0 to u1. */
const round = (u0: number, u1: number, v: number, h: number, n: number): V2[] =>
  Array.from({ length: n + 1 }, (_, i) => [
    (u0 + u1) / 2 - ((u1 - u0) / 2) * Math.cos((Math.PI * i) / n),
    v + h * Math.sin((Math.PI * i) / n),
  ])

// ---- Blumenstraße 25
// smooth fresh paint: the kit's plaster would add streaks, and turns pink in the shade of this street
const PLASTER: Paint = { mat: 'paint', tint: '#dbe0da' },
  STUCCO: Paint = { mat: 'paint', tint: '#f2f3eb' },
  BLUE: Paint = { mat: 'paint', tint: '#8b9497' },
  PALE = plaster('#dad6cb'),
  LEDGE: Paint = { mat: 'paint', tint: '#85827d' },
  BAND = 5.17,
  /** Corners of the house: south end of the east wall, then round by the north to the south end of the west front. */
  E0: V2 = [218.36, 30.56],
  N0: V2 = [218.99, 39.51],
  C0: V2 = [206.53, 40.72],
  W0: V2 = [204.62, 38.87],
  P0: V2 = [204.99, 30.5],
  LOW = 13.15,
  OVER = 0.5,
  TOP = 16.25

/** One window under a ledge or with a thin sill, three storeys alike except for their height. */
const tall = { sashes: [0.5, 0.5], light: 0.8, deep: 0.2, e: 0.07, sill: null },
  low = { sashes: [0.5, 0.5], deep: 0.2, e: 0.07, sill: null }

/** The ledge below a window of the second floor: a board on a moulding, darkened by the rain. */
function ledge(m: Mesh, f: Face, u: number, v: number, w: number) {
  f.block(m, u - w / 2, v - 0.06, u + w / 2, v, 0, 0.15, LEDGE)
  f.block(m, u - w / 2 + 0.05, v - 0.12, u + w / 2 - 0.05, v - 0.06, 0, 0.09)
}
/** The moulded band between the dark ground floor and the pale storeys. */
function belt(m: Mesh, f: Face, u0: number, u1: number, fine: boolean) {
  f.block(m, u0, BAND + 0.07, u1, BAND + 0.16, 0, 0.11, LEDGE)
  if (fine) f.block(m, u0, BAND, u1, BAND + 0.07, 0, 0.065)
}
/** A low railing before a French window: bars, and a handrail of its own a little higher. */
function guard(m: Mesh, f: Face, u: number, v: number, w: number) {
  const [a, b] = [u - w / 2 + 0.01, u + w / 2 - 0.01]
  for (const y of [0.05, 0.82]) bar(m, f, [a, v + y], [b, v + y], 0.03, 0.005, 0.035, IRON)
  for (const x of steps(a + 0.02, b - 0.02, 0.115)) bar(m, f, [x, v + 0.05], [x, v + 0.82], 0.016, 0.012, 0.028, IRON)
  tube(m, [f.at(a - 0.03, v + 0.94, 0.05), f.at(b + 0.03, v + 0.94, 0.05)], 0.02, 6, IRON, true)
  for (const x of [a, b]) bar(m, f, [x, v + 0.02], [x, v + 0.94], 0.022, 0.01, 0.04, IRON)
}
/** A wall of this house: dark below the band, pale above, every opening in the sheet it belongs to. */
function wall(out: Part, a: V2, b: V2, fine: boolean, below: readonly Opening[], above: readonly Opening[], cut: readonly V2[] = []) {
  const { f, L } = line(a, b, Z),
    // a French window reaches through the band, so the two sheets meet in a step there
    dip = cut.flatMap(([u0, u1]): V2[] => [
      [u0, BAND],
      [u0, 4.5],
      [u1, 4.5],
      [u1, BAND],
    ])
  skin(out, f, [[0, -0.8], [L, -0.8], [L, BAND], ...[...dip].reverse(), [0, BAND]], BLUE, below, fine, 0, 0.25) // prettier-ignore
  skin(out, f, [[0, BAND], ...dip, [L, BAND], [L, LOW + 0.42], [0, LOW + 0.42]], PLASTER, above, fine, 0, 0.12) // prettier-ignore
  bump(out, f, 0, -0.8, L, 6)
  if (fine) foot(out, f, L, 0.4)
  let u = -0.02
  for (const [u0, u1] of [...cut, [L + 0.02, 0]]) {
    belt(out.m, f, u, u0, fine)
    u = u1
  }
  return { f, L }
}

/** The stucco of the west front: rough pale panels with a bell-shaped window of smooth wall in them, blind arches, a plaque, scrolls. */
function stucco(out: Part, f: Face, fine: boolean) {
  const m = out.m,
    n = fine ? 16 : 6,
    [V0, V1, D] = [8.05, 11.68, 0.05],
    panel = (a: number, b: number, c: number, d: number, v: number, h: number) =>
      slab(m, f, [[a, V0], [b, V0], ...bell(b, c, v, h, n), [c, V0], [d, V0], [d, V1], [a, V1]], D, STUCCO, fine) // prettier-ignore
  panel(0.42, 0.87, 2.37, 2.8, 10.98, 0.44)
  panel(3.28, 3.98, 5.54, 6.2, 11.05, 0.46)
  slab(m, f, rect(7.68, V0, 8.08, V1), D, STUCCO, fine)
  for (const u of [1.63, 4.77]) slab(m, f, [[u - 0.62, 10.4], [u + 0.62, 10.4], ...round(u - 0.62, u + 0.62, 10.5, 0.52, n).reverse()], 0.02, STUCCO, fine) // prettier-ignore
  if (!fine) return
  for (const [u, turn] of [[3.88, -1], [5.63, 1], [6.1, -1], [7.78, 1]] as const) scroll(m, f, u, V0 + 0.07, 0.1, 0, 0.065, STUCCO, turn, true) // prettier-ignore
  // the plaque below the first window: a shield with a wavy head between two short ribs
  const head = bell(1.2, 2.06, 8.5, 0.16, 12).reverse()
  slab(m, f, [[1.3, 8.1], [1.96, 8.1], [1.96, 8.2], [2.06, 8.2], ...head, [1.2, 8.2], [1.3, 8.2]], 0.045, STUCCO, true) // prettier-ignore
  const wave = bell(1.14, 2.12, 8.52, 0.17, 12)
  for (let i = 0; i < 12; i++) bar(m, f, wave[i], wave[i + 1], 0.05, 0, 0.075, STUCCO)
  for (const [a, b] of [[0.95, 1.2], [2.06, 2.31]]) f.block(m, a, 8.3, b, 8.36, 0, 0.06, STUCCO) // prettier-ignore
}

/** Three balconies at the canted corner, one post for all of them. */
function corner(out: Part, f: Face, fine: boolean) {
  const m = out.m,
    [A, B, D] = [0.1, 2.84, 1.42],
    steel: Paint = { mat: 'paint', tint: '#4a4f52' },
    deck: Paint = { mat: 'paint', tint: '#777a79' },
    cover: Paint[] = [
      { mat: 'paint', tint: '#978979' },
      { mat: 'paint', tint: '#e6e2d5' },
      { mat: 'paint', tint: '#c6b289' },
    ]
  ;[4.5, 8.05, 11.08].forEach((v, k) => {
    if (!fine) {
      f.panel(m, A, v - 0.2, B, v + 0.95, D, cover[k])
      return
    }
    f.block(m, A, v - 0.06, B, v, 0, D, deck)
    f.block(m, A, v - 0.24, B, v - 0.06, D - 0.08, D, steel)
    for (const u of [A, B - 0.08]) f.block(m, u, v - 0.24, u + 0.08, v - 0.06, 0, D - 0.08, steel)
    m.face([f.at(A, v - 0.2, 0), f.at(B, v - 0.2, 0), f.at(B, v - 0.2, D - 0.08), f.at(A, v - 0.2, D - 0.08)], {
      mat: 'paint',
      tint: '#8d8f8e',
    })
    f.block(out.hit, A, v - 0.2, B, v + 1, D - 0.06, D, 'plain')
    const sheets: [Face, number, number][] = [
      [lift(f, D), A, B],
      [flank(f, A, 0, D, 'left').f, 0, D],
      [flank(f, B, 0, D, 'right').f, 0, D],
    ]
    for (const [g, a, b] of sheets) {
      for (const y of [0.08, 0.9]) bar(m, g, [a, v + y], [b, v + y], 0.035, -0.045, -0.01, steel)
      tube(m, [g.at(a, v + 1.0, -0.03), g.at(b, v + 1.0, -0.03)], 0.022, 6, steel, true)
      for (const u of [a + 0.02, b - 0.02]) bar(m, g, [u, v - 0.1], [u, v + 1.0], 0.035, -0.045, -0.01, steel)
      if (k === 0) {
        // weathered boards side by side, each a little different
        const s = steps(a + 0.03, b - 0.03, 0.1)
        for (let i = 0; i + 1 < s.length; i++)
          bar(m, g, [(s[i] + s[i + 1]) / 2, v + 0.05], [(s[i] + s[i + 1]) / 2, v + 0.95], 0.0995, -0.01, 0.012, { mat: 'paint', tint: '#978979', k: 0.93 + ((i * 7) % 5) * 0.03 }) // prettier-ignore
      } else {
        // cloth or a reed mat tied behind the bars
        for (const s of [1, -1]) {
          const q = [g.at(a, v + 0.1, -0.05), g.at(b, v + 0.1, -0.05), g.at(b, v + 0.88, -0.05), g.at(a, v + 0.88, -0.05)]
          m.face(s > 0 ? q : q.reverse(), cover[k])
        }
        for (const u of steps(a + 0.02, b - 0.02, k === 1 ? 0.2 : 0.14))
          bar(m, g, [u, v + 0.08], [u, v + 0.9], 0.016, -0.036, -0.018, steel)
      }
    }
  })
  // the post stands in the middle of the outer edge and carries all three
  f.block(m, 1.44, -0.6, 1.58, 10.86, D - 0.16, D - 0.02, steel)
  m.face([f.at(1.58, -0.6, D - 0.16), f.at(1.44, -0.6, D - 0.16), f.at(1.44, 10.86, D - 0.16), f.at(1.58, 10.86, D - 0.16)], steel)
  f.block(out.hit, 1.44, -0.6, 1.58, 3, D - 0.16, D - 0.02, 'plain')
}

/** The roof of no. 25: three slopes to the streets, one to the east, with flat dormers on them and a flat part over the yard. */
function roof25(out: Part, fine: boolean) {
  const m = out.m,
    TILE: Paint = { mat: 'roof-tile', tint: '#70443a' },
    SHEET: Paint = { mat: 'paint', tint: '#6d7376' },
    WHITEWASH = plaster('#bdb8ae'),
    edge = wider([E0, N0, C0, W0, P0], OVER),
    at = (p: V2, v: number): P3 => [p[0], -p[1], v],
    [, N, C, W] = edge.map(p => at(p, LOW)),
    P: P3 = [204.48, -30.8, LOW],
    R1: P3 = [208.7, -36.15, TOP],
    R2: P3 = [215.9, -35.85, TOP],
    R3: P3 = [208.65, -30.8, TOP],
    R4: P3 = [217.3, -33.1, 14.9],
    R5: P3 = [217.8, -31.4, 14.35],
    S: P3 = [218.92, -31.4, LOW],
    tile = (q: readonly P3[]) => plate(m, LAND, q, TILE, GUTTER, fine),
    face = (q: readonly P3[], p: Paint) =>
      m.face(
        q.map(c => LAND.at(c[0], c[2], c[1])),
        p,
      ),
    // how far up the two hips the corner slope has reached 0.5 m and 1.6 m behind the wall, and where the flat lid meets it
    [T1, T2, T3] = [0.19, 0.396, 0.84],
    w = (t: number) => mix(W, R1, t),
    n = (t: number) => mix(C, R1, t),
    drop = (p: P3, v: number): P3 => [p[0], p[1], v]
  tile([W, P, R3, R1])
  tile([N, C, R1, R2])
  tile([S, N, R2, R4, R5])
  tile([C, W, w(T1), n(T1)])
  tile([n(T3), w(T3), R1])
  // the corner: a small terrace sunk into the slope, and the dormer behind it
  const FLOOR = 12.95,
    LID = 15.8,
    { f, L } = line([n(T2)[0], -n(T2)[1]], [w(T2)[0], -w(T2)[1]], Z)
  if (fine) {
    face([drop(n(T1), FLOOR), drop(w(T1), FLOOR), drop(w(T2), FLOOR), drop(n(T2), FLOOR)], { mat: 'roof-flat', tint: '#7c7d78' })
    face([drop(w(T1), FLOOR), drop(n(T1), FLOOR), n(T1), w(T1)], SHEET)
    face([drop(w(T2), FLOOR), drop(w(T1), FLOOR), w(T1), w(T2)], SHEET)
    face([drop(n(T1), FLOOR), drop(n(T2), FLOOR), n(T2), n(T1)], SHEET)
    const rim = line([n(T1)[0], -n(T1)[1]], [w(T1)[0], -w(T1)[1]], Z)
    rim.f.block(m, 0, n(T1)[2] - 0.02, rim.L, n(T1)[2] + 0.15, -0.08, 0.06, ZINCY)
  } else face([n(T1), w(T1), w(T2), n(T2)], SHEET)
  skin(out, f, rect(0, FLOOR, L, LID), SHEET, [windows(sash(Math.min(1.5, L - 0.3), 2.15, SHEET, { sashes: [0.5, 0.5], deep: 0.05, sill: null, seed: 41 }), fine)(L / 2, FLOOR + 0.25)], fine, 0, 0) // prettier-ignore
  face([w(T2), w(T3), drop(w(T2), LID)], SHEET)
  face([n(T3), n(T2), drop(n(T2), LID)], SHEET)
  plate(m, LAND, [drop(mix(n(T2), C, 0.08), LID), drop(mix(w(T2), W, 0.08), LID), drop(w(T3), LID), drop(n(T3), LID)], FLAT, SHEET, fine, 0.14) // prettier-ignore
  // the wide dormers on both streets
  const pane = (s: number) => windows(sash(0.95, 0.92, SHEET, { sashes: [0.5, 0.5], deep: 0.05, sill: null, seed: s }), fine),
    west = line(W0, P0, Z).f,
    north = line(N0, C0, Z).f,
    tan = (TOP - LOW) / 4.55,
    slope: Slope = { at: 0, eave: LOW + OVER * tan + 0.1, tan },
    v0 = slope.eave + tan * 0.62
  for (const [g, u0, u1, us] of [[west, 3.42, 7.32, [4.2, 5.4, 6.55]], [north, 4.05, 9.55, [4.85, 6.15, 7.45, 8.75]]] as const) // prettier-ignore
    dormerLean(out, g, slope, { u0, u1, v0, v1: 15.66, rise: 0.02, front: SHEET, cheek: SHEET, tile: FLAT, soffit: SHEET, over: 0.14, list: us.map((u, i) => pane(42 + i)(u, 14.5)), gutter: GUTTER }, fine) // prettier-ignore
  // the yard side: a flat roof behind the ridges, and a terrace one storey lower
  const V = 15.95,
    DECK = 13.3
  tile([R3, [209.2, -30.8, V], [209.2, -35.5, V], R1])
  tile([R1, [209.2, -35.5, V], [215.7, -35.5, V], R2])
  tile([[215.7, -33.1, 14.95], R4, R2, [215.7, -35.5, V]])
  face([[209.2, -30.8, V], [212.8, -30.8, V], [212.8, -32.4, V], [215.7, -32.4, V], [215.7, -35.5, V], [209.2, -35.5, V]], FLAT) // prettier-ignore
  const yard = (a: V2, b: V2, top: number, list: readonly Opening[] = []) => {
    const s = line(a, b, Z)
    skin(out, s.f, rect(0, DECK, s.L, top), WHITEWASH, list, fine, 0, 0.1)
  }
  const way = windows(sash(2.1, 2.1, WHITEWASH, { sashes: [0.5, 0.5], deep: 0.12, sill: null, seed: 46 }), fine)
  yard([212.8, 32.4], [215.7, 32.4], V, [way(1.45, DECK + 0.05)])
  yard([212.8, 30.8], [212.8, 32.4], V)
  yard([215.7, 32.4], [215.7, 35.5], V)
  yard([215.7, 33.1], [217.3, 33.1], 14.95)
  face([[212.8, -30.8, DECK], [218.3, -30.8, DECK], [218.3, -33.1, DECK], [212.8, -33.1, DECK]], { mat: 'paving', tint: '#8f8a80' }) // prettier-ignore
  box(m, LAND, 216.4, 217.8, -33.1, -31.4, DECK, 14.95, WHITEWASH, FLAT, 0.06)
  // the wall to no. 21 rises above both roofs
  const ring: V2[] = [[205.05, 13.5], [205.05, 13.95], [208.65, 16.5], [213, 16.5], [213, 14.25], [218.34, 14.25], [218.34, -0.8], [213, -0.8]] // prettier-ignore
  m.face([...ring].reverse().map(q => LAND.at(q[0], q[1], -30.52)), WHITEWASH) // prettier-ignore
  m.face(ring.map(q => LAND.at(q[0], q[1], -30.84)), WHITEWASH) // prettier-ignore
  for (let i = 1; i < 5; i++) {
    const [a, b] = [ring[i], ring[i + 1]]
    if (a[0] !== b[0]) bar(m, LAND, [a[0] - 0.04, a[1]], [b[0] + 0.04, b[1]], 0.05, -30.88, -30.48, ZINCY)
    else m.face([LAND.at(a[0], b[1], -30.52), LAND.at(a[0], b[1], -30.84), LAND.at(a[0], a[1], -30.84), LAND.at(a[0], a[1], -30.52)], WHITEWASH) // prettier-ignore
  }
  m.face([LAND.at(218.34, -0.8, -30.52), LAND.at(218.34, -0.8, -30.84), LAND.at(218.34, 14.25, -30.84), LAND.at(218.34, 14.25, -30.52)], WHITEWASH) // prettier-ignore
  box(m, LAND, 218.06, 218.34, -31.5, -30.8, DECK - 0.3, 14.15, WHITEWASH, ZINCY, 0.03)
  chimney(out, 210.5, 30.62, Z + 16.2, Z + 17.3, 1.8, 0.55, 0, clinker('#82635a'), fine ? 4 : 0)
  chimney(out, 213.9, 30.62, Z + 14, Z + 16.2, 1.1, 0.5, 0, clinker('#82635a'), fine ? 2 : 0)
  if (!fine) return
  const ridge = (a: P3, b: P3) => tube(m, [LAND.at(a[0], a[2] + 0.12, a[1]), LAND.at(b[0], b[2] + 0.12, b[1])], 0.095, 6, { mat: 'roof-tile', tint: '#70443a', k: 0.88 }, true) // prettier-ignore
  for (const [a, b] of [[R1, R2], [R1, R3], [W, w(T2)], [C, n(T2)], [N, R2], [R2, R4]] as [P3, P3][]) ridge(a, b) // prettier-ignore
  roofWindow(out, line(E0, N0, Z).f, 5.1, 1.2, slope.eave, 0.9, 0.9, 0.6)
}
const ZINCY: Paint = { mat: 'paint', tint: '#9a9f9f' }

export function no25(fine: boolean) {
  const out = new Part(),
    m = out.m,
    made = (w: number, h: number, more: object, s: number) => windows(sash(w, h, PALE, { ...more, seed: s }), fine),
    first = [51, 52, 53].map(s => made(1.14, 2.2, tall, s)),
    second = [54, 55, 56].map(s => made(1.14, 1.44, low, s)),
    third = [57, 58].map(s => made(0.86, 1.3, { ...low, sill: LEDGE, ledge: [0.1, 0.05, 0.07] }, s)),
    V = [5.36, 8.95, 11.97]
  // ---- Körnerstraße
  const DOOR = [2.63, 0.1, 3.66, 3.26] as const,
    wide = windows(sash(1.72, 1.52, PALE, { sashes: [0.5, 0.5], deep: 0.25, e: 0.085, shutter: '#b7b3a8', sill: LEDGE, ledge: [0.04, 0.04, 0.03], seed: 59 }), fine), // prettier-ignore
    french = made(1.14, 3.0, { ...tall, light: 0.85, sill: PALE, ledge: [0.03, 0.05, 0.02] }, 60),
    upper = made(1.14, 2.4, { ...low, sill: LEDGE, ledge: [0.06, 0.05, 0.05] }, 61),
    attic = made(0.9, 2.3, { ...low, sashes: [1], sill: LEDGE, ledge: [0.06, 0.05, 0.05] }, 62),
    w = wall(
      out,
      W0,
      P0,
      fine,
      [gap(...DOOR), wide(5.92, 1.73)],
      [
        first[0](1.63, V[0]),
        first[1](4.77, V[0]),
        french(6.93, 4.57),
        second[0](1.63, V[1]),
        second[1](4.77, V[1]),
        upper(6.93, 7.99),
        third[0](2.25, V[2]),
        third[1](4.28, V[2]),
        attic(6.62, 10.97),
      ],
      [[6.36, 7.5]],
    )
  stucco(out, w.f, fine)
  for (const u of [1.63, 4.77]) ledge(m, w.f, u, V[1], 1.62)
  // the door stands deep in the dark: a worn wooden leaf with a light over it, a plain letter box at the side
  const back = recess(out, w.f, ...DOOR, 0.85, { mat: 'paint', tint: '#70777a' }, { mat: 'stone', tint: '#6f6e6a' }),
    leaf = gridAt({ w: 1.03, h: 3.16, cols: [[0, [[2.25, 'wood'], [0, 'glass']]]], frame: { mat: 'paint', tint: '#5b5a57' }, side: BLUE, door: { mat: 'paint', tint: '#4a4541' }, leaf: 'panels', deep: 0.02, e: 0.07, room: 'hall' }, fine)(0, 0) // prettier-ignore
  out.on(back, leaf.part, 0, 0, 0.03)
  if (fine) {
    border(m, w.f, 5.06, 1.73, 6.78, 3.25, 0.045, PALE, 0.02, 0.02)
    w.f.block(m, 3.54, 1.78, 3.66, 2.14, -0.55, -0.14, { mat: 'paint', tint: '#c9c8c2' })
    w.f.block(m, 2.55, -0.3, 3.74, 0.1, -0.04, 0.02, { mat: 'concrete', tint: '#7d7c77' })
    for (const [u, v, s] of [[6.93, 4.6, 1.14], [6.93, 8.02, 1.14], [6.62, 11.0, 0.9]]) guard(m, w.f, u, v, s) // prettier-ignore
    pipe(out, w.f, 8.26, LOW + 0.02, 0.12, OVER + 0.07, { mat: 'paint', tint: '#596064' })
  }
  // ---- the canted corner with its balconies
  const door = [63, 64, 65].map(s => made(1.35, 2.2, { ...low, sill: null }, s)),
    c = wall(out, C0, W0, fine, [windows(sash(1.14, 1.5, PALE, { ...low, sill: LEDGE, seed: 66 }), fine)(1.33, 1.75)], [door[1](1.33, 8.1), door[2](1.33, 11.13)], []) // prettier-ignore
  corner(out, c.f, fine)
  // ---- Blumenstraße: the same rows and ledges, blind arches over the second floor, no panels
  const AXES = [1.75, 4.75, 7.75, 10.75],
    plain = [67, 68].map(s => windows(sash(1.14, 1.5, PALE, { ...low, sill: LEDGE, ledge: [0.06, 0.05, 0.05], seed: s }), fine)),
    n = wall(
      out,
      N0,
      C0,
      fine,
      AXES.map((u, i) => plain[i % 2](u, 1.78)),
      AXES.flatMap((u, i) => [first[i % 3](u, V[0]), second[(i + 1) % 3](u, V[1]), third[i % 2](u, V[2])]),
    )
  for (const u of AXES) {
    ledge(m, n.f, u, V[1], 1.62)
    slab(m, n.f, [[u - 0.62, 10.4], [u + 0.62, 10.4], ...round(u - 0.62, u + 0.62, 10.5, 0.52, fine ? 16 : 6).reverse()], 0.025, STUCCO, fine) // prettier-ignore
  }
  // ---- the east side: a stack of balconies at its southern end
  const glass = made(1.5, 2.2, low, 69),
    e = wall(
      out,
      E0,
      N0,
      fine,
      [plain[0](1.7, 1.9), plain[1](6.9, 1.9)],
      [glass(2.6, 8.1), glass(2.6, 11.1), first[1](6.9, V[0]), second[2](6.9, V[1]), third[0](6.9, V[2])],
    )
  balconies(out, e.f, [0.5, 4.85, 0.95], [4.5, 8.05, 11.05], fine)
  // ---- eaves, boarded below, and the roof
  cove(out, LAND, [E0, N0, C0, W0, P0].map((p): V2 => [p[0], -p[1]]), LOW + 0.3, LOW - 0.04, OVER, plaster('#a5a198'), fine, GUTTER, 0.2) // prettier-ignore
  roof25(out, fine)
  return out
}

// ---- Körnerstraße 21
export function no21(fine: boolean) {
  const out = new Part(),
    m = out.m,
    DARK = clinker('#5c5855'),
    CONCRETE = plaster('#c2baa8'),
    REAR = plaster('#a8a49b'),
    TILE: Paint = { mat: 'roof-tile', tint: '#4b4643' },
    WHITER: Paint = { mat: 'paint', tint: WHITE },
    A = P0,
    B: V2 = [205.38, 21.73],
    { f, L } = line(A, B, Z),
    EAVE = 13.05,
    HANG = 0.36,
    RIDGE: V2 = [-4.25, 16.05],
    BACK = -12.27,
    DOOR = [0.22, 0.15, 2.28, 3.08] as const,
    GATES = [[3.95, 5.95], [6.2, 8.2]] as const, // prettier-ignore
    look = { deep: 0.22, e: 0.1, sill: WHITER, ledge: [0.04, 0.04, 0.02] as [number, number, number] },
    left = [71, 72, 73].map(s => windows(sash(2.0, 1.34, CONCRETE, { ...look, seed: s }), fine)),
    slim = [74, 75].map(s => windows(sash(1.36, 1.34, CONCRETE, { ...look, shutter: '#b3b1ab', seed: s }), fine)),
    broad = [76, 77].map(s => windows(sash(2.88, 1.34, CONCRETE, { ...look, sashes: [0.69, 0.31], shutter: '#b3b1ab', seed: s }), fine)),
    ROWS = [3.06, 5.78, 8.58, 11.38],
    // how far the shutters were down when the picture was taken
    shut = [[0.5, 0.12], [0, 0], [0.16, 0.1], [0.08, 1]] // prettier-ignore
  skin(
    out,
    f,
    rect(0, -0.8, L, 13.3),
    DARK,
    [
      gap(...DOOR),
      ...GATES.map(([a, b]) => gap(a, 0.12, b, 1.95)),
      ...[4.5, 7.26, 10.16].map((v, i) => left[i](1.25, v)),
      ...ROWS.flatMap((v, i) => [slim[i % 2](4.32, v, shut[i][0]), broad[i % 2](6.66, v, shut[i][1])]),
    ],
    fine,
    0,
    0.1,
  )
  bump(out, f, 0, -0.8, L, 6)
  if (fine) foot(out, f, L, 0.3)
  // the pale pier between the two windows of each storey
  for (const v of ROWS) f.block(m, 5.0, v, 5.22, v + 1.34, 0, 0.015, CONCRETE)
  // ---- the entrance: a white frame with a side light and a closed light above, set back between painted cheeks
  const hall = recess(out, f, ...DOOR, 0.3, plaster('#c3c4c1'), { mat: 'stone', tint: '#77746e' }),
    entry = gridAt({ w: 2.06, h: 2.93, cols: [[1.42, [[2.3, 'wood'], [0, 'glass']]], [0, [[2.3, 'glass'], [0, 'glass']]]], frame: WHITER, side: WHITER, door: WHITER, leaf: 'flat', deep: 0.01, e: 0.1, room: 'hall', hand: -1 }, fine)(0, 0) // prettier-ignore
  out.on(hall, entry.part, 0, 0, 0.02)
  for (const [a, b] of GATES) {
    const g = recess(out, f, a, 0.12, b, 1.95, 0.12, WHITER, { mat: 'concrete', tint: '#77746e' }),
      sheet: Paint = { mat: 'paint', tint: '#b4b4ad' }
    g.panel(m, 0, 0, b - a, 1.83, 0.02, sheet)
    if (!fine) continue
    for (const v of [0.02, 0.62, 1.22, 1.75]) g.panel(m, 0.02, v, b - a - 0.02, v + 0.03, 0.025, { mat: 'paint', tint: '#96968f' })
    g.block(m, (b - a) / 2 - 0.06, 0.95, (b - a) / 2 + 0.06, 0.98, 0.02, 0.06, IRON)
    f.block(m, (a + b) / 2 - 0.5, 2.08, (a + b) / 2 - 0.24, 2.22, 0, 0.09, { mat: 'paint', tint: '#a88d4d' })
  }
  if (fine) {
    hall.block(m, 0.62, 0.55, 0.86, 1.95, 0.02, 0.055, { mat: 'plain', tint: '#39434c' })
    // its number is painted on the left cheek
    letters(out, new Face(f.at(DOOR[0], 0, -0.3), f.t), 0.15, 1.95, 0.2, 0.17, '21', '#2b2b2b', 0.01)
    f.block(m, 0.1, -0.3, 2.4, 0.15, -0.04, 0.03, { mat: 'concrete', tint: '#77746e' })
    pipe(out, f, L - 0.12, EAVE + 0.05, 0.25, HANG + 0.07, { mat: 'paint', tint: '#3f4447' })
  }
  // ---- eaves: a pale board on the wall, a dark gutter over it
  f.block(m, 0, EAVE - 0.24, L, EAVE - 0.02, 0, 0.05, { mat: 'paint', tint: '#aaa18f' })
  cove(out, f, [[0, 0], [L, 0]], EAVE - 0.06, EAVE - 0.02, HANG, GUTTER, fine, GUTTER, 0.2) // prettier-ignore
  const [r, top] = RIDGE
  plate(m, f, [[0, HANG, EAVE], [L, HANG, EAVE], [L, r, top], [0, r, top]], TILE, GUTTER, fine) // prettier-ignore
  plate(m, f, [[L, BACK - 0.35, 13.1], [0, BACK - 0.35, 13.1], [0, r, top], [L, r, top]], TILE, GUTTER, fine) // prettier-ignore
  // ---- the south gable, hung with dark slates where it looks over the roof of no. 23
  const s = flank(f, L, BACK, 0, 'right')
  skin(out, s.f, [[0, -0.8], [-BACK, -0.8], [-BACK, 13.25], [-r, top + 0.02], [0, 13.25]], { mat: 'roof-tile', tint: '#3b3836' }, [], fine, 0, 0) // prettier-ignore
  // ---- the yard: plain plaster, and a bay with a flat roof
  const yard = line([217.27, 22.18], [217.05, 30.5], Z),
    sleep = [78, 79].map(k => windows(sash(1.3, 1.4, REAR, { deep: 0.18, seed: k }), fine)),
    FLOORS = [1.4, 4.2, 7.0, 9.8]
  skin(out, yard.f, rect(0, -0.8, yard.L, 13.25), REAR, FLOORS.map((v, i) => sleep[i % 2](6.3, v)), fine, 0, 0.2) // prettier-ignore
  bump(out, yard.f, 0, -0.8, yard.L, 3)
  const D = 1.35,
    LID = 13.15
  bay(out, yard.f, [0.05, 4.2, D], [[4.2, LID], [0.05, LID]], REAR, FLOORS.map((v, i) => sleep[(i + 1) % 2](2.1, v)), fine) // prettier-ignore
  m.face([yard.f.at(0.05, LID, D), yard.f.at(4.2, LID, D), yard.f.at(4.2, LID, 0), yard.f.at(0.05, LID, 0)], { mat: 'roof-flat', tint: '#7d8070' }) // prettier-ignore
  // a broad stack under a pale lid on the front slope
  box(m, LAND, 206.95, 208.1, -28.95, -27.85, 14.3, 15.9, { mat: 'paint', tint: '#5d5f60' }, { mat: 'concrete', tint: '#c4c2ba' }, 0.05)
  if (!fine) return out
  yard.f.block(m, 0, LID - 0.16, 4.25, LID + 0.06, D - 0.1, D + 0.04, GUTTER)
  tube(m, [f.at(0, top + 0.12, r), f.at(L, top + 0.12, r)], 0.095, 6, { mat: 'roof-tile', tint: '#4b4643', k: 0.88 }, true)
  return out
}
