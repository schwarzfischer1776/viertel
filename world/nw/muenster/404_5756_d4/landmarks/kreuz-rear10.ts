// The garden side of the corner house, Körnerstraße 10: its three walls round the yard, a top floor set back behind roof terraces under a
// flat strip of sheet metal, a flat dormer over the balconies, and two roof terraces cut into the ridge.
//
// MEASURED: places from the aerial picture (10 cm, so about 20 cm), heights from the surface model (a point every metre, so 0.3 to 0.5 m).
// The survey has hips where the roof runs on to both neighbours; the surface model shows gables there, so the roof is laid anew. GUESSED:
// every window and door, the railings, the heights of the white walls between the terraces, the lower balcony, which the upper one hides
// from above, all colours but those of the roofs, and the downpipes. No free photo shows this side.
import type { Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { prism, type Face } from '../../../../../kit/shapes.ts'
import type { SurveyBuilding } from '../../../../../kit/types.ts'
import { bump, chimney, clinker, foot, line, pipe, plate, rect, roofWindow, skin } from './fronts.ts'
import { bath, DECK, door, fenster, PALE, rail } from './kreuz-rear.ts'
import { BRICK, HUNG, LEAD, LID, PIPE, ROOF, SHADE } from './kreuz-ziegel.ts'
import { kasten, stack } from './nord-rear.ts'

const Z = 57.5,
  /** Eaves, floor of the terraces along them, and the flat strip above. */ E = 9.77,
  LOW = 9.3,
  FLAT = 12,
  /** How far behind the walls the top floor stands, on the long sides and on the short one, and where the tiles begin again. */
  IN = 1.55,
  SHORT = 1.4,
  TILES = 2.95,
  // the walls round the yard from west to south
  P: V2[] = [
    [165.93, 60.28],
    [174.49, 62.82],
    [179.55, 59.24],
    [179.67, 56.48],
  ],
  [W, D, S] = [0, 1, 2].map(i => line(P[i], P[i + 1], Z)),
  xy = (f: Face, u: number, d: number): V2 => [f.at(u, 0, -d)[0], f.at(u, 0, -d)[1]],
  /** Where two walls meet that stand a and b behind the lines f and g. */
  meet = (f: Face, a: number, g: Face, b: number): V2 => {
    const det = f.n[0] * g.n[1] - f.n[1] * g.n[0],
      [p, q] = [f.o[0] * f.n[0] + f.o[1] * f.n[1] - a, g.o[0] * g.n[0] + g.o[1] * g.n[1] - b]
    return [(p * g.n[1] - q * f.n[1]) / det, (f.n[0] * q - g.n[0] * p) / det]
  },
  /** The line `d` behind the walls, `e` behind the short one, from u on the first wall to the neighbour in the south. */
  behind = (u: number, d: number, e = d): V2[] => [xy(W.f, u, d), meet(W.f, d, D.f, d), meet(D.f, d, S.f, e), xy(S.f, S.L - 0.03, e)]

// ---- the roof, laid anew
const RIDGE = 15.28,
  CREST = 15.08,
  // ridge from the western neighbour over both bends to the southern one
  R: V2[] = [
    [164.96, 66.22],
    [175.58, 69.35],
    [184.97, 62.72],
    [185.63, 62.52],
    [185.653, 62.003],
    [185.89, 56.79],
  ],
  K: V2 = [191.62, 57.06],
  J: V2 = [191.24, 65.56],
  /** The terrace in the southern ridge, and the smaller one on the western slope, counter-clockwise. */
  PIT: V2[] = [
    [183.85, 58.05],
    [187.95, 58.05],
    [187.95, 62.15],
    [183.85, 62.15],
  ],
  NEST: V2[] = [xy(W.f, 7.2, 4.2), xy(W.f, 9.55, 4.2), xy(W.f, 9.55, 5.72), xy(W.f, 7.2, 5.72)],
  depth = (f: Face, [x, y]: V2) => -((x - f.o[0]) * f.n[0] + (y - f.o[1]) * f.n[1]),
  climb = (f: Face, p: V2, top: number, ridge: V2) => FLAT + ((depth(f, p) - TILES) * (top - FLAT)) / (depth(f, ridge) - TILES),
  EAST = line(K, J, Z).f,
  /** Height of the roof round the two terraces. */
  slope = (p: V2) => climb(W.f, p, RIDGE, R[1]),
  saddle = (p: V2) =>
    Math.min(
      Math.max(climb(D.f, p, RIDGE, R[2]), climb(S.f, p, CREST, R[3])),
      E + (depth(EAST, p) * (CREST - E)) / depth(EAST, R[3]),
      CREST,
    )

/** The part of a plane left of the line from a to b, or right of it. */
function side(q: readonly V3[], a: V2, b: V2, left: boolean): V3[] {
  const s = ([x, y]: V3) => ((b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0])) * (left ? 1 : -1),
    out: V3[] = []
  q.forEach((p, i) => {
    const o = q[(i + 1) % q.length],
      [v, w] = [s(p), s(o)]
    if (v >= 0) out.push(p)
    if (v * w < 0) {
      const k = v / (v - w)
      out.push([p[0] + (o[0] - p[0]) * k, p[1] + (o[1] - p[1]) * k, p[2] + (o[2] - p[2]) * k])
    }
  })
  return out
}
const area = (q: readonly (readonly number[])[]) =>
  q.reduce((s, [x, y], i) => s + x * q[(i + 1) % q.length][1] - y * q[(i + 1) % q.length][0], 0) / 2
/** Roof planes without what lies over a hole. */
const less = (planes: V3[][], hole: readonly V2[]) =>
  planes.flatMap(q => {
    const out: V3[][] = []
    hole.forEach((a, i) => {
      const b = hole[(i + 1) % hole.length]
      out.push(side(q, a, b, false))
      q = side(q, a, b, true)
    })
    return out.filter(r => r.length > 2 && area(r) > 0.02)
  })

/** The survey of the house with the roof it really has: only the planes towards the streets stay as they were. */
export function roofed(plan: SurveyBuilding): SurveyBuilding {
  const at = (p: V2, v: number): V3 => [p[0], p[1], v],
    [, w1, w2] = behind(0, TILES),
    // both party walls stand askew to the walls of the yard
    west = at([165.43, 63.22], FLAT),
    south = at([182.616, 56.632], FLAT),
    [r0, r1, r2, r3, r4, r5] = R.map((p, i) => at(p, i < 3 ? RIDGE : CREST)),
    mine: V3[][] = [
      [west, at(w1, FLAT), r1, r0],
      [at(w1, FLAT), at(w2, FLAT), r4, r2, r1],
      [at(w2, FLAT), south, r5, r4],
      [r4, r3, r2],
      [at(K, E), at(J, E), r3, r4, r5],
      [at([163.94, 72.15], E), r0, r1, at([176.8, 75.91], E)],
    ],
    kept = plan.roofs.filter(([q]) => {
      // the planes of the cut corner: all their lower corners lie on its two towers or between them
      const low = Array.from({ length: q.length / 3 }, (_, i) => [q[i * 3] / 100, q[i * 3 + 1] / 100, q[i * 3 + 2] / 100 - Z]).filter(p => p[2] < E + 0.2) // prettier-ignore
      return low.every(p => p[1] > 65 && p[0] > 176)
    })
  const cut = less(less(mine, PIT), NEST).map(q => [q.flatMap(p => [p[0] * 100, p[1] * 100, (p[2] + Z) * 100].map(Math.round))])
  return { ...plan, roofs: [...kept, ...cut] }
}
/** The walls of the yard, for `closed`. */
export const YARD: [V2, V2][] = [0, 1, 2].map(i => [P[i], P[i + 1]])
const round = (q: readonly V2[]): [V2, V2][] => q.map((p, i) => [p, q[(i + 1) % q.length]])
/** Edges of the roof that the kit would trim with a pale board. */
export const TRIM: [V2, V2][] = [...round(behind(0, TILES)).slice(0, 3), ...round(PIT), ...round(NEST)]

/** A hole in the roof: floor, walls up to the tiles, a strip of sheet metal along the edge. `mid`: where the ridge crosses a side. */
function pit(
  out: Part,
  ring: readonly V2[],
  floor: number,
  roof: (p: V2) => number,
  mid: (i: number) => number | null,
  open: number,
  fine: boolean,
) {
  const m = out.m
  m.face(ring.map(([x, y]): V3 => [x, y, Z + floor]), DECK) // prettier-ignore
  round(ring).forEach(([a, b], i) => {
    const t = mid(i),
      on = (k: number, off = 0): V2 => {
        const l = Math.hypot(b[0] - a[0], b[1] - a[1])
        return [a[0] + (b[0] - a[0]) * k + ((b[1] - a[1]) / l) * off, a[1] + (b[1] - a[1]) * k - ((b[0] - a[0]) / l) * off]
      },
      up = (p: V2, h: number): V3 => [p[0], p[1], Z + roof(p) + h],
      steps = t === null ? [0, 1] : [0, t, 1]
    if (i !== open) m.face([[b[0], b[1], Z + floor], [a[0], a[1], Z + floor], ...steps.map(k => up(on(k), 0.1))], HUNG) // prettier-ignore
    if (!fine) return
    steps.slice(1).forEach((k, j) => {
      const [p, q] = [steps[j] - (j ? 0 : 0.03), k + (k === 1 ? 0.03 : 0)],
        [e, g, h, n] = [on(p, 0.16), on(q, 0.16), on(q, -0.05), on(p, -0.05)]
      m.face([up(e, 0.15), up(g, 0.15), up(h, 0.17), up(n, 0.17)], LEAD)
      m.face([up(h, 0.02), up(n, 0.02), up(n, 0.17), up(h, 0.17)], LEAD)
      m.face([up(e, 0.02), up(g, 0.02), up(g, 0.15), up(e, 0.15)], LEAD)
    })
  })
}
/** The gable between this house and the next, `k` above its own roof, with a pale coping. It looks west. */
function firewall(out: Part, fine: boolean) {
  const { f, L } = line([163.94, 72.15], P[0], Z),
    m = out.m,
    TOP: V2[] = [
      [1.2, 10.95],
      [6.05, 15.62],
      [L, 10.1],
    ],
    ring: V2[] = [[1.2, 9.2], [L, 9.2], [L, 10.1], TOP[1], TOP[0]] // prettier-ignore
  m.face(ring.map(p => f.at(p[0], p[1], 0)), BRICK) // prettier-ignore
  m.face([...ring].reverse().map(p => f.at(p[0], p[1], -0.3)), BRICK) // prettier-ignore
  m.face([f.at(L, 9.2, 0), f.at(L, 9.2, -0.3), f.at(L, 10.1, -0.3), f.at(L, 10.1, 0)], BRICK)
  // the corners of a plate run counter-clockwise seen from above
  for (const [a, b] of [
    [TOP[0], TOP[1]],
    [TOP[1], [L + 0.04, 10.06] as V2],
  ])
    plate(m, f, [[a[0], 0.04, a[1]], [b[0], 0.04, b[1]], [b[0], -0.34, b[1]], [a[0], -0.34, a[1]]], PALE, PALE, fine, 0.07) // prettier-ignore
}

export function rear10(out: Part, fine: boolean) {
  const m = out.m,
    F = [0.95, 3.95, 6.6],
    // the terraces begin here on the western wall; before them come the tiles, the dormer, and tiles again
    U = 6.7,
    BOX = [1.85, 5.4],
    tan = (RIDGE - E) / depth(W.f, R[1])
  // ---- the walls
  for (const [{ f, L }, list] of [
    [
      W,
      F.flatMap((v, k) => [
        fenster(out, W.f, fine, 0.45, 1.6, v, k + 100, k === 1 ? 0.5 : 0),
        door(out, W.f, fine, 2.6, 4.4, v, k + 103),
        fenster(out, W.f, fine, 4.75, 5.6, v, k + 106),
        fenster(out, W.f, fine, 6.95, 8.15, v, k + 109),
      ]),
    ],
    [
      D,
      F.flatMap((v, k) => [
        fenster(out, D.f, fine, 0.9, 2.15, v, k + 112, k === 2 ? 0.4 : 0),
        bath(out, D.f, fine, 3.05, v, k + 115),
        k ? fenster(out, D.f, fine, 4.0, 5.25, v, k + 118) : door(out, D.f, fine, 4.05, 5.05, v, 118),
      ]),
    ],
    [S, F.map((v, k) => fenster(out, S.f, fine, 0.75, 1.95, v, k + 121))],
  ] as const) {
    // the dark sheet behind a shady wall must not look out of the floor of the terrace
    const top = f === W.f ? E : LOW - 0.02
    skin(out, f, f === W.f ? [[0, -0.6], [L, -0.6], [L, LOW - 0.02], [U, LOW - 0.02], [U, E], [0, E]] : rect(0, -0.6, L, top), BRICK, list, fine, 0, 0.3) // prettier-ignore
    bump(out, f, 0, -0.6, L, E)
    // parapet with a railing on it
    const from = f === W.f ? U : -0.12,
      to = f === S.f ? L : L + 0.12
    f.block(m, from, LOW - 0.02, to, E, -0.22, 0, BRICK)
    f.block(m, from, E, to, E + 0.05, -0.25, 0.04, PALE)
    rail(m, f, Math.max(from, 0), L, -0.1, E + 0.05, LOW + 1.02, fine)
  }
  // ---- the western slope below the strip: tiles at the party wall and between dormer and terrace
  for (const [a, b] of [
    [0.3, BOX[0]],
    [BOX[1], U],
  ]) {
    plate(m, W.f, [[a, 0.12, E - 0.12 * tan], [b, 0.12, E - 0.12 * tan], [b, -2.33, E + 2.33 * tan], [a, -2.33, E + 2.33 * tan]], ROOF, SHADE, fine, 0.1) // prettier-ignore
    W.f.block(m, a, E - 0.18, b, E - 0.05, 0, 0.2, PIPE)
  }
  // seen from the garden the dormer stands on the wall, above the balconies
  const w = line(P[1], P[0], Z).f
  kasten(out, w, Z, { u0: W.L - BOX[1], u1: W.L - BOX[0], near: -2.6, far: 0.03, low: E, top: FLAT, sill: 0.5, h: 1.25, w: 1.2, at: [0.95, 2.6], wall: HUNG }, fine) // prettier-ignore
  stack(out, w, Z, W.L - 5.85, W.L - 2.35, 0, 2.3, F.slice(1), fine)

  // ---- the top floor behind its terraces
  const face = behind(U, IN, SHORT),
    edge = behind(U, IN - 0.13, SHORT - 0.13),
    tiles = behind(U, TILES + 0.06),
    floor = [xy(W.f, U, 0), P[1], P[2], P[3], ...[...face].reverse()],
    lid = (q: V2[]) => prism(m, q, Z + FLAT - 0.1, Z + FLAT + 0.02, LID)
  m.face(floor.map(([x, y]): V3 => [x, y, Z + LOW]), DECK) // prettier-ignore
  lid([xy(W.f, 0.3, 2.25), xy(W.f, U, 2.25), xy(W.f, U, TILES + 0.06), xy(W.f, 0.3, TILES + 0.06)])
  lid([...edge, ...[...tiles].reverse()])
  const doors: [number, number][][] = [
    [[0.75, 2.35]],
    [
      [0.95, 2.75],
      [4.75, 6.55],
    ],
    [[1.0, 2.6]],
  ]
  doors.forEach((list, i) => {
    const { f, L } = line(face[i], face[i + 1], Z)
    skin(out, f, rect(0, LOW, L, FLAT - 0.05), HUNG, list.map(([a, b], k) => door(out, f, fine, a, b, LOW, 124 + i * 2 + k)), fine, 0, 0) // prettier-ignore
    bump(out, f, 0, LOW, L, FLAT)
    f.block(m, i ? -0.1 : 0, FLAT - 0.2, L + (i < 2 ? 0.1 : 0), FLAT + 0.04, 0, 0.16, PALE)
  })
  // the slope beside the first terrace, and the end of the top floor above it
  const s = (d: number) => E + 0.1 + d * tan
  m.face([W.f.at(U, LOW, 0), W.f.at(U, LOW, -IN), W.f.at(U, s(IN), -IN), W.f.at(U, s(0), 0)], HUNG)
  m.face([W.f.at(U, s(IN), -IN), W.f.at(U, FLAT, -IN), W.f.at(U, FLAT, -2.35)], HUNG)
  // white walls between the terraces, the last one towards the neighbour
  const middle = line(face[1], face[2], Z)
  for (const [a, b] of [
    [P[1], face[1]],
    [xy(D.f, 3.1, 0), xy(middle.f, 3.78, 0)],
    [P[2], face[2]],
    [xy(S.f, S.L - 0.08, 0), xy(S.f, S.L - 0.08, SHORT)],
  ]) {
    const { f, L } = line(a, b, Z)
    f.block(m, 0.02, LOW, L, LOW + 1.75, -0.05, 0.05, PALE)
  }

  // ---- the terraces in the ridge
  const ridgeAt = (i: number) => (i === 0 ? 0.48 : i === 2 ? 0.56 : null)
  pit(out, PIT, FLAT, saddle, ridgeAt, 2, fine)
  const north = line(PIT[3], PIT[2], Z)
  skin(out, north.f, [[0, FLAT], [north.L, FLAT], [north.L, saddle(PIT[2]) + 0.1], [1.8, CREST + 0.1], [0, saddle(PIT[3]) + 0.1]], PALE, [door(out, north.f, fine, 0.65, 2.45, FLAT, 131)], fine, 0, 0) // prettier-ignore
  pit(out, NEST, 12.6, slope, () => null, 2, fine)
  const nest = line(NEST[3], NEST[2], Z)
  skin(out, nest.f, rect(0, 12.6, nest.L, slope(NEST[2]) + 0.1), PALE, [door(out, nest.f, fine, 0.45, 1.9, 12.5, 132)], fine, 0, 0) // prettier-ignore

  // ---- the ends towards the neighbours
  firewall(out, fine)
  const g = line([179.85, 56.5], K, Z)
  m.face([[1.22, 9], [g.L, 9], [g.L, E + 0.1], [6.05, CREST + 0.1], [2.77, FLAT + 0.1], [1.22, FLAT]].map(([u, v]) => g.f.at(u, v)), BRICK) // prettier-ignore
  chimney(out, 180.75, 66.15, Z + 13.6, Z + 16.5, 0.95, 0.75, -0.615, clinker('#6b3f34'), 0)
  if (!fine) return
  roofWindow(out, W.f, 1.2, 0.95, E, tan, 0.72, 0.95)
  roofWindow(out, W.f, 2.05, 3.85, slope(xy(W.f, 0, 0)), (RIDGE - FLAT) / (depth(W.f, R[1]) - TILES), 0.5, 0.5)
  for (const [f, u, top] of [
    [W.f, 0.2, E - 0.15],
    [W.f, W.L - 0.18, LOW],
    [S.f, 0.18, LOW],
  ] as [Face, number, number][])
    pipe(out, f, u, top, 0.6, 0.12, PIPE)
  for (const { f, L } of [W, D, S]) foot(out, f, L, 0.7)
}
