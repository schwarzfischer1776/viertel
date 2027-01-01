// Körnerstraße 12 and 14: the row that goes on south of the corner house in the same purple-brown brick, each with its white bay over a
// white entrance; under the left end of no. 14 a drive leads into the yard.
// No. 16 beside them, by another hand, is a program of its own: its sources and measures stand with it below.
//
// MEASURED: outlines and ridges from the survey, tops of the dormers from the surface model, the fronts laid flat from three frames of the
// drive of 8 February 2017 (s17a/1, 2 and 4): 10 to 15 cm. GUESSED: the sills that parked cars hide, and the yard.
import type { Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2 } from '../../../../../kit/mesh.ts'
import type { Face } from '../../../../../kit/shapes.ts'
import {
  BARE,
  body,
  bump,
  chimney,
  flank,
  foot,
  gridAt,
  inPlace,
  letters,
  line,
  number,
  pipe,
  plate,
  recess,
  rect,
  skin,
  windows,
  type P3,
} from './fronts.ts'
import { ridged } from './haus.ts'
import {
  BRICK,
  closed,
  entry,
  flashing,
  FRAME,
  french,
  hung,
  INNER,
  LEDGE,
  LID,
  lip,
  oriel,
  PAINT,
  passage,
  PIPE,
  ROOF,
  SHADE,
  snow,
  TAN,
  tee,
  UPRIGHT,
  win,
} from './kreuz-ziegel.ts'
import { CUT12, CUT14, edges16, rear12, rear14, rear16, without, type Cut } from './kreuz-rear.ts'
import { spot } from './plain.ts'

/** Body and roof of a house in this row; the roof ends at the wall, its lower edge is laid between the dormers afterwards. */
function row(id: string, c: readonly [V2, V2, V2, V2], z: number, eave: number, ridge: number, at: number, cut: Cut, fine: boolean) {
  const { f, L } = line(c[0], c[1], z),
    r = ridged(f, c, { eave, ridge, at }),
    out = closed(
      body(id, f, r.outline, without(r.roofs, cut)),
      {
        ...BARE,
        style: 'house-plaster',
        wall: BRICK,
        roof: ROOF,
        eave: 0.01,
        verge: 0.05,
        floors: 3,
        storey: 2.7,
        win: { frame: FRAME, w: 1.25, h: 1.35, sashes: 2, transom: 0, bars: [1, 2] },
      },
      [[c[0], c[1]], [c[2], c[3]]], // prettier-ignore
      fine,
      [[c[0], c[1]]],
    )
  bump(out, f, 0, -0.6, L, eave)
  // the house on the left is higher, here as at no. 14
  const deep = -r.outline[3][1],
    fall = (ridge - eave) / (deep * at)
  flashing(out, f, [[0.28, eave - 0.28 * fall], [-deep * at, ridge], [-deep, eave]], fine) // prettier-ignore
  return { out, f, L, back: [c[2], c[3]] as const, roof: { eave, ridge, deep, at } }
}

export function no12(fine: boolean): Part {
  const E = 9.25,
    { out, f, L, back, roof } = row('batou', [[192.08, 46.86], [191.62, 57.06], [179.67, 56.48], [180.13, 46.24]], 58, E, 14.7, 0.49, CUT12, fine), // prettier-ignore
    cut = [1.08, 1.74, 2.42, 3.2] as const,
    small = { bars: [1, 2] as [number, number] },
    shop = gridAt({ w: 1.75, h: 2.4, cols: [[0.85, [[2.05, 'glass'], [0, 'glass']]], [0, [[2.05, 'leaf'], [0, 'glass']]]], frame: PAINT, side: INNER, deep: 0.16, e: 0.07, room: 'office' }, fine) // prettier-ignore
  skin(
    out,
    f,
    rect(0, -0.6, 3.75, E),
    BRICK,
    [
      tee(out, f, fine, cut, 6.45, 7.1, 8.52),
      tee(out, f, fine, cut, 3.82, 4.45, 5.88, [1, 0.8, 1]),
      win(out, f, fine, 0.85, 1.5, 1.6, 2.92, { ...small, seed: 51 }),
      win(out, f, fine, 2.35, 1.5, 3.1, 2.92, { ...small, seed: 52 }),
    ],
    fine,
    0,
    0.15,
  )
  skin(out, f, rect(3.75, 3.2, 6.35, E), BRICK, [], fine, 0, 0)
  skin(
    out,
    f,
    rect(6.35, -0.6, L, E),
    BRICK,
    [
      win(out, f, fine, 8.1, 4.45, 9.35, 5.85, { bars: [2, 2], seed: 53 }),
      win(out, f, fine, 8.1, 7.1, 9.35, 8.5, { bars: [2, 2], seed: 54 }),
      shop(7.15, 0.75),
    ],
    fine,
    0,
    0.15,
  )
  entry(out, f, { u0: 3.75, u1: 6.35, v1: 3.22, door: [5.1, 0.85, 6.1, 2.95], plinth: 1.3, plate: [4.4, 1.6] }, fine)
  oriel(out, f, 3.66, 6.28, 3.2, fine, 3)
  hung(out, f, E, { u0: 3.75, u1: 6.55, top: 11.45, wins: [[4.1, 4.9], [5.3, 6.1]], v: [9.05, 10.85], bars: [2, 3] }, fine) // prettier-ignore
  hung(out, f, E, { u0: 1.4, u1: 2.85, top: 11.0, back: 0.3, wins: [[1.75, 2.5]], v: [9.75, 10.6] }, fine)
  hung(out, f, E, { u0: 8.15, u1: 9.5, top: 11.0, back: 0.3, wins: [[8.45, 9.2]], v: [9.75, 10.6] }, fine)
  lip(out, f, 0.05, 3.7, E, fine)
  lip(out, f, 6.6, L - 0.05, E, fine)
  snow(out, f, 6.7, 8.1, E, fine)
  rear12(out, f, back, roof, fine)
  if (!fine) return out
  f.block(out.m, 7.13, 3.15, 8.92, 3.45, 0, 0.008, UPRIGHT)
  for (const u of [0.1, 3.62, 6.5]) pipe(out, f, u, E - 0.35, 0.7, 0.36, PIPE)
  number(out, f, 4.4, 2.42, '12')
  foot(out, f, L, 0.5)
  return out
}

export function no14(fine: boolean): Part {
  const E = 9.5,
    { out, f, L, back, roof } = row('bf9f4', [[192.77, 31.5], [192.08, 46.86], [180.13, 46.29], [180.82, 30.91]], 58.5, E, 14.8, 0.48, CUT14, fine), // prettier-ignore
    two = { bars: [2, 2] as [number, number] }
  skin(
    out,
    f,
    rect(0, -0.6, 5.3, E),
    BRICK,
    [
      win(out, f, fine, 0.55, 4.6, 2.0, 6.0, { ...two, seed: 61 }),
      win(out, f, fine, 0.55, 7.35, 2.0, 8.75, { ...two, seed: 62 }, 0.94),
      french(out, f, fine, 3.85, 3.95, 4.68, 6.05),
      french(out, f, fine, 3.85, 6.65, 4.68, 8.7),
      passage(out, f, fine, 0.3, 0.88, 4.92, 3.05, 6),
    ],
    fine,
    0,
    0.15,
  )
  skin(out, f, rect(5.3, 3.5, 7.95, E), BRICK, [], fine, 0, 0)
  skin(
    out,
    f,
    rect(7.95, -0.6, L, E),
    BRICK,
    [
      win(out, f, fine, 8.6, 1.95, 9.42, 3.3, { bars: [1, 2], seed: 63 }),
      win(out, f, fine, 10.5, 1.95, 11.75, 3.3, { ...two, seed: 64 }),
      win(out, f, fine, 12.95, 1.95, 14.35, 3.3, { ...two, seed: 65 }),
      french(out, f, fine, 11.0, 3.9, 11.83, 6.0),
      french(out, f, fine, 11.0, 6.6, 11.83, 8.7),
      win(out, f, fine, 13.15, 4.6, 14.5, 6.0, { ...two, seed: 66 }, 0.25),
      win(out, f, fine, 13.15, 7.35, 14.5, 8.75, { ...two, seed: 67 }),
    ],
    fine,
    0,
    0.15,
  )
  entry(out, f, { u0: 5.3, u1: 7.95, v1: 3.52, door: [6.6, 0.95, 7.6, 3.05], plinth: 1.1, plate: [5.95, 1.8] }, fine)
  oriel(out, f, 5.42, 8.05, 3.5, fine, 4)
  hung(out, f, E, { u0: 5.45, u1: 8.25, top: 11.65, wins: [[5.8, 6.6], [7.0, 7.8]], v: [9.3, 11.05], bars: [2, 3] }, fine) // prettier-ignore
  hung(out, f, E, { u0: 1.5, u1: 3.1, top: 11.25, back: 0.3, wins: [[1.9, 2.7]], v: [10.0, 10.85], shut: 0.6 }, fine)
  hung(out, f, E, { u0: 12.5, u1: 14.1, top: 11.25, back: 0.3, wins: [[12.9, 13.7]], v: [10.0, 10.85] }, fine)
  lip(out, f, 0.05, 5.4, E, fine)
  lip(out, f, 8.3, L - 0.05, E, fine)
  snow(out, f, 8.4, 12.3, E, fine)
  rear14(out, f, back, roof, fine)
  if (!fine) return out
  for (const u of [0.1, 5.12, 8.15, L - 0.12]) pipe(out, f, u, E - 0.35, 0.75, 0.36, PIPE)
  number(out, f, 5.95, 2.62, '14')
  foot(out, f, L, 0.5)
  return out
}

// ---- no. 16
const STONE: Paint = { mat: 'concrete', tint: '#8d8a80' },
  RAW: Paint = { mat: 'concrete', tint: '#77746a' },
  WHITE: Paint = { mat: 'paint', tint: '#cfcfc9' },
  BOARD: Paint = { mat: 'paint', tint: '#48494a' },
  RED: Paint = { mat: 'roof-tile', tint: '#6b3b31' }

/** A narrow fin of bricks on the wall; concrete closes it below (`foot`) or on top. */
function fin(out: Part, f: Face, u: number, v0: number, v1: number, foot: boolean) {
  const D = 0.13,
    w = 0.28,
    [a, b] = foot ? [v0, v0 - 0.34] : [v1, v1 + 0.3],
    m = out.m
  f.block(m, u, v0, u + w, v1, 0, D, INNER)
  // a wedge that runs out into the wall
  const q = [f.at(u, a, D), f.at(u + w, a, D), f.at(u + w, b, 0.01), f.at(u, b, 0.01)]
  m.face(foot ? [...q].reverse() : q, STONE)
  const l = [f.at(u, a, 0), f.at(u, a, D), f.at(u, b, 0.01)],
    r = [f.at(u + w, a, D), f.at(u + w, a, 0), f.at(u + w, b, 0.01)]
  m.face(foot ? [...l].reverse() : l, STONE)
  m.face(foot ? [...r].reverse() : r, STONE)
}
/** A flat pyramid of concrete standing on its point. */
function gem(out: Part, f: Face, u: number, v: number) {
  const c = [f.at(u, v - 0.28, 0.004), f.at(u + 0.22, v, 0.004), f.at(u, v + 0.28, 0.004), f.at(u - 0.22, v, 0.004)],
    top = f.at(u, v, 0.11)
  for (let i = 0; i < 4; i++) out.m.face([c[i], c[(i + 1) % 4], top], STONE)
}
/** A flat piece of concrete on the wall, its corners counter-clockwise. */
function tile(out: Part, f: Face, c: readonly V2[], d: number, p: Paint) {
  out.m.face(
    c.map(([u, v]) => f.at(u, v, d)),
    p,
  )
  c.forEach(([u, v], i) => {
    const [x, y] = c[(i + 1) % c.length]
    out.m.face([f.at(u, v, 0), f.at(x, y, 0), f.at(x, y, d), f.at(u, v, d)], p)
  })
}
/** The small gable with a diamond cut into it over a window. `up` false: the same hanging under one. */
function crown(out: Part, f: Face, u: number, v: number, up = true) {
  const c: V2[] = up
    ? [[u - 0.34, v], [u + 0.34, v], [u + 0.34, v + 0.2], [u, v + 0.52], [u - 0.34, v + 0.2]] // prettier-ignore
    : [[u, v - 0.52], [u + 0.34, v - 0.2], [u + 0.34, v], [u - 0.34, v], [u - 0.34, v - 0.2]] // prettier-ignore
  tile(out, f, c, 0.05, STONE)
  const o = up ? v + 0.24 : v - 0.24
  out.m.face([f.at(u, o - 0.11, 0.053), f.at(u + 0.1, o, 0.053), f.at(u, o + 0.11, 0.053), f.at(u - 0.1, o, 0.053)], {
    mat: 'plain',
    tint: '#3a322e',
  })
}
/** One balcony: like the tooth of a saw it leaves the wall at u0 and stands out 85 cm at u1, where it turns straight back. Concrete up to
 *  the knee, white wire mesh in a round frame above it. */
function tooth(out: Part, f: Face, u0: number, u1: number, v0: number, v1: number, deep: number, fine: boolean) {
  const D = 0.85,
    m = out.m,
    q = line(spot(f, u0, 0), spot(f, u1, D), f.o[2]),
    s = flank(f, u1, -0.02, D, 'right'),
    under = [f.at(u0, v0, -deep), f.at(u1, v0, -deep), f.at(u1, v0, D), f.at(u0, v0, 0)]
  q.f.panel(m, 0, v0, q.L, v1, 0, RAW)
  s.f.panel(m, 0, v0, s.L, v1, 0, RAW)
  m.face(under, { mat: 'paint', tint: '#8f8d86' })
  const floor = v0 + 0.22
  m.face([f.at(u0, floor, 0), f.at(u1, floor, D), f.at(u1, floor, -deep), f.at(u0, floor, -deep)], RAW)
  if (!fine) {
    q.f.panel(m, 0, v1, q.L, v1 + 0.68, -0.05, { mat: 'plain', tint: '#96918c' })
    return
  }
  for (const [g, L] of [
    [q.f, q.L],
    [s.f, s.L],
  ] as const) {
    g.block(m, 0, floor, L, v1, -0.12, -0.002, RAW)
    // the frame, then the mesh
    const [a, b] = [0.12, L - 0.1]
    for (const v of [v1 + 0.05, v1 + 0.7]) g.block(m, a, v - 0.02, b, v + 0.02, -0.08, -0.04, WHITE)
    for (const u of [a, b]) g.block(m, u - 0.02, v1 - 0.05, u + 0.02, v1 + 0.72, -0.08, -0.04, WHITE)
    for (let u = a + 0.09; u < b - 0.03; u += 0.09) g.block(m, u - 0.0025, v1 + 0.05, u + 0.0025, v1 + 0.7, -0.063, -0.057, WHITE)
    for (let v = v1 + 0.14; v < v1 + 0.68; v += 0.09) g.block(m, a, v - 0.0025, b, v + 0.0025, -0.063, -0.057, WHITE)
  }
}
/** The gable of red tiles over the top balcony: `c` its middle, `w` half its width; the roof behind it climbs from `eave`. */
function gable(out: Part, f: Face, c: number, w: number, eave: number, tan: number, top: number, face: number, fine: boolean) {
  const T = 0.92,
    low = top - w * T,
    back = (v: number) => -(v - eave) / tan,
    m = out.m,
    R = face + 0.12
  plate(m, f, [[c - w, R, low], [c, R, top], [c, back(top), top], [c - w, back(low), low]], RED, SHADE, fine, 0.1) // prettier-ignore
  plate(m, f, [[c, R, top], [c + w, R, low], [c + w, back(low), low], [c, back(top), top]], RED, SHADE, fine, 0.1) // prettier-ignore
  if (!fine) return
  // white and dark boards take turns along both edges
  const n = Math.round(w / 0.16)
  for (const s of [-1, 1])
    for (let i = 0; i < n; i++) {
      const x = ((i + 0.5) / n) * w,
        v = top - x * T
      f.block(m, c + s * x - 0.045, v - 0.26, c + s * x + 0.045, v - 0.03, face + 0.02, face + 0.05, i % 2 ? WHITE : SHADE)
    }
}

/** Körnerstraße 16, about 1990 like its neighbours but by another hand: saw-tooth balconies under two gables, narrow fins of brick on
 *  concrete feet, concrete diamonds between the windows, and an open entrance behind a post with the number on it.
 *  MEASURED: the whole front laid flat from one frame (s17a/0, solved to 7 of 4,000 pixels), the balconies also from the next one: about
 *  10 cm along the street, 15 cm in height; roofs and gables from the surface model. GUESSED: what parked cars and the lower balcony hide:
 *  sills of the ground floor, the far end of the entrance, doors on the balconies. */
export function no16(fine: boolean): Part {
  const Z = 59,
    { f, L } = line([193.67, 8.68], [192.77, 31.5], Z),
    E = 10.2,
    T = 0.983,
    IN = 1.3,
    y = (d: number) => E - d * T,
    strip = (u0: number, u1: number, d0: number, d1: number): P3[] => [
      [u0, d0, y(d0)],
      [u1, d0, y(d0)],
      [u1, d1, y(d1)],
      [u0, d1, y(d1)],
    ],
    // the two stacks of balconies: wall, width of the top one under its gable
    LEFT = { u0: 3.05, u1: 6.5, c: 4.72, w: 1.68 },
    RIGHT = { u0: 16.0, u1: 20.95, c: 18.5, w: 1.75 },
    [p, q, r, s] = [LEFT.c - LEFT.w, LEFT.c + LEFT.w, RIGHT.c - RIGHT.w, RIGHT.c + RIGHT.w],
    out = closed(
      body(
        'be668',
        f,
        [[0, 0], [L, 0], [L, -11.85], [17, -11.85], [17, -16.7], [6.5, -16.7], [6.5, -6.7], [0, -6.7]], // prettier-ignore
        [
          // the slope to the street leaves out the two top balconies
          strip(0, p, 0, -4.35),
          strip(p, q, -IN, -4.35),
          strip(q, r, 0, -6),
          strip(r, s, -IN, -6),
          strip(s, L, 0, -6),
          [[0, -4.35, y(-4.35)], [6.5, -4.35, y(-4.35)], [6.5, -6.7, 12.2], [0, -6.7, 12.2]], // prettier-ignore
          [
            [6.5, -6, 16.1],
            [11.5, -6, 16.1],
            [6.5, -11.85, 10.35],
          ],
          [[11.5, -6, 16.1], [L, -6, 16.1], [L, -11.85, 10.35], [17, -11.85, 10.35]], // prettier-ignore
          [[6.5, -11.85, 10.35], [11.5, -6, 16.1], [11.5, -16.7, 16.1], [6.5, -16.7, 10.35]], // prettier-ignore
          [[11.5, -6, 16.1], [17, -11.85, 10.35], [17, -16.7, 10.35], [11.5, -16.7, 16.1]], // prettier-ignore
        ],
      ),
      { ...BARE, style: 'house-plaster', wall: BRICK, roof: RED, eave: 0.01, verge: 0.05, floors: 3, storey: 2.7, win: { frame: FRAME, w: 1.25, h: 1.35, sashes: 2, transom: 0, bars: [1, 1] } }, // prettier-ignore
      [[[193.67, 8.68], [192.77, 31.5]], ...edges16(f, L)], // prettier-ignore
      fine,
      [[[193.67, 8.68], [192.77, 31.5]]], // prettier-ignore
    ),
    m = out.m,
    V = [1.6, 4.45, 7.15] as const,
    H = [1.45, 1.3, 1.3] as const,
    // windows of one column: rows, left, right, how far the shutters are down
    col = (u0: number, u1: number, rows: readonly (0 | 1 | 2)[], shut: readonly number[] = []) =>
      rows.map((k, i) => {
        if (fine && k > 0) {
          // the field under a window: a groove on its left and two dark courses
          f.block(m, u0 - 0.02, V[k] - 1.02, u0 + 0.03, V[k] - 0.05, 0, 0.006, LEDGE)
          for (const v of [1.02, 0.88]) f.block(m, u0, V[k] - v, u1, V[k] - v + 0.05, 0, 0.018, LEDGE)
        }
        return win(out, f, fine, u0, V[k], u1, V[k] + H[k], { sashes: u1 - u0 > 1 ? [0.5, 0.5] : undefined, sill: PAINT, ledge: [0.03, 0.05, 0.06], deep: 0.12, seed: u0 * 7 + k }, shut[i] ?? 0) // prettier-ignore
      })
  rear16(out, f, L, fine)
  bump(out, f, 0, 0, L, E)
  // the wall in pieces: round the entrance and the balconies
  skin(out, f, rect(0, 0, 0.5, 3.2), BRICK, [], fine, 0, 0.1)
  skin(out, f, rect(0, 3.2, p, E), BRICK, col(0.98, 1.72, [1, 2], [0, 0.9]), fine, 0, 0.1)
  skin(out, f, rect(p, 3.2, q, 6.0), BRICK, [win(out, f, fine, 4.3, 4.4, 5.0, 5.6, { sill: PAINT, seed: 9 })], fine, 0, 0)
  skin(out, f, rect(5.6, 0, q, 3.2), BRICK, [], fine, 0, 0.1)
  skin(
    out,
    f,
    rect(q, 0, RIGHT.u0, E),
    BRICK,
    [
      ...col(6.62, 7.12, [0, 1, 2]),
      ...col(7.9, 9.18, [1, 2], [0, 0]),
      ...col(10.05, 10.7, [1, 2]),
      ...col(12.34, 13.6, [1, 2], [0.7, 0]),
      ...col(14.4, 15.05, [0, 1, 2]),
      win(out, f, fine, 9.85, V[0], 11.15, V[0] + H[0], { sashes: [0.5, 0.5], sill: PAINT, deep: 0.12, seed: 4 }),
    ],
    fine,
    0,
    0.1,
  )
  skin(out, f, rect(RIGHT.u1, 0, L, E), BRICK, col(21.68, 22.25, [0, 1, 2], [0, 0, 1]), fine, 0, 0.1)
  // beside the top balcony on the right, which is narrower than the two below
  skin(out, f, rect(RIGHT.u0, 8.85, r, E), BRICK, [], fine, 0, 0)
  skin(out, f, rect(s, 8.85, RIGHT.u1, E), BRICK, [], fine, 0, 0)

  const glass = gridAt({ w: 2.3, h: 2.15, cols: [[1.25, [[0, 'glass']]], [0, [[0, 'glass']]]], frame: PAINT, side: INNER, deep: 0.05, e: 0.08, room: 'home' }, fine), // prettier-ignore
    loggia = (o: typeof LEFT, teeth: readonly V2[]) => {
      const [low, high] = [teeth[0][0], teeth[teeth.length - 1][0]]
      // the open floors below the top one
      const back = recess(out, f, o.u0, low, o.u1, high, IN, INNER, RAW)
      skin(
        out,
        back,
        rect(0, 0, o.u1 - o.u0, high - low),
        INNER,
        teeth.slice(0, -1).map(([v]) => glass(0.5, v - low + 0.24)),
        fine,
        0,
        0,
      )
      // the top one under the gable: its walls reach up to the roof behind
      const [a, b, t] = [o.c - o.w, o.c + o.w, y(-IN)],
        at = (u: number, v: number, d: number) => f.at(u, v, d)
      skin(out, f, rect(a, high, b, t), INNER, [glass(a + 0.5, high + 0.24)], fine, -IN, 0)
      for (const [u, left] of [
        [a, true],
        [b, false],
      ] as const) {
        const inner = [at(u, high, 0), at(u, high, -IN), at(u, t, -IN), at(u, 11.3, 0)],
          cheek = [
            at(u + (left ? -0.06 : 0.06), E - 0.02, 0.02),
            at(u + (left ? -0.06 : 0.06), 11.4, 0.02),
            at(u + (left ? -0.06 : 0.06), 11.4, -1.22),
          ]
        m.face(left ? inner : [...inner].reverse(), BOARD)
        m.face(left ? cheek : [...cheek].reverse(), BOARD)
        f.block(m, u - 0.08, E - 0.1, u + 0.08, 11.45, -0.14, 0.02, { mat: 'paint', tint: '#7d7f7e' })
      }
      // the closed point of the gable, seen from below as well
      const top = 13.1
      m.face([at(a, 11.35, -0.1), at(b, 11.35, -0.1), at(o.c, top, -0.1)], BOARD)
      m.face([at(a, 11.35, -IN), at(b, 11.35, -IN), at(b, 11.35, -0.1), at(a, 11.35, -0.1)], BOARD)
      gable(out, f, o.c, o.w + 0.22, E, T, top + 0.06, 0, fine)
      for (const [v0, v1] of teeth) tooth(out, f, o.u0, o.u1, v0, v1, v0 === high ? 0 : 0.02, fine)
      if (!fine) return
      // two white poles hold all the mesh frames together
      const z = line(spot(f, o.u0, 0), spot(f, o.u1, 0.85), Z)
      for (const k of [0.2, 1.0]) z.f.block(m, z.L * k - 0.03, low + 0.15, z.L * k + 0.03, high + 2.1, 0.06, 0.12, WHITE)
      for (const [v] of teeth)
        for (const k of [0.2, 1.0]) z.f.block(m, z.L * k - 0.012, v + 0.5, z.L * k + 0.012, v + 0.53, -0.02, 0.07, WHITE)
    }
  loggia(LEFT, [[6.0, 6.85], [8.9, 9.75]]) // prettier-ignore
  loggia(RIGHT, [[3.45, 4.15], [5.98, 6.8], [8.87, 9.7]]) // prettier-ignore

  // under the balconies on the right the wall stands back as well
  const low = recess(out, f, RIGHT.u0, 0, RIGHT.u1, 3.45, IN, INNER, { mat: 'paving-small', tint: '#77726b' }, RAW)
  skin(
    out,
    low,
    rect(0, 0, RIGHT.u1 - RIGHT.u0, 3.45),
    INNER,
    [
      windows({ w: 1.0, h: 2.15, frame: FRAME, e: 0.09, deep: 0.06, side: PAINT, sill: null, bars: [1, 2], room: 'hall' }, fine)(2.2, 0.72),
      windows({ w: 1.3, h: 1.35, frame: FRAME, e: 0.07, deep: 0.06, side: PAINT, sill: PAINT, sashes: [0.5, 0.5] }, fine)(3.75, 1.5),
    ],
    fine,
    0,
    0,
  )

  // the open entrance, a step above the pavement
  const hall = recess(out, f, 0.5, 0.95, 5.6, 3.2, 1.9, INNER, { mat: 'stone', tint: '#6f6c66' }, RAW)
  const door = windows({ w: 1.9, h: 2.1, frame: FRAME, e: 0.1, deep: 0.06, side: PAINT, sill: null, sashes: [0.5, 0.5], bars: [1, 2], room: 'hall' }, fine) // prettier-ignore
  skin(out, hall, rect(0, 0, 5.1, 2.25), INNER, [door(3.9, 0.02)], fine, 0, 0)
  f.panel(m, 0.5, 0, 5.6, 0.95, 0.002, INNER)
  f.block(m, 3.24, 0.9, 3.46, 3.3, -0.42, -0.02, STONE)
  const D = 3.35
  tile(out, f, [[D, 2.72], [D + 0.64, 3.4], [D, 4.08], [D - 0.64, 3.4]], 0.06, STONE) // prettier-ignore
  tile(out, f, [[0.5, 2.8], [0.82, 3.24], [0.5, 3.5]], 0.03, STONE) // prettier-ignore
  tile(out, f, [[5.64, 2.76], [5.64, 3.48], [4.95, 3.48], [5.3, 2.8]], 0.03, STONE) // prettier-ignore

  // small dormers with a gable of their own stand between the large ones
  for (const c of [1.35, 9.0, 13.55]) {
    const d = -0.32,
      g = windows({ w: 0.95, h: 0.72, frame: FRAME, e: 0.07, deep: 0.05, side: PAINT, sill: null, bars: [2, 2] }, fine)
    skin(out, f, [[c - 0.68, y(d)], [c + 0.68, y(d)], [c + 0.68, 11.4], [c, 12.0], [c - 0.68, 11.4]], BOARD, [g(c, 10.6)], fine, d, 0) // prettier-ignore
    for (const k of [-0.68, 0.68]) {
      const t = [f.at(c + k, y(d), d), f.at(c + k, 11.4, d), f.at(c + k, 11.4, -(11.4 - E) / T)]
      m.face(k < 0 ? t : [...t].reverse(), BOARD)
    }
    gable(out, f, c, 0.85, E, T, 12.1, d, fine)
  }
  // the dark edge of the roof between them
  for (const [a, b] of [
    [0.05, p - 0.1],
    [q + 0.1, r - 0.1],
    [s + 0.1, L - 0.05],
  ]) {
    plate(m, f, [[a, 0.32, E - 0.3], [b, 0.32, E - 0.3], [b, -0.06, E + 0.06], [a, -0.06, E + 0.06]], RED, SHADE, fine, 0.05) // prettier-ignore
    f.block(m, a, E - 0.38, b, E - 0.24, 0.26, 0.4, PIPE)
    f.block(m, a, E - 0.36, b, E - 0.3, 0, 0.3, SHADE)
  }
  const [x, z] = spot(f, 22.2, -4.6)
  chimney(out, x, z, Z + 13.5, Z + 18.1, 0.9, 0.6, Math.atan2(f.t[1], f.t[0]), BRICK, 0)
  if (!fine) return out

  letters(out, f, D, 3.4, 0.5, 0.42, '16', '#4a463f', 0.068)
  for (const u of [1.36, 10.38, 14.72, 21.96]) crown(out, f, u, 8.78)
  crown(out, f, 1.4, 4.32, false)
  for (const u of [8.55, 12.97]) for (const v of [3.85, 6.55, 9.3]) gem(out, f, u, v)
  for (const [u, a, b, foot] of [
    [9.24, 5.05, 9.15, true],
    [11.95, 5.05, 8.95, true],
    [13.68, 7.45, 9.15, true],
    [7.62, 7.45, 9.15, true],
    [8.2, 0.6, 3.2, false],
    [11.25, 0.6, 3.2, false],
    [3.95, 4.75, 6.0, true],
    [5.1, 4.6, 6.0, true],
    [2.7, 8.75, 9.8, true],
    [15.68, 8.95, 9.8, true],
  ] as const)
    fin(out, f, u, a, b, foot)
  // a concrete beam beside the window on the ground floor
  f.block(m, 8.85, 2.62, 9.7, 2.86, 0, 0.14, STONE)
  // letter boxes in the entrance
  for (const u of [0.35, 2.3]) {
    hall.block(m, u, 0.75, u + 0.75, 1.3, 0.01, 0.09, { mat: 'metal', tint: '#b9bab6' })
    for (const k of [0.25, 0.5]) hall.block(m, u + k - 0.01, 0.77, u + k + 0.01, 1.28, 0.09, 0.096, SHADE)
    hall.block(m, u + 0.02, 1.015, u + 0.73, 1.035, 0.09, 0.096, SHADE)
  }
  for (const u of [0.42, 6.42, 21.38]) pipe(out, f, u, E - 0.35, 0.7, 0.34, WHITE)
  foot(out, f, L, 0.5)
  return out
}
