// Hittorfstraße 3: a town house of about 1900 between two plain neighbours. Painted brick with white stucco, a curved gable over its left
// half, rough and smooth blocks in turn on two strips, balusters under the windows, a shell in the pediment.
//
// MEASURED: two photos of 2019, laid flat on the surveyed front (9.63 m wide): all lines on the wall, about 4 cm. Roof: the same photo with
// the depths of the surface model. GUESSED: the sides and the back.
import { baluster, mould, vase, volute } from '../../../../../kit/classical.ts'
import { Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { Face, random, tube } from '../../../../../kit/shapes.ts'
import {
  bar,
  BARE,
  body,
  bump,
  flush,
  foot,
  gap,
  grid,
  house,
  letters,
  line,
  pipe,
  recess,
  rect,
  roofWindow,
  skin,
  windows,
} from './fronts.ts'
import { shift, steps, surround } from './plain.ts'
import { curls, lift, section, shell, trim } from './stuck.ts'

const Z = 61.11,
  { f } = line([229.55, 161.46], [224.38, 169.81], Z),
  U0 = 0.19,
  U1 = 9.82,
  ORANGE = '#b9773c',
  BRICK = flush(ORANGE, false, 1.8), // painted, joints and all,
  STUCCO: Paint = { mat: 'plaster', tint: '#cfcdc5' },
  TILE: Paint = { mat: 'roof-tile', tint: '#b25a3f' },
  LEAD: Paint = { mat: 'metal', tint: '#6b7674' },
  REAR: Paint = { mat: 'plaster', tint: '#b9b4a6' },
  FRAME = '#e6e5df',
  C = 2.875, // middle of the gable
  PAIRS = [
    [2.04, 3.72],
    [6.79, 8.4],
  ] as const

/** A block hewn rough: a grid of points that stand out by chance. */
function rough(w: number, h: number, d: number, seed: number): Part {
  const out = new Part(),
    g = new Face([0, 0, 0], [0, -1, 0]),
    r = random(`rough ${seed}`),
    [nx, ny] = [14, 12],
    q = Array.from({ length: (nx + 1) * (ny + 1) }, (_, i) => {
      const [x, y] = [i % (nx + 1), Math.floor(i / (nx + 1))],
        rim = !x || !y || x === nx || y === ny
      return g.at(
        (x * w) / nx + (rim ? 0 : r.range(-0.012, 0.012)),
        (y * h) / ny + (rim ? 0 : r.range(-0.012, 0.012)),
        rim ? d * 0.7 : d * r.range(0.72, 1.02),
      )
    })
  out.m.solid = false
  out.m.paint(STUCCO)
  for (let y = 0; y < ny; y++)
    for (let x = 0; x < nx; x++) {
      const i = y * (nx + 1) + x
      out.m.face([q[i], q[i + 1], q[i + nx + 2]])
      out.m.face([q[i], q[i + nx + 2], q[i + nx + 1]])
    }
  for (const [a, b, c, e] of [
    [0, 0, w, 0],
    [w, 0, w, h],
    [w, h, 0, h],
    [0, h, 0, 0],
  ] as const)
    out.m.face([g.at(a, b, 0), g.at(c, e, 0), g.at(c, e, d * 0.7), g.at(a, b, d * 0.7)])
  return out
}
/** What sits on the frame of a window on the first floor: a shell between two scrolls that hang down. */
function crest(): Part {
  const out = new Part(),
    g = new Face([0, 0, 0], [0, -1, 0]),
    m = out.m
  m.solid = false
  m.face([g.at(-0.07, 0, 0.1), g.at(0.07, 0, 0.1), g.at(0.11, 0.3, 0.17), g.at(-0.11, 0.3, 0.17)], STUCCO)
  for (const s of [-1, 1]) {
    const a = [g.at(s * 0.07, 0, 0), g.at(s * 0.11, 0.3, 0), g.at(s * 0.11, 0.3, 0.17), g.at(s * 0.07, 0, 0.1)]
    m.face(s > 0 ? a.reverse() : a)
    tube(
      m,
      [g.at(s * 0.17, 0.33, 0.12), g.at(s * 0.13, 0.22, 0.13), g.at(s * 0.12, 0.1, 0.12), g.at(s * 0.16, 0.03, 0.1)],
      i => [0.035, 0.03, 0.024, 0.035][i],
      6,
      STUCCO,
      true,
    )
    for (let k = 0; k < 3; k++)
      tube(m, [g.at(s * 0.005, 0.07 + k * 0.07, 0.125 + k * 0.014), g.at(s * 0.085, 0.11 + k * 0.07, 0.135 + k * 0.014)], 0.014, 5)
  }
  m.face([g.at(-0.19, 0.3, 0), g.at(0.19, 0.3, 0), g.at(0.19, 0.3, 0.17), g.at(-0.19, 0.3, 0.17)])
  shell(m, g, 0, 0.3, 0.34, 0.16, 0.16, STUCCO)
  return out
}
/** Four sloping sides over a diamond or a square. */
const pyramid = (out: Part, g: Face, u: number, v: number, w: number, h: number, d: number, p: Paint = STUCCO) => {
  const q = [g.at(u, v - h, 0), g.at(u + w, v, 0), g.at(u, v + h, 0), g.at(u - w, v, 0)],
    t = g.at(u, v, d)
  q.forEach((a, i) => out.m.face([a, q[(i + 1) % 4], t], p))
}
const LEDGE: readonly V2[] = [[0, 0], [0.05, 0.02], [0.08, 0.09], [0.17, 0.14], [0.2, 0.2], [0.29, 0.22], [0.3, 0.31], [0, 0.34]],
  SILL: readonly V2[] = [[0, 0], [0.05, 0.02], [0.08, 0.06], [0.14, 0.07], [0.14, 0.12], [0, 0.14]],
  MAIN: readonly V2[] = [[0, 0], [0.06, 0.02], [0.1, 0.09], [0.24, 0.13], [0.34, 0.16], [0.4, 0.22], [0.42, 0.33], [0, 0.36]],
  THIN: readonly V2[] = [[0, 0], [0.04, 0.01], [0.05, 0.05], [0.09, 0.07], [0.09, 0.12], [0, 0.13]] // prettier-ignore

export function no3(fine: boolean) {
  const roofs = [
      ...section(U0, U1, [[0, 12.9], [-0.22, 12.98], [-0.95, 15.45], [-2.75, 18.35], [-11.29, 18.37]]), // prettier-ignore
      ...section(U0, 7.72, [[-11.29, 18.37], [-14.35, 18.5], [-15.9, 14.5]]), // prettier-ignore
    ],
    out = house(
      body('h3', f, [[U0, 0], [U1, 0], [U1, -11.29], [7.72, -11.29], [7.72, -15.9], [U0, -15.9]], roofs), // prettier-ignore
      {
        ...BARE,
        style: 'house-plaster',
        wall: REAR,
        roof: TILE,
        eave: 0.02,
        verge: 0,
        floors: 4,
        lift: 1.2,
        ground: 3.4,
        storey: 3.6,
        win: { frame: FRAME, w: 1.05, h: 1.85, sashes: 2, transom: 0.68, bars: [1, 1] },
      },
      [
        [
          [229.45, 161.62],
          [224.38, 169.81],
        ],
      ],
      fine,
    ),
    m = out.m,
    W = { frame: FRAME, side: STUCCO, sashes: [0.5, 0.5], whole: true, e: 0.055, deep: 0.17, sill: null },
    low = windows({ ...W, w: 1.04, h: 1.98, light: 0.6, room: 'home' }, fine),
    mid = windows({ ...W, w: 1.0, h: 2.02, light: 0.62 }, fine),
    top = windows({ ...W, w: 1.02, h: 1.88, light: 0.58 }, fine),
    DOOR = [0.82, 0.28, 2.0, 3.62] as const,
    // the gable, from its left foot over the top to the right
    half: V2[] = [[1.86, 13.42], [1.86, 13.95], [1.8, 14.35], [1.68, 14.75], [1.5, 15.08], [1.3, 15.33], [1.14, 15.45], [1.13, 15.68], [0.95, 15.84], [0.77, 16.08], [0.65, 16.38], [0.58, 16.7]], // prettier-ignore
    over: V2[] = [...half.map(([a, v]): V2 => [C - a, v]), ...[...half].reverse().map(([a, v]): V2 => [C + a, v])]

  // ---- ground floor: blocks of stucco
  const ground = [low(3.69, 1.62), low(6.81, 1.62), low(8.4, 1.62), gap(...DOOR)]
  skin(out, f, rect(U0, -0.4, U1, 4.62), STUCCO, ground, fine)
  // ---- brick above, up to the cornice and into the gable
  const wallTop: V2[] = [[U0, 4.62], [U1, 4.62], [U1, 12.94], [4.95, 12.94], [4.95, 13.42], ...[...over].reverse(), [0.84, 13.42], [0.84, 12.94], [U0, 12.94]], // prettier-ignore
    attic = windows({ ...W, w: 0.9, h: 1.5, light: 0.5, deep: 0.2 }, fine)(2.91, 13.05)
  skin(
    out,
    f,
    wallTop,
    BRICK,
    [...PAIRS.flat().map(u => mid(u, 5.5)), ...[2.09, 3.74, 6.76, 8.36].map(u => top(u, 9.37)), attic],
    fine,
    0,
    0.3,
  )
  m.face([...over].reverse().map(([u, v]) => f.at(u, v, -0.35)).reverse(), TILE) // prettier-ignore
  bump(out, f, U0, -0.4, U1, 13)

  // ---- main lines: they are what one sees from far away
  const P = 0.07, // how far the two strips stand out
    strips = [[0.36, 0.82], [4.92, 5.37]] as const, // prettier-ignore
    along = (a: number, b: number, e: number): V2[] => [[a, 0], ...strips.flatMap(([c, d]): V2[] => [[c - e, 0], [c - e, P + 0.04], [d + e, P + 0.04], [d + e, 0]]), [b, 0]] // prettier-ignore
  trim(out, f, along(0.14, 9.87, 0.12), 4.28, LEDGE, STUCCO, fine)
  trim(out, f, along(0.14, 9.87, 0.1), 8.22, LEDGE, STUCCO, fine)
  trim(out, f, [[5.3, 0], [U1 + 0.1, 0]], 12.58, MAIN, STUCCO, fine) // prettier-ignore
  trim(out, f, [[5.3, 0], [U1 + 0.02, 0]], 12.0, THIN, STUCCO, fine) // prettier-ignore
  f.block(m, 5.3, 12.13, U1, 12.58, 0, 0.05, STUCCO)
  for (const [a, b] of strips) {
    trim(out, f, [[a - 0.16, -0.02], [a - 0.16, P], [b + 0.16, P], [b + 0.16, -0.02]], 12.58, MAIN, STUCCO, fine) // prettier-ignore
    f.block(m, a, 4.62, b, 12.58, 0, P * 0.8, STUCCO)
    f.block(m, a + 0.1, 12.94, b - 0.02, 13.5, -0.36, P, STUCCO)
    m.face([f.at(b - 0.02, 12.94, -0.36), f.at(a + 0.1, 12.94, -0.36), f.at(a + 0.1, 13.5, -0.36), f.at(b - 0.02, 13.5, -0.36)], STUCCO)
    f.block(m, a + 0.02, 13.48, b + 0.06, 13.64, -0.4, P + 0.09, STUCCO)
  }
  // the lid of the cornice, a gutter on it
  f.block(m, 5.3, 12.93, U1 + 0.12, 12.99, -0.3, 0.44, LEAD)
  // the edge of the gable
  mould(m, f, over, [[-0.36, 0], [0.1, 0], [0.1, -0.05], [0.07, -0.13], [0, -0.14]].map(([d, v]): V2 => [d, v]).reverse(), STUCCO) // prettier-ignore
  // windows in pairs: what lies between and under them
  const sills: [number, number, number][] = [[1.17, 4.6, 5.36], [5.97, 9.25, 5.36], [1.15, 4.63, 9.23], [5.97, 9.2, 9.2]] // prettier-ignore
  for (const [a, b, v] of sills) trim(out, f, [[a, 0], [b, 0]], v, SILL, STUCCO, fine) // prettier-ignore

  if (!fine) {
    f.panel(m, DOOR[0], DOOR[1], DOOR[2], DOOR[3], 0.02, { mat: 'plain', tint: '#1a1c1e' })
    for (const u of [2.9]) m.face([f.at(u - 1.7, 11.95, 0.1), f.at(u + 1.7, 11.95, 0.1), f.at(u, 12.75, 0.1)], STUCCO)
    for (const [a, b, v0, v1] of [[1.24, 4.55, 9.37, 9.3], [1.23, 4.57, 11.3, 11.95]]) if (v1 > v0) f.panel(m, a, v0, b, v1, 0.05, STUCCO) // prettier-ignore
  } else {
    // ---- ground floor in detail
    const JOINT: Paint = { mat: 'plaster', tint: '#8f8d86' },
      groove = (a: number, b: number, v: number) => f.panel(m, a, v - 0.012, b, v + 0.012, 0.004, JOINT),
      upright = (u: number, v0: number, v1: number) => f.panel(m, u - 0.009, v0, u + 0.009, v1, 0.004, JOINT),
      rows = Array.from({ length: 9 }, (_, i) => 0.92 + i * 0.3375)
    for (const [a, b] of [
      [U0, 0.55],
      [2.24, 2.94],
      [4.46, 6.06],
      [7.64, 7.72],
      [9.16, U1],
    ]) {
      // prettier-ignore
      rows.forEach((v, i) => {
        groove(a, b, v)
        if (i && b - a > 1) for (const u of i % 2 ? [5.08, 5.72] : [5.4]) upright(u, rows[i - 1], v)
        if (i && b - a > 0.6 && b - a < 1) upright(i % 2 ? 2.56 : 2.78, rows[i - 1], v)
      })
      for (const u of [a, b]) if (u !== U0 && u !== U1) upright(u, 0.9, rows[8])
    }
    groove(U0, U1, 3.87)
    for (const u of [1.0, 2.3, 3.0, 3.4, 4.3, 5.1, 5.9, 6.6, 7.05, 7.55, 8.2, 8.7, 9.3]) upright(u, 3.87, 4.26)
    surround(m, f, ...DOOR, 0.23, 0.03, STUCCO, 0)
    for (const u of [3.69, 6.81, 8.4]) surround(m, f, u - 0.52, 1.62, u + 0.52, 3.6, 0.22, 0.03, STUCCO, 0.02)
    for (const [a, b] of [[2.93, 4.5], [6.05, 9.22]]) trim(out, f, [[a, 0], [b, 0]], 1.44, SILL, STUCCO, true) // prettier-ignore
    for (const u of [1.4, 3.69, 6.81, 8.4]) pyramid(out, lift(f, 0.03), u, 3.8, 0.1, 0.16, 0.13)
    f.block(m, U0, -0.4, 0.58, 0.86, 0, 0.05, { mat: 'plaster', tint: '#a9a79f' })
    f.block(m, 2.24, -0.4, U1, 0.86, 0, 0.05)
    // half shells under the strips
    for (const [a, b] of strips) {
      const c = (a + b) / 2
      for (let i = 0; i < 9; i++) {
        const t = (k: number) => Math.PI + (k * Math.PI) / 9,
          p = (k: number, r: number, d: number) => f.at(c + Math.cos(t(k)) * 0.26 * r, 4.28 + Math.sin(t(k)) * 0.27 * r, d)
        m.face([p(i, 0.1, 0.16), p(i, 1, 0.02), p(i + 0.5, 1, 0.07), p(i + 0.5, 0.1, 0.19)], STUCCO)
        m.face([p(i + 0.5, 0.1, 0.19), p(i + 0.5, 1, 0.07), p(i + 1, 1, 0.02), p(i + 1, 0.1, 0.16)])
      }
      tube(m, [f.at(c, 4.06, 0.03), f.at(c, 3.97, 0.03)], 0.03, 6, STUCCO, true)
    }
    // the door stands deep in a dark porch under a globe of glass
    const BLACK: Paint = { mat: 'paint', tint: '#1d2023' },
      back = recess(out, f, ...DOOR, 0.45, STUCCO, { mat: 'paving', tint: '#8d877c' })
    out.on(back, grid({ w: 1.18, h: 3.34, cols: [[0, [[2.35, 'wood'], [0, 'glass']]]], frame: BLACK, door: BLACK, e: 0.07, deep: -0.02, side: STUCCO, leaf: 'panels', room: 'hall', hand: -1 }, true), 0, 0, 0) // prettier-ignore
    out.put(globe(), f.at(1.4, 3.45, -0.2))
    steps(out, f, 0.55, 2.3, 0.28, 2, 0.34, { mat: 'stone', tint: '#8f8c86' }, -0.35)
    letters(out, f, 2.58, 2.08, 0.18, 0.28, '3', '#a06a35', 0.03)

    // ---- the two strips: rough and smooth in turn
    const stones = [0, 1, 2].map(i => rough(0.36, 0.33, 0.055, i))
    strips.forEach(([a, b], s) => {
      const g = lift(f, P * 0.8),
        put = (v: number, i: number) => out.on(g, stones[(i + s) % 3], a + 0.045, v)
      ;[4.82, 5.61, 6.41, 7.18].forEach(put)
      ;[8.72, 9.5, 10.26, 11.03, 11.75].forEach((v, i) => put(v, i + 1))
      for (const v of [4.75, 5.15, 5.6, 5.95, 6.4, 6.75, 7.17, 7.53, 9.07, 9.49, 9.85, 10.25, 10.61, 11.02, 11.38, 11.74])
        g.panel(m, a, v - 0.008, b, v + 0.008, 0.003, JOINT)
      trim(out, f, [[a - 0.03, 0], [a - 0.03, P], [b + 0.03, P], [b + 0.03, 0]], 7.9, THIN, STUCCO, true) // prettier-ignore
      pyramid(out, g, (a + b) / 2, 8.14, 0.16, 0.08, 0.03)
      trim(out, f, [[a - 0.05, 0], [a - 0.05, P], [b + 0.05, P], [b + 0.05, 0]], 12.04, THIN, STUCCO, true) // prettier-ignore
      for (let k = 0; k < 5; k++) g.block(m, a + 0.06 + k * 0.075, 12.22, a + 0.1 + k * 0.075, 12.34, 0, 0.03, STUCCO)
      g.block(m, a + 0.03, 12.36, b - 0.03, 12.56, 0, 0.05, STUCCO)
      const c = f.at((a + b) / 2 + 0.02, 13.64, -0.14)
      out.put(vase(0.55, STUCCO, true, s + 1), c)
    })
    // frieze: consoles and sunk fields
    for (const u of [5.52, 6.55, 7.55, 8.56, 9.58]) {
      f.block(m, u - 0.1, 12.3, u + 0.1, 12.58, 0.05, 0.16, STUCCO)
      for (let k = -2; k <= 1; k++) f.block(m, u + 0.012 + k * 0.045, 12.18, u + 0.035 + k * 0.045, 12.3, 0.05, 0.1, STUCCO)
    }
    for (const u of [6.03, 7.05, 8.05, 9.07]) {
      f.block(m, u - 0.34, 12.2, u + 0.34, 12.5, 0.05, 0.075, STUCCO)
      pyramid(out, lift(f, 0.075), u, 12.35, 0.3, 0.12, 0.03)
    }

    // ---- first floor: moulded frames with ears, a shell on each, balusters under the sills
    const crown = crest(),
      post = baluster(0.56, STUCCO)
    PAIRS.forEach(([a, b]) => {
      for (const c of [a, b]) {
        const [u0, u1] = [c - 0.5, c + 0.5]
        surround(m, f, u0, 5.5, u1, 7.52, 0.3, 0.05, STUCCO, 0)
        surround(m, f, u0, 5.5, u1, 7.52, 0.17, 0.08, STUCCO, 0)
        surround(m, f, u0, 5.5, u1, 7.52, 0.06, 0.1, STUCCO, 0)
        for (const s of [-1, 1]) {
          const e = c + s * 0.81
          f.block(m, Math.min(e, e - s * 0.05), 7.42, Math.max(e, e - s * 0.05), 7.82, 0, 0.05, STUCCO)
          f.block(m, c + s * 0.67 - 0.145, 5.5, c + s * 0.67 + 0.145, 5.72, 0, 0.11, STUCCO)
          f.block(m, c + s * 0.67 - 0.14, 4.62, c + s * 0.67 + 0.14, 5.36, 0, 0.13, STUCCO)
        }
        f.block(m, c - 0.82, 7.78, c + 0.82, 7.87, 0, 0.13, STUCCO)
        out.on(f, crown, c, 7.56, 0.05)
        // the wall behind the balusters is white too
        f.panel(m, c - 0.53, 4.62, c + 0.53, 5.36, 0.006, STUCCO)
        for (let k = -2; k <= 2; k++) out.put(post, f.at(c + k * 0.2, 4.78, 0.07))
      }
    })
    f.block(m, U0, 4.62, U1, 4.76, 0, 0.055, STUCCO)

    // ---- second floor, left: two windows under one pediment
    for (const [a, b] of [
      [1.24, 1.56],
      [2.64, 3.13],
      [4.29, 4.57],
    ] as const) {
      // prettier-ignore
      const c = (a + b) / 2,
        wide = b - a > 0.4
      f.block(m, a, 9.37, b, 11.35, 0, 0.09, STUCCO)
      f.block(m, a - 0.01, 9.37, b + 0.01, 9.84, 0, 0.12, STUCCO)
      trim(out, f, [[a - 0.02, 0], [a - 0.02, 0.1], [b + 0.02, 0.1], [b + 0.02, 0]], 9.84, [[0, 0], [0.05, 0.02], [0.05, 0.07], [0, 0.08]], STUCCO, true) // prettier-ignore
      pyramid(out, lift(f, 0.12), c, 9.6, wide ? 0.15 : 0.07, 0.15, 0.03)
      if (wide) {
        f.block(m, a + 0.1, 10.02, b - 0.1, 11.08, 0.09, 0.11, STUCCO)
        pyramid(out, lift(f, 0.11), c, 10.53, 0.15, 0.24, 0.06)
        trim(out, f, [[a - 0.02, 0], [a - 0.02, 0.09], [b + 0.02, 0.09], [b + 0.02, 0]], 11.2, THIN, STUCCO, true) // prettier-ignore
      } else {
        // a small capital with two scrolls
        f.block(m, a - 0.02, 11.29, b + 0.02, 11.36, 0, 0.15, STUCCO)
        const cap = new Part()
        cap.m.solid = false
        cap.m.paint(STUCCO)
        for (const s of [-1, 1]) volute(cap.m, [s * 0.12, -0.13, 0], [0, 1, 0], 0.065, 0.05)
        cap.m.solid = false
        out.on(f, cap, c, 11.23)
      }
      if (wide) out.on(lift(f, 0.05), stones[0], a + 0.07, 8.74)
      f.block(m, a, 8.56, b, 9.23, 0, 0.05, STUCCO)
    }
    f.panel(m, 1.5, 8.56, 4.35, 9.23, 0.01, STUCCO)
    for (const u of [2.05, 3.73]) {
      surround(m, f, u - 0.5, 8.76, u + 0.5, 9.08, 0.045, 0.035, STUCCO)
      pyramid(out, f, u, 8.92, 0.15, 0.13, 0.06)
    }
    f.block(m, 1.23, 11.36, 4.58, 11.62, 0, 0.1, STUCCO)
    trim(out, f, [[1.2, 0], [1.2, 0.05], [4.61, 0.05], [4.61, 0]], 11.52, THIN, STUCCO, true) // prettier-ignore
    f.block(m, 1.25, 11.62, 4.56, 11.95, 0, 0.06, STUCCO)
    for (const [u, w] of [
      [1.38, 0.09],
      [2.91, 0.21],
      [4.45, 0.09],
    ]) {
      // prettier-ignore
      f.block(m, u - w, 11.78, u + w, 11.95, 0.06, 0.17, STUCCO)
      for (let k = 0, n = w > 0.1 ? 6 : 3; k < n; k++)
        f.block(m, u - w + 0.02 + (k * (2 * w - 0.02)) / n, 11.66, u - w + 0.05 + (k * (2 * w - 0.02)) / n, 11.78, 0.06, 0.11, STUCCO)
    }
    for (const u of [2.05, 3.73]) tube(m, Array.from({ length: 17 }, (_, i) => f.at(u + Math.cos((i * Math.PI) / 8) * 0.115, 11.77 + Math.sin((i * Math.PI) / 8) * 0.115, 0.06)), 0.014, 5, STUCCO) // prettier-ignore
    trim(out, f, [[1.06, 0], [1.06, 0.06], [4.72, 0.06], [4.72, 0]], 11.93, [[0, 0], [0.1, 0.02], [0.2, 0.05], [0.24, 0.13], [0, 0.15]], STUCCO, true) // prettier-ignore
    m.face([f.at(1.25, 12.06, 0.05), f.at(4.55, 12.06, 0.05), f.at(2.9, 12.74, 0.05)], STUCCO)
    mould(m, f, [[1.06, 12.07], [2.9, 12.8], [4.72, 12.07]], [[0, -0.14], [0.1, -0.14], [0.14, -0.08], [0.27, -0.06], [0.28, 0.02], [0, 0.03]], STUCCO) // prettier-ignore
    shell(m, lift(f, 0.05), 2.9, 12.09, 2.35, 0.5, 0.09, STUCCO)
    curls(m, lift(f, 0.11), 2.9, 12.14, 0.3, 0.14, 0.05, STUCCO)

    // ---- second floor, right: flat bands with ears
    for (const [c, s] of [
      [6.76, 1],
      [8.36, 2],
    ]) {
      // prettier-ignore
      surround(m, f, c - 0.51, 9.37, c + 0.51, 11.25, 0.22, 0.06, STUCCO, 0)
      f.block(m, c - 0.73, 11.25, c + 0.73, 11.58, 0, 0.065, STUCCO)
      for (const k of [-1, 1]) {
        const e = c + k * 0.72
        f.block(m, Math.min(e, e + k * 0.08), 11.14, Math.max(e, e + k * 0.08), 11.38, 0, 0.065, STUCCO)
        f.block(m, c + k * 0.62 - 0.13, 9.33, c + k * 0.62 + 0.13, 9.5, 0, 0.09, STUCCO)
        f.block(m, c + k * 0.62 - 0.12, 8.56, c + k * 0.62 + 0.12, 9.2, 0, 0.06, STUCCO)
      }
      f.block(m, c - 0.12, 11.38, c + 0.12, 11.68, 0, 0.12, STUCCO)
      f.panel(m, c - 0.5, 8.56, c + 0.5, 9.2, 0.012, STUCCO)
      surround(m, f, c - 0.44, 8.76, c + 0.44, 9.06, 0.04, 0.04, STUCCO)
      // a flower of eight petals
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4,
          p = (r: number, t: number, d: number): V3 => f.at(c + Math.cos(a + t) * r, 8.91 + Math.sin(a + t) * r, d)
        m.face([p(0.02, 0, 0.05), p(0.055, -0.32, 0.03), p(0.085, 0, 0.035), p(0.055, 0.32, 0.03)], STUCCO)
      }
      void s
    }
    f.block(m, U0, 8.54, U1, 8.64, 0, 0.055, STUCCO)

    // ---- the gable
    surround(m, f, 2.46, 13.05, 3.36, 14.55, 0.19, 0.06, STUCCO, 0)
    f.block(m, 2.27, 14.72, 3.55, 14.96, 0, 0.065, STUCCO)
    for (const s of [-1, 1]) {
      const e = 2.91 + s * 0.64
      f.block(m, Math.min(e, e + s * 0.1), 14.52, Math.max(e, e + s * 0.1), 14.8, 0, 0.065, STUCCO)
      f.block(m, Math.min(e, e + s * 0.1), 13.03, Math.max(e, e + s * 0.1), 13.2, 0, 0.065, STUCCO)
    }
    f.block(m, 2.79, 14.72, 3.03, 15.05, 0, 0.12, STUCCO)
    trim(out, f, [[2.16, 0], [3.66, 0]], 12.78, [[0, 0], [0.05, 0], [0.07, 0.1], [0.13, 0.15], [0.14, 0.24], [0, 0.26]], STUCCO, true) // prettier-ignore
    // a round light in a ring with four blocks
    {
      const n = 24,
        q = (i: number, r: number, d: number) => f.at(2.88 + Math.cos((i / n) * 6.2832) * r, 15.92 + Math.sin((i / n) * 6.2832) * r, d)
      for (let i = 0; i < n; i++) {
        m.face([q(i, 0.26, 0.07), q(i, 0.42, 0.07), q(i + 1, 0.42, 0.07), q(i + 1, 0.26, 0.07)], STUCCO)
        m.face([q(i, 0.42, 0.07), q(i, 0.42, 0), q(i + 1, 0.42, 0), q(i + 1, 0.42, 0.07)])
        m.face([q(i, 0.2, 0.006), q(i, 0.26, 0.07), q(i + 1, 0.26, 0.07), q(i + 1, 0.2, 0.006)])
      }
      m.face(Array.from({ length: n }, (_, i) => q(i, 0.2, 0.005)), { mat: 'plain', tint: '#1c2228' }) // prettier-ignore
      for (const [x, y] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ])
        // prettier-ignore
        f.block(m, 2.88 + x * 0.34 - (x ? 0.1 : 0.055), 15.92 + y * 0.34 - (y ? 0.1 : 0.055), 2.88 + x * 0.34 + (x ? 0.1 : 0.055), 15.92 + y * 0.34 + (y ? 0.1 : 0.055), 0, 0.1, STUCCO)
    }
    foot(out, f, U1, 0.4)
    pipe(out, f, 9.74, 12.9, 0, 0.45)
    pipe(out, f, 0.12, 12.9, 0, 0.3)
  }

  // ---- roof: a dormer with two windows, lead on the wall beside no. 3a, windows lying in the slope
  const D = shift(f, -0.28),
    dorm = windows({ ...W, side: LEAD, w: 0.78, h: 1.2, light: 0.34, deep: 0.05, e: 0.05 }, fine),
    FACE: Paint = { mat: 'paint', tint: '#cfd1cd' }
  skin(out, D, rect(6.48, 13.0, 8.5, 14.78), FACE, [dorm(7.05, 13.24), dorm(7.95, 13.24)], fine, 0, 0)
  for (const [u, s] of [
    [6.48, -1],
    [8.5, 1],
  ] as const) {
    // prettier-ignore
    const q = [D.at(u, 13, 0), D.at(u, 14.78, 0), D.at(u, 14.78, -1.5), D.at(u, 13, -1.5)]
    m.face(s < 0 ? q : q.reverse(), LEAD)
  }
  {
    const [a, c, b] = [6.32, 7.49, 8.66]
    m.face([D.at(a + 0.1, 14.78, 0.05), D.at(b - 0.1, 14.78, 0.05), D.at(c, 15.3, 0.05)], FACE)
    for (const [p, q] of [
      [
        [a, 14.82],
        [c, 15.38],
      ],
      [
        [c, 15.38],
        [b, 14.82],
      ],
    ] as [V2, V2][]) {
      // prettier-ignore
      m.face([D.at(p[0], p[1], 0.3), D.at(q[0], q[1], 0.3), D.at(q[0], q[1], -2.2), D.at(p[0], p[1], -2.2)], LEAD)
      if (fine) bar(m, D, [p[0], p[1] - 0.05], [q[0], q[1] - 0.05], 0.09, 0, 0.27, FACE)
    }
    if (fine) trim(out, D, [[a + 0.06, -0.6], [a + 0.06, 0.02], [b - 0.06, 0.02], [b - 0.06, -0.6]], 14.69, [[0, 0], [0.06, 0.02], [0.13, 0.06], [0.15, 0.12], [0, 0.14]], FACE, true) // prettier-ignore
  }
  const slope = (d: number) => (d > -0.95 ? 12.98 + ((-0.22 - d) * 2.47) / 0.73 : 15.45 + ((-0.95 - d) * 2.9) / 1.8)
  // the break between the two slopes, and the deck on top
  if (fine) tube(m, [f.at(U0, 15.47, -0.9), f.at(U1, 15.47, -0.9)], 0.05, 6, { mat: 'metal', tint: '#4c5150' })
  for (const [a, b, c, d] of [[U0, U1, -2.75, -11.25], [U0, 7.7, -11.25, -14.3]]) // prettier-ignore
    m.face([f.at(a, 18.37 + (c < -5 ? 0.05 : 0), c), f.at(b, 18.37 + (c < -5 ? 0.05 : 0), c), f.at(b, 18.42, d), f.at(a, 18.42, d)].map((q): V3 => [q[0], q[1], q[2] + 0.04]), { mat: 'roof-flat', tint: '#77756f' }) // prettier-ignore
  f.block(m, U0, 18.28, U1, 18.46, -2.85, -2.68, LEAD)
  // the wall between the roofs, in lead
  for (const [u0, u1, h] of [
    [9.42, 9.86, 0.5],
    [U0 - 0.02, 0.27, 0.06],
  ]) {
    // prettier-ignore
    const p = [-0.1, -0.95, -2.8, -3.2].map((d): V2 => [d, (d < -2.75 ? 18.35 : slope(d)) + h])
    for (let i = 0; i + 1 < p.length; i++) {
      const [[a, v], [b, w]] = [p[i], p[i + 1]]
      m.face([f.at(u0, v, a), f.at(u1, v, a), f.at(u1, w, b), f.at(u0, w, b)], LEAD)
      m.face([f.at(u0, v, a), f.at(u0, w, b), f.at(u0, w - h - 0.2, b), f.at(u0, v - h - 0.2, a)])
      m.face([f.at(u1, v - h - 0.2, a), f.at(u1, w - h - 0.2, b), f.at(u1, w, b), f.at(u1, v, a)])
    }
    m.face([f.at(u0, 12.95, p[0][0]), f.at(u1, 12.95, p[0][0]), f.at(u1, p[0][1], p[0][0]), f.at(u0, p[0][1], p[0][0])])
  }
  if (fine) {
    const tan = 2.9 / 1.8
    for (const u of [7.72, 8.78]) roofWindow(out, f, u, 1.95, 15.45 - 0.95 * tan, tan, 0.98, 1.3)
    for (const u of [1.8, 5.1]) roofWindow(out, f, u, 1.95, 15.45 - 0.95 * tan, tan, 0.5, 0.7)
  }
  return out
}
function globe(): Part {
  const out = new Part(),
    n = 7
  out.m.solid = false
  const p = (i: number, j: number): V3 => {
    const [a, b] = [(i / 10) * 6.2832, (j / n - 0.5) * Math.PI]
    return [Math.cos(a) * Math.cos(b) * 0.1, Math.sin(a) * Math.cos(b) * 0.1, Math.sin(b) * 0.1]
  }
  out.m.paint({ mat: 'plain', tint: '#d8d6cc' })
  for (let j = 0; j < n; j++) for (let i = 0; i < 10; i++) out.m.face([p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1)])
  tube(out.m, [[0, 0, 0.08], [0, 0, 0.17]], 0.03, 6, { mat: 'metal', tint: '#55585a' }) // prettier-ignore
  return out
}
