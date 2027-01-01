// The carriageways of Bahnhofstraße and Berliner Platz: where they lie, and their skin of grey asphalt with the red cycle lane, the markings, seams
// and lids. Read from the aerial picture of Geobasis NRW (dl-de/zero-2-0), unrolled along two lines: W for the buses in the west, E for the cars.
// A place on the road is written as metres along such a line and metres to its right. recipe.json lays the same outlines as roads, one kerb deep;
// this skin lies two centimetres over them, because the ground of the kit has a web of cracks and a gutter of coloured setts everywhere.

import { Mesh, type Paint, type V2, type V3 } from '../../../../../kit/mesh.ts'
import { mitres, random } from '../../../../../kit/shapes.ts'
import { land } from './plans.ts'
import { ALT, HEBUNG, RINNEN } from './rinnen.ts'

const LOWERED = [
    [155.84, 118.4, 6.15],
    [153.82, 137, 7.8],
    [52.14, 122, 5.2],
    [78.29, 178.52, 6.45],
    [101.59, 229.77, 6.45],
    [100.32, 49.24, 7.8],
    [47.25, 1.99, 7.8],
    [158.04, 25.75, 4.9],
    [54.64, 127.03, 7.45],
    [164.39, 24.59, 5.9],
    [123.96, 31.99, 5.25],
    [41.3, -5.82, 5.75],
    [145.94, 27.96, 5.9],
    [38.97, 5.3, 7.3],
    [143.72, 116.8, 5.9],
    [95.15, 43.52, 7.3],
    [104.12, 46.5, 5.75],
    [122.25, 18.2, 4.6],
    [0.48, 34.8, 5.2],
    [11.92, 54.6, 5.2],
    [111.58, 40.98, 5.75],
  ],
  LIFT = 0.024
/** The survey lets kerbs drop round some points: 0 there, 1 everywhere else. */
export const rise = (x: number, y: number) =>
    LOWERED.reduce((k, [a, b, c]) => Math.min(k, Math.max(0, Math.min(1, (Math.hypot(x - a, y - b) / c - 0.9) / 0.45))), 1),
  road = (x: number, y: number) => land(x, y) - 0.06 * rise(x, y),
  walk = (x: number, y: number) => land(x, y) + 0.06 * rise(x, y),
  /** 1 on the old lines of the survey, 0 three metres away from them. */
  old = (x: number, y: number) => {
    let d = 9
    for (const [a, b] of ALT) if (Math.abs(a - x) < 3 && Math.abs(b - y) < 3) d = Math.min(d, Math.hypot(a - x, b - y))
    return Math.max(0, Math.min(1, (3 - d) / 1.6))
  },
  /** Top of the asphalt. It swells by 2 cm over the lines the survey paints, and by 5 cm over two stop lines that do not exist. */
  lay = (x: number, y: number) =>
    road(x, y) + LIFT + Math.max(0.02 * old(x, y), 0.05 * Math.max(0, Math.min(1, (7.5 - Math.hypot(x - 100.3, y - 49.3)) / 4)))

// ---- the two lines
type Way = { p: readonly V2[]; s: number[] }
const way = (p: readonly V2[]): Way => {
    const s = [0]
    for (let i = 1; i < p.length; i++) s.push(s[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]))
    return { p, s }
  },
  WEST = way([
    [47, 1],
    [55, 12],
    [70, 31.5],
    [87, 53.5],
    [107, 79],
    [126, 103],
    [135, 120],
    [145, 143.5],
    [150, 160],
    [157.4, 195.5],
    [165.6, 235.5],
    [168.5, 250],
  ]),
  EAST = way([
    [57, 0],
    [64, 8],
    [80, 26],
    [98, 47],
    [111, 66],
    [125, 84],
    [139, 104],
    [148, 122],
    [156, 140],
    [163, 160],
    [168, 180],
    [175, 213],
    [181, 240],
    [183, 250],
  ])
/** The point `t` along a line and `d` to its right. Round its corners the cross section turns evenly. */
const spot = ({ p, s }: Way, t: number, d: number): V2 => {
  let i = 1
  while (i < p.length - 1 && t > s[i]) i++
  const dir = (k: number): V2 => {
      const j = Math.max(1, Math.min(p.length - 1, k)),
        l = s[j] - s[j - 1]
      return [(p[j][0] - p[j - 1][0]) / l, (p[j][1] - p[j - 1][1]) / l]
    },
    [ux, uy] = dir(i),
    k = (t - s[i - 1]) / (s[i] - s[i - 1]),
    [vx, vy] = dir(k > 0.5 ? i + 1 : i - 1),
    w = Math.max(0, Math.abs(k - 0.5)),
    [a, b] = [ux * (1 - w) + vx * w, uy * (1 - w) + vy * w],
    L = Math.hypot(a, b)
  return [p[i - 1][0] + ux * (t - s[i - 1]) + (b / L) * d, p[i - 1][1] + uy * (t - s[i - 1]) - (a / L) * d]
}
export const W = (t: number, d: number) => spot(WEST, t, d),
  E = (t: number, d: number) => spot(EAST, t, d)
type Line = typeof W
type Steps = readonly (readonly [t: number, d: number])[]
const at = (l: Steps, t: number) => {
    let i = 1
    while (i < l.length - 1 && t > l[i][0]) i++
    const [a, b] = [l[i - 1], l[i]]
    return a[1] + (b[1] - a[1]) * Math.max(0, Math.min(1, (t - a[0]) / (b[0] - a[0] || 1)))
  },
  /** A line that keeps its distance, in pieces of `step` metres. */
  run = (L: Line, l: Steps | number, t0: number, t1: number, step = 2): V2[] => {
    const n = Math.max(1, Math.round(Math.abs(t1 - t0) / step))
    return Array.from({ length: n + 1 }, (_, i) => {
      const t = t0 + ((t1 - t0) * i) / n
      return L(t, typeof l === 'number' ? l : at(l, t))
    })
  }

export { run }

// ---- edges, read every few metres
/** Kerb of the western pavement, and where the planted strip begins. */
export const WL: Steps = [
    [21, -4.3],
    [58, -4.2],
    [66, -3.6],
    [75, -3.4],
    [135, -3.3],
    [146, -2.6],
    [163, -2.4],
    [169, -3.1],
    [290, -3.2],
  ],
  WR: Steps = [
    [14, 1.7],
    [45, 2],
    [62, 3],
    [136, 3],
    [146, 2.3],
    [163, 2.1],
    [169, 2.7],
    [205, 3.5],
    [290, 3.4],
  ],
  /** The cars: left kerb, and the planted strip between them and the buses in front of the station. */
  EL: Steps = [
    [12, -5.3],
    [134, -5.2],
    [140, -5],
    [152, -5.6],
    [176, -5.7],
    [177, -8.2],
    [203, -8.1],
    [204.5, -5.9],
    [214, -6.3],
    [224, -8.5],
    [290, -8.7],
  ],
  EM: Steps = [
    [5, 4.4],
    [60, 4.8],
    [66, 2.4],
    [93.5, 2.4],
    [124, 2.7],
    [136, 3.1],
    [151.5, 2.6],
  ],
  /** The eastern side of that strip, and the kerb of the station. */
  EB: Steps = [
    [93.5, 2.9],
    [96, 4],
    [124, 4.6],
    [136, 5.6],
    [151.5, 4.6],
  ],
  ER: Steps = [
    [72, 9.5],
    [77, 10.8],
    [126, 11.1],
    [136, 11.6],
    [151, 11.5],
    [176, 11.5],
    [190, 10.1],
    [245, 10],
    [270, 9.5],
    [290, 8.6],
  ]
const ring = (L: Line, l: Steps, r: Steps, t0: number, t1: number): V2[] => [...run(L, r, t0, t1, 4), ...run(L, l, t0, t1, 4).reverse()]
/** Counter-clockwise outlines of everything that is asphalt between kerbs. They overlap a little. */
export const ROADS: readonly (readonly V2[])[] = [
  ring(W, WL, WR, 21, 287),
  ring(E, EL, EM, 12, 151.5),
  ring(E, EL, ER, 151, 289),
  ring(E, EB, ER, 93.5, 151.5),
  ring(
    E,
    [
      [72, 2],
      [93.5, 2],
    ],
    ER,
    72,
    94,
  ),
  // the junction, and the street to the east
  [
    E(56, 2),
    [101, 40.3],
    [106, 38.3],
    [110.3, 35.7],
    [113.8, 32.9],
    [117.6, 28.9],
    [126, 26.9],
    [127.6, 28],
    [142.5, 24.8],
    [157.3, 21.9],
    [165, 21.4],
    [166.9, 22.6],
    [167.3, 23.9],
    [169.3, 32.9],
    [171.2, 35.2],
    [180.5, 34],
    [183.3, 34.9],
    [184.1, 37],
    [182.6, 39.6],
    [167.2, 42.4],
    [165.2, 41.2],
    [162.6, 30.3],
    [159.9, 28.7],
    [143.8, 31.8],
    [133, 33.9],
    [126, 35.6],
    [118, 41.6],
    [114.2, 45.3],
    [112.8, 48.6],
    [113.1, 52],
    E(73, 9.7),
    E(73, 2),
  ],
  // the street to the south
  [
    [119.7, 0],
    [124.6, 15],
    [126, 20],
    [126.5, 27.4],
    [117, 29.6],
    [118.7, 25.5],
    [117.6, 21],
    [115.8, 12],
    [113.2, 3],
    [112.3, 0],
  ],
  // where the taxis wait
  [
    [156.5, 28.7],
    [159, 41],
    [164.2, 69.7],
    [166.5, 71.3],
    [167.8, 78],
    [169.6, 88.2],
    [154.9, 90.4],
    [146.1, 45],
    [143.4, 31],
  ],
]
/** Von-Steuben-Straße and the mouth of the western carriageway. */
export const MOUTH: readonly V2[] = [
  [60.6, 0],
  [64.2, 3.3],
  ...run(E, EM, 8, 13, 5),
  ...run(E, EL, 12, 13, 5).reverse(),
  [59.5, 11.3],
  [58, 7.8],
  [56.6, 6],
  [54.9, 5.2],
  [55.6, 9.5],
  ...run(W, WR, 14, 22, 4),
  ...run(W, WL, 20, 22, 4).reverse(),
  [53.6, 19.2],
  [48.2, 16.1],
  [43.5, 15],
  [38.5, 14.7],
  [30, 16.3],
  [22, 19.9],
  [0, 31.8],
  [0, 21],
  [36.6, 1],
  [38.2, 0],
]

// ---- asphalt
const ASPHALT = '#616264',
  RED: Paint = { mat: 'asphalt', tint: '#8a4547' },
  WHITE: Paint = { mat: 'paint', tint: '#cfcec8' },
  clamp = (v: number) => Math.max(0, Math.min(1, v))
const DL: Steps = [
    [156.5, 4.4],
    [160, 3.4],
    [165, 2.3],
    [168, 1.65],
    [172, 1.25],
    [178, 1.15],
    [290, 1.05],
  ],
  DR: Steps = [
    [156.5, 5],
    [160, 4.95],
    [165, 4.05],
    [168, 3.5],
    [172, 3.1],
    [290, 3.05],
  ]
/** Dirt, polish and the mending of thirty years, as factors on the grey. */
const tone = (x: number, y: number) =>
  1 +
  0.035 * Math.sin(x * 0.61 + y * 0.35) * Math.sin(y * 0.43 - x * 0.17 + 1) +
  0.025 * Math.sin(x * 1.7 - y * 1.1) * Math.sin(x * 0.4 + y * 1.3) +
  0.03 * Math.sin(x * 0.13 - y * 0.09 + 2)
const tyres = (d: number, lanes: readonly number[]) =>
  lanes.reduce((k, c) => {
    const e = Math.abs(d - c)
    // two pale tracks, and the dark stripe of dripped oil between them
    return k + 0.07 * Math.exp(-((e - 0.85) ** 2) * 9) - 0.07 * Math.exp(-(e ** 2) * 7)
  }, 0)
/** Lies flat between two edges, in squares of about a metre and a half. */
function strip(m: Mesh, L: Line, l: Steps, r: Steps, t0: number, t1: number, p: Paint, k: (t: number, d: number) => number, across = 0.75) {
  const n = Math.round((t1 - t0) / 2),
    w = Math.max(1, Math.round(Math.max(...[...l, ...r].map(([t]) => at(r, t) - at(l, t))) / across))
  m.paint(p)
  const rows = Array.from({ length: n + 1 }, (_, i) => {
    const t = t0 + ((t1 - t0) * i) / n,
      [a, b] = [at(l, t), at(r, t)]
    return Array.from({ length: w + 1 }, (_, j) => {
      const d = a + ((b - a) * j) / w,
        [x, y] = L(t, d)
      return { q: [x, y, lay(x, y)] as V3, k: k(t, d) * tone(x, y) }
    })
  })
  for (let i = 0; i < n; i++)
    for (let j = 0; j < w; j++) {
      const c = [rows[i][j], rows[i][j + 1], rows[i + 1][j + 1], rows[i + 1][j]]
      let z = 0
      m.face(
        c.map(v => v.q),
        undefined,
        [],
        () => c[z++ % 4].k,
        [0, 0, 1],
      )
    }
}
const inside = (l: readonly V2[], x: number, y: number) => {
  let c = false
  for (let i = 0, k = l.length - 1; i < l.length; k = i++)
    if (l[i][1] > y !== l[k][1] > y && x < ((l[k][0] - l[i][0]) * (y - l[i][1])) / (l[k][1] - l[i][1]) + l[i][0]) c = !c
  return c
}
export const onRoad = (x: number, y: number) => ROADS.some(l => inside(l, x, y)) || inside(MOUTH, x, y)
/** What of a ring lies between two parallels to an axis. */
function cut(ring: readonly V2[], axis: 0 | 1, from: number, to: number): V2[] {
  let p = ring as V2[]
  for (const [v, k] of [
    [from, 1],
    [to, -1],
  ]) {
    const o: V2[] = []
    p.forEach((b, i) => {
      const a = p[(i + p.length - 1) % p.length],
        [s, e] = [(a[axis] - v) * k, (b[axis] - v) * k]
      if (s < 0 !== e < 0) {
        const t = s / (s - e),
          q: V2 = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
        o.push(axis ? [q[0], v] : [v, q[1]])
      }
      if (e >= 0) o.push(b)
    })
    p = o
  }
  return p.filter((q, i) => Math.hypot(q[0] - p[(i + p.length - 1) % p.length][0], q[1] - p[(i + p.length - 1) % p.length][1]) > 1e-4)
}
/** A ring of any shape, in squares of two metres. */
function field(m: Mesh, ring: readonly V2[], z = lay, step = 2) {
  const area = ring.reduce((s, q, i) => s + q[0] * ring[(i + 1) % ring.length][1] - q[1] * ring[(i + 1) % ring.length][0], 0),
    l = area < 0 ? [...ring].reverse() : ring
  const [y0, y1] = [Math.floor(Math.min(...l.map(q => q[1])) / step), Math.ceil(Math.max(...l.map(q => q[1])) / step)]
  for (let j = y0; j < y1; j++) {
    const row = cut(l, 1, j * step, (j + 1) * step)
    if (row.length < 3) continue
    const [x0, x1] = [Math.floor(Math.min(...row.map(q => q[0])) / step), Math.ceil(Math.max(...row.map(q => q[0])) / step)]
    for (let i = x0; i < x1; i++) {
      const p = cut(row, 0, i * step, (i + 1) * step)
      if (p.length > 2)
        m.face(
          p.map(([a, b]): V3 => [a, b, z(a, b)]),
          undefined,
          [],
          q => tone(q[0], q[1]),
          [0, 0, 1],
        )
    }
  }
}
export function skin(m: Mesh) {
  const grey: Paint = { mat: 'asphalt', tint: ASPHALT }
  m.wear = 0.5
  strip(m, W, WL, WR, 21, 287, grey, (_, d) => 1 + tyres(d, [-0.4]) - 0.05 * clamp((-d - 2) * 0.8))
  const cars = (t: number, d: number) => 0.97 + tyres(d, t < 145 ? [-3.4, 0.6] : t < 206 ? [-4, -0.9] : [-7.2, -4, -0.9])
  strip(
    m,
    E,
    EL,
    [
      [12, 2.6],
      [60, 2.6],
      [66, 2.4],
      [151.5, 2.4],
    ],
    12,
    151.5,
    grey,
    cars,
  )
  strip(
    m,
    E,
    [
      [12, 2.6],
      [60, 2.6],
    ],
    EM,
    12,
    58,
    grey,
    (_, d) => 0.97 + tyres(d, [3]),
  )
  // north of the crossing: cars, the hatched wedge with them, red for cyclists, grey for buses
  strip(m, E, EL, [[151, 11.4], [151.01, 4.6], ...DL], 151, 289, grey, cars)
  strip(m, E, DL, DR, 156.5, 289, RED, (_, d) => 0.95 - 0.08 * Math.exp(-((d - 2.1) ** 2) * 3), 0.6)
  const bus = (t: number, d: number) =>
    1.02 + tyres(d, [7.2, 5]) - 0.1 * clamp(1 - Math.abs(d - 7.4) / 1.4) * clamp(1 - Math.abs(((t + 30) % 36) - 18) / 9)
  strip(m, E, [[151, 4.6], [156.5, 5], ...DR.slice(1)], ER, 151, 289, grey, bus)
  strip(m, E, EB, ER, 93.5, 151.5, grey, (_, d) => 1.02 + tyres(d, [6, 9.4]))
  strip(
    m,
    E,
    [
      [72, 2.4],
      [93.5, 2.4],
    ],
    ER,
    72,
    93.5,
    grey,
    (_, d) => 1 + tyres(d, [6, 9.4]),
  )
  m.paint(grey)
  for (const l of [...ROADS.slice(5), MOUTH]) field(m, l)
  m.wear = 1
}

// ---- markings
const MARK = 0.009
/** A painted band along a line, its edges worn. */
function band(m: Mesh, l: readonly V2[], w: number, p = WHITE, up = MARK) {
  const fine: V2[] = [l[0]]
  for (let i = 1; i < l.length; i++) {
    const [a, b] = [l[i - 1], l[i]],
      n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2))
    for (let k = 1; k <= n; k++) fine.push([a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n])
  }
  const off = mitres(fine, false),
    side = (i: number, d: number): V3 => {
      const [x, y] = [fine[i][0] + off[i][0] * d, fine[i][1] + off[i][1] * d]
      return [x, y, lay(x, y) + up]
    }
  for (let i = 0; i + 1 < fine.length; i++)
    m.face([side(i, w / 2), side(i + 1, w / 2), side(i + 1, -w / 2), side(i, -w / 2)], p, [], undefined, [0, 0, 1])
}
/** A soft line through points, as the machine that paints it drives. */
const bow = (p: readonly V2[], n = 5): V2[] =>
  p.slice(1).flatMap((c, i): V2[] => {
    const [o, b, d] = [p[Math.max(0, i - 1)], p[i], p[Math.min(p.length - 1, i + 2)]],
      q = (t: number, k: 0 | 1) =>
        0.5 *
        (2 * b[k] + (c[k] - o[k]) * t + (2 * o[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - o[k] - 3 * c[k] + d[k]) * t * t * t)
    return Array.from({ length: n + (i ? 0 : 1) }, (_, j): V2 => {
      const t = (j + (i ? 1 : 0)) / n
      return [q(t, 0), q(t, 1)]
    })
  })
const dashes = (m: Mesh, L: Line, d: Steps | number, t0: number, t1: number, on: number, off: number, w = 0.15) => {
    for (let t = t0; t + on * 0.6 < t1; t += on + off) band(m, run(L, d, t, Math.min(t1, t + on), 1), w)
  },
  /** Short blocks between two points: where a cycle path or a footpath crosses. */
  blocks = (m: Mesh, l: readonly V2[], w = 0.13, on = 0.5, off = 0.26) => {
    for (let i = 1; i < l.length; i++) {
      const [a, b] = [l[i - 1], l[i]],
        L = Math.hypot(b[0] - a[0], b[1] - a[1]),
        q = (s: number): V2 => [a[0] + ((b[0] - a[0]) * s) / L, a[1] + ((b[1] - a[1]) * s) / L]
      for (let s = 0; s + on * 0.5 < L; s += on + off) band(m, [q(s), q(Math.min(L, s + on))], w)
    }
  }
/** A flat figure on the road: `f` turns metres across and along into a place. */
const flat = (m: Mesh, l: readonly V2[], f: (u: number, v: number) => V2, p = WHITE) =>
  m.face(
    l.map(([u, v]): V3 => {
      const [x, y] = f(u, v)
      return [x, y, lay(x, y) + MARK]
    }),
    p,
    [],
    undefined,
    [0, 0, 1],
  )
/** An arrow five metres long in the middle of a lane. */
function arrow(m: Mesh, L: Line, t: number, d: number, kind: 'on' | 'left' | 'right') {
  const s = kind === 'left' ? -1 : 1,
    f = (u: number, v: number) => L(t + v, d + u * s)
  if (kind === 'on') {
    flat(
      m,
      [
        [-0.075, 0],
        [0.075, 0],
        [0.075, 2.9],
        [-0.075, 2.9],
      ],
      f,
    )
    flat(
      m,
      [
        [-0.3, 2.9],
        [0.3, 2.9],
        [0, 5],
      ],
      f,
    )
    return
  }
  const ring = (l: V2[]) => flat(m, s < 0 ? [...l].reverse() : l, f)
  ring([
    [-0.22, 0],
    [-0.07, 0],
    [-0.07, 2.5],
    [-0.22, 2.7],
  ])
  ring([
    [-0.22, 2.7],
    [-0.07, 2.5],
    [0.22, 3.1],
    [0.22, 3.55],
  ])
  ring([
    [0.22, 2.35],
    [0.62, 3.7],
    [0.22, 4.5],
  ])
}
/** The bicycle of the cycle lane, as tall as a man is long. */
function velo(m: Mesh, L: Line, t: number, d: number) {
  const q = (u: number, v: number) => L(t + v * 1.15, d + u),
    seg = (a: V2, b: V2) => band(m, [q(...a), q(...b)], 0.09)
  for (const c of [-0.42, 0.42])
    for (let i = 0; i < 12; i++) {
      const p = (k: number): V2 => [c + Math.cos((k / 12) * 6.283) * 0.28, Math.sin((k / 12) * 6.283) * 0.28]
      seg(p(i), p(i + 1))
    }
  for (const [a, b] of [
    [
      [-0.42, 0],
      [-0.15, 0.4],
    ],
    [
      [-0.15, 0.4],
      [0.28, 0.4],
    ],
    [
      [0.28, 0.4],
      [0.02, 0],
    ],
    [
      [0.02, 0],
      [-0.42, 0],
    ],
    [
      [0.02, 0],
      [-0.2, 0.52],
    ],
    [
      [0.42, 0],
      [0.25, 0.56],
    ],
    [
      [0.25, 0.56],
      [0.42, 0.56],
    ],
    [
      [-0.3, 0.53],
      [-0.1, 0.53],
    ],
  ] as [V2, V2][])
    seg(a, b)
}
/** White stripes across a wedge that nobody may drive on. */
function hatch(m: Mesh, L: Line, l: Steps, r: Steps, t0: number, t1: number, slope: number, gap: number, w: number) {
  for (let t = t0 - Math.abs(slope) * 6; t < t1 + Math.abs(slope) * 6; t += gap) {
    const pts: V2[] = []
    for (let d = -9; d <= 9; d += 0.25) {
      const s = t + d * slope
      if (s > t0 && s < t1 && d > at(l, s) + 0.1 && d < at(r, s) - 0.1) pts.push(L(s, d))
    }
    if (pts.length > 2) band(m, [pts[0], pts[pts.length - 1]], w)
  }
}
export function marks(m: Mesh) {
  // parking bays on the west side of Achtermannstraße: a line from the kerb with a short one across its end, every 5.7 m
  for (let i = 0; i < 8; i++) {
    const [x, y] = [43.93 - 0.488 * 5.7 * i, 115.13 - 0.873 * 5.7 * i],
      [u, v] = [x + 1.79, y - 0.95]
    band(
      m,
      [
        [x + 0.1, y - 0.05],
        [u, v],
      ],
      0.1,
    )
    band(
      m,
      [
        [u + 0.24, v + 0.43],
        [u - 0.24, v - 0.43],
      ],
      0.1,
    )
  }
  // ---- cars, from the south
  dashes(m, E, 1.2, 3.3, 33, 1.65, 1.35)
  band(m, run(E, 1.1, 33, 51.3), 0.22)
  dashes(m, E, -2, 4, 30, 1.65, 4.3)
  band(m, run(E, -2, 31.5, 50.8), 0.13)
  band(m, [E(51.1, -5), E(51.1, 1.2)], 0.45)
  band(m, [E(48.4, 1.5), E(48.4, 3.9)], 0.45)
  arrow(m, E, 42.5, 2.8, 'right')
  arrow(m, E, 20.5, 2.9, 'right')
  arrow(m, E, 37, -0.5, 'on')
  arrow(m, E, 18, -0.5, 'on')
  dashes(m, E, 1.45, 66.8, 79.5, 1.65, 1.35)
  dashes(m, E, -1.1, 70.4, 129, 3, 3)
  band(m, [E(79.5, 1.9), E(86, 2), E(94, 2)], 0.13)
  band(
    m,
    [
      [112.4, 63.4],
      [107.2, 56.9],
    ],
    0.13,
  )
  band(
    m,
    [
      [108.7, 58.9],
      [107.9, 56.9],
      [107.7, 54.6],
    ],
    0.13,
  )
  arrow(m, E, 84, 0.5, 'on')
  arrow(m, E, 84, -3.3, 'on')
  band(m, run(E, -1.1, 129.5, 134.4), 0.13)
  band(m, [E(134.5, -4.9), E(134.5, 2.5)], 0.45)
  for (const d of [-4, -0.9]) for (const t of [164, 190]) arrow(m, E, t, d, 'on')
  // ---- buses in front of the bicycle station
  dashes(m, E, 7.6, 83.7, 112, 1.1, 0.93, 0.25)
  for (const [x, y] of [
    [114.9, 57.9],
    [113.6, 56.3],
    [112.35, 54.7],
    [111.1, 53.1],
    [109.8, 51.5],
  ] as V2[])
    band(
      m,
      [
        [x, y],
        [x + 0.72, y + 0.9],
      ],
      0.25,
    )
  band(m, [E(134.2, 6), E(134.2, 11.2)], 0.45)
  // ---- north of the crossing
  dashes(m, E, -5.6, 219, 289, 3.1, 3)
  dashes(m, E, -2.45, 154.3, 262, 3.1, 3)
  for (const t of [213, 236.5, 260, 281]) arrow(m, E, t, -7.2, 'left')
  for (const t of [216, 244]) arrow(m, E, t, -0.8, 'on')
  for (const t of [222, 250, 274]) arrow(m, E, t, -4, 'on')
  const left: Steps = DL.map(([t, d]) => [t, d - 0.16]),
    right: Steps = DR.map(([t, d]) => [t, d + 0.16])
  band(m, run(E, left, 157, 289), 0.25)
  band(m, run(E, 1, 152, 172), 0.25)
  dashes(m, E, right, 153, 167, 1.3, 1.1, 0.25)
  band(m, run(E, right, 167.6, 243), 0.25)
  dashes(m, E, right, 244.4, 250, 1.3, 1.1, 0.25)
  band(m, run(E, right, 250.4, 289), 0.25)
  hatch(
    m,
    E,
    [
      [151, 1.1],
      [172, 1.1],
    ],
    [[151, 5], [156.5, 4.3], ...left.slice(1)],
    152,
    171,
    0.95,
    2.1,
    0.45,
  )
  const wedge: Steps = [
    [265, 0.95],
    [283, -2.7],
    [290, -2.9],
  ]
  band(m, run(E, wedge, 265, 289), 0.2)
  hatch(m, E, wedge, left, 266, 289, -1.1, 1.35, 0.35)
  for (const t of [188.5, 219, 247, 284]) velo(m, E, t, 2.1)
  // ---- the buses in the west
  dashes(m, W, -5.1, 1.9, 20, 1.7, 1.3, 0.25)
  band(m, [W(14.8, -3), W(8.3, -3), W(8.3, -5.1), W(10.2, -5.1)], 0.25)
  band(m, [W(10.9, -2.9), W(10.9, 1)], 0.45)
  velo(m, W, 11.4, -4.1)
  band(m, [W(66.8, -3.4), W(66.8, -0.75), W(71.6, -0.75), W(71.6, 2.7)], 0.4)
  velo(m, W, 68.6, -2.2)
  blocks(m, [W(59.7, -6), W(59.7, 2)])
  blocks(m, [W(63.5, -3.4), W(63.5, 2)])
  for (const t of [233, 239.5, 246, 252.4, 258.6, 264.8]) band(m, run(W, -0.3, t, t + 1.7), 0.13)
  for (const [t, d] of [
    [270.8, -0.7],
    [274.2, -1.8],
    [277.6, -2.6],
  ])
    band(m, [W(t, d), W(t + 1.7, d - 0.45)], 0.13)
  band(m, [W(156.9, -2.2), W(156.9, 1.9)], 0.45)
  // ---- where one walks across
  for (const l of [
    [
      [93, 54.1],
      [95.3, 53.9],
      [96.5, 53.3],
      [103, 48.2],
    ],
    [
      [103.5, 48.3],
      [109.7, 56.5],
    ],
    [
      [95.2, 51.2],
      [102, 46.4],
      [99, 42.5],
      [92.2, 48.2],
    ],
    [
      [91, 46.8],
      [98, 41],
      [95.6, 37.9],
      [88.8, 43.5],
    ],
    [
      [108.2, 49.3],
      [105.8, 46.2],
      [110, 42.8],
    ],
    [
      [101, 40.8],
      [104.3, 44.6],
      [109, 41.2],
    ],
    [
      [112.2, 45],
      [107.2, 38.7],
    ],
    [
      [115.5, 42.5],
      [110.6, 36.3],
    ],
    [
      [125, 112],
      [132, 109],
    ],
    [
      [136.3, 107.3],
      [142, 104.9],
    ],
    [
      [145.7, 103.5],
      [150.9, 101.2],
    ],
    [
      [137, 127.1],
      [140.4, 125.6],
    ],
    [
      [143.6, 123.9],
      [149.2, 121.7],
    ],
    [
      [153.1, 120],
      [158.2, 117.8],
    ],
    [
      [42.3, 14.3],
      [38.8, 8.2],
    ],
    [
      [47.2, 15],
      [42.6, 6.8],
      [37.8, -2],
    ],
    [
      [37, 5.2],
      [34.6, 1],
    ],
  ] as V2[][])
    blocks(m, l)
  for (const l of [
    [45, 4.1, 46.6, 4.15],
    [47.9, 4.3, 49.5, 4.55],
    [50.8, 4.9, 52.3, 5.35],
    [53.6, 5.9, 54.9, 6.6],
  ])
    band(
      m,
      [
        [l[0], l[1]],
        [l[2], l[3]],
      ],
      0.13,
    )
  band(
    m,
    [
      [108.7, 49.1],
      [109.3, 47.6],
      [110.6, 46],
    ],
    0.13,
  )
  // the arm to the east: a box for bicycles in front of the cars
  band(
    m,
    [
      [113.9, 38.1],
      [117.4, 42.4],
    ],
    0.45,
  )
  band(
    m,
    [
      [115.7, 39.3],
      [120.7, 34.9],
    ],
    0.13,
  )
  band(
    m,
    [
      [114.2, 37.9],
      [119.5, 33.2],
    ],
    0.13,
  )
  for (const l of [
    [118.3, 35.5, 119.3, 34.7],
    [122.3, 35.7, 123.7, 34.3],
    [121, 32, 121.9, 31.1],
    [122.9, 30.2, 123.7, 29],
    [124.8, 27.4, 125.3, 26.2],
  ])
    band(
      m,
      [
        [l[0], l[1]],
        [l[2], l[3]],
      ],
      0.25,
    )
  // the taxis: a line between the two rows, and one that swings round the turning place
  band(
    m,
    bow([
      [147.4, 35.3],
      [149.4, 45.2],
      [151.2, 55.2],
      [152.05, 60.5],
      [152.9, 65.3],
      [154.6, 68.7],
      [156.3, 72.3],
      [157.35, 76.4],
      [158.1, 80.5],
      [158.6, 83.4],
    ]),
    0.12,
  )
  band(
    m,
    bow([
      [157.55, 78],
      [159.1, 80.4],
      [161.2, 81.7],
      [162.5, 82.9],
      [162.9, 84.3],
      [162.5, 85.9],
    ]),
    0.12,
  )
  band(
    m,
    bow([
      [151, 43],
      [152.9, 52.2],
      [154.7, 60],
      [155.6, 64],
      [157.05, 67],
      [158.7, 69.9],
      [159.6, 72.5],
      [160.2, 75.2],
      [161.2, 77.6],
      [162.2, 78.6],
    ]),
    0.12,
  )
  band(
    m,
    bow([
      [151.3, 68.8],
      [153.1, 71.7],
      [154.1, 74.9],
      [154.5, 77.8],
    ]),
    0.12,
  )
  const taxi =
    (x: number, y: number, back: boolean) =>
    (t: number, d: number): V2 => {
      const k = back ? -1 : 1
      return [x + 0.19 * t * k + 0.98 * d * k, y + 0.98 * t * k - 0.19 * d * k]
    }
  arrow(m, taxi(148.2, 50, true), 0, 0, 'on')
  arrow(m, taxi(150.8, 45.5, false), 0, 0, 'on')
  arrow(m, taxi(151.0, 65, true), 0, 0, 'on')
  arrow(m, taxi(153.5, 60, false), 0, 0, 'on')
  arrow(m, taxi(145.9, 37, true), 0, 0, 'on')
  arrow(m, taxi(148, 32, false), 0, 0, 'on')
}

// ---- age
/** A crack that wanders, with side branches. */
function crack(m: Mesh, from: V2, angle: number, length: number, q: ReturnType<typeof random>, w = 0.016, depth = 0) {
  let [x, y] = from,
    a = angle
  const p: V2[] = [[x, y]]
  for (let s = 0; s < length; s += 0.22) {
    a += q.range(-0.55, 0.55) + (angle - a) * 0.3
    x += Math.cos(a) * 0.22
    y += Math.sin(a) * 0.22
    p.push([x, y])
    if (depth < 2 && q() < 0.16)
      crack(m, [x, y], a + q.pick([-1, 1]) * q.range(0.7, 1.4), length * q.range(0.2, 0.45), q, w * 0.75, depth + 1)
  }
  band(m, p, w, { mat: 'asphalt', tint: '#323335' }, 0.008)
}
/** A seam closed with tar. */
const seam = (m: Mesh, l: readonly V2[], w = 0.055) => band(m, l, w, { mat: 'asphalt', tint: '#3b3c3e' }, 0.008)
/** A mended trench: newer, darker asphalt in a frame of tar. */
function patch(m: Mesh, L: Line, t0: number, t1: number, d0: number, d1: number, tint = '#545558') {
  const n = Math.max(1, Math.round((t1 - t0) / 2))
  for (let i = 0; i < n; i++) {
    const [a, b] = [t0 + ((t1 - t0) * i) / n, t0 + ((t1 - t0) * (i + 1)) / n]
    m.face(
      [L(a, d1), L(b, d1), L(b, d0), L(a, d0)].map(([x, y]): V3 => [x, y, lay(x, y) + 0.008]),
      { mat: 'asphalt', tint },
      [],
      q => tone(q[0], q[1]),
      [0, 0, 1],
    )
  }
  band(m, [L(t0, d0), L(t1, d0), L(t1, d1), L(t0, d1), L(t0, d0)], 0.045, { mat: 'asphalt', tint: '#3a3b3d' }, 0.0085)
}
/** A round cover in the road: a rim of iron, concrete inside it, and the dark ring where the asphalt was cut for it. */
function cover(m: Mesh, [x, y]: V2, iron: boolean) {
  const disc = (r: number, up: number, n = 20): V3[] =>
    Array.from({ length: n }, (_, k) => {
      const a = (k / n) * Math.PI * 2,
        [X, Y] = [x + Math.cos(a) * r, y + Math.sin(a) * r]
      return [X, Y, lay(X, Y) + up]
    })
  m.face(disc(0.47, 0.0085), { mat: 'asphalt', tint: '#3f4042' }, [], undefined, [0, 0, 1])
  m.face(disc(0.385, 0.0165), { mat: 'asphalt', tint: '#45423f' }, [], undefined, [0, 0, 1])
  m.face(
    disc(iron ? 0.3 : 0.29, 0.0245),
    iron ? { mat: 'asphalt', tint: '#55514c' } : { mat: 'asphalt', tint: '#75726c' },
    [],
    undefined,
    [0, 0, 1],
  )
  // holes that let the air out
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2 + 0.2,
      [X, Y] = [x + Math.cos(a) * 0.22, y + Math.sin(a) * 0.22]
    m.face(
      [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ].map(([u, v]): V3 => [X + u * 0.022, Y + v * 0.022, lay(X, Y) + 0.033]),
      { mat: 'plain', tint: '#1d1c1b' },
      [],
      undefined,
      [0, 0, 1],
    )
  }
}
export function age(m: Mesh) {
  for (const [L, t, d] of [
    [W, 35, -1.5],
    [W, 74, 0.9],
    [W, 99, -0.7],
    [W, 142, 0.3],
    [W, 187, -1.1],
    [W, 221, 0.9],
    [W, 263, -1.2],
    [E, 27, -0.6],
    [E, 58, 1.6],
    [E, 89, -2],
    [E, 109, 7.5],
    [E, 141, -2.1],
    [E, 171, 8],
    [E, 200, -2.5],
    [E, 233, -5.7],
    [E, 257, 7],
  ] as [Line, number, number][])
    cover(m, L(t, d), (t * 7) % 3 < 1)
  cover(m, [157.4, 47.5], false)
  cover(m, [126.5, 31.6], true)
  const q = random('Bahnhofstraße')
  patch(m, E, 255.5, 262.5, -2.2, 0.7)
  patch(m, E, 196, 201, 5.4, 7)
  patch(m, E, 117, 121.5, 5.1, 7.1)
  patch(m, W, 103, 108, -2.6, -1.1)
  patch(m, W, 190, 197, 0.4, 1.9)
  patch(m, E, 20, 27, -4.9, -3.1)
  // the paver left seams between its lanes
  seam(m, run(W, 0.35, 84, 130, 3))
  seam(m, run(W, 0.1, 170, 230, 3))
  seam(m, run(E, 6.9, 158, 196, 3))
  seam(m, run(E, 6.7, 205, 280, 3))
  seam(m, run(E, 2.55, 96, 131, 3), 0.04)
  seam(m, [E(173, 3.5), E(173.6, 10.8)])
  seam(m, [E(228, 3.5), E(228, 9.8)])
  seam(m, [W(112, -3.1), W(112.4, 2.8)])
  seam(m, [W(209, -3), W(209, 3.2)])
  // where buses stop, turn and brake, the asphalt breaks like a dried pond
  for (const [L, t, d, n, l] of [
    [E, 71, 4, 6, 3.5],
    [E, 76, 5.5, 4, 3],
    [W, 76, 1.2, 5, 3],
    [W, 84, 1.6, 4, 2.5],
    [W, 120, 1.4, 3, 3],
    [E, 128, 7, 4, 3],
    [E, 178, 8.4, 4, 3.5],
    [E, 206, 8.1, 4, 3],
    [W, 178, 0.6, 3, 4],
    [W, 236, 1.6, 3, 4],
    [E, 32, 3.6, 3, 3],
  ] as [Line, number, number, number, number][])
    for (let i = 0; i < n; i++)
      crack(m, L(t + q.range(-1.5, 1.5), d + q.range(-0.7, 0.7)), q.range(0.6, 1.9) + (i % 2) * 1.4, l * q.range(0.6, 1.2), q)
}

// ---- kerbs
/** The same line with a point about every `step` metres. */
export const every = (line: readonly V2[], step: number) =>
  line.flatMap((b, i): V2[] => {
    if (!i) return [b]
    const a = line[i - 1],
      n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / step))
    return Array.from({ length: n }, (_, k): V2 => [a[0] + ((b[0] - a[0]) * (k + 1)) / n, a[1] + ((b[1] - a[1]) * (k + 1)) / n])
  })
/** Kerbstones over those of the kit, each a shade of its own. The road lies on the left of the line. */
export function kerb(m: Mesh, line: readonly V2[], tint: string, seed: string, high = 0) {
  const q = random(seed),
    p = every(line, 1),
    off = mitres(p, false),
    point = (i: number, d: number, z: number): V3 => [p[i][0] + off[i][0] * d, p[i][1] + off[i][1] * d, z]
  for (let i = 0; i + 1 < p.length; i++) {
    const [a, b] = [i, i + 1].map(k => ({
      foot: road(...p[k]) - 0.02,
      top: walk(...p[k]) + 0.021 + high * rise(...p[k]),
      slab: walk(...p[k]) - 0.004,
    }))
    m.paint({ mat: 'concrete', tint, k: q.range(0.86, 1.1) })
    m.face([point(i, -0.03, a.foot), point(i, -0.022, a.top - 0.018), point(i + 1, -0.022, b.top - 0.018), point(i + 1, -0.03, b.foot)])
    m.face([point(i, -0.022, a.top - 0.018), point(i, -0.004, a.top), point(i + 1, -0.004, b.top), point(i + 1, -0.022, b.top - 0.018)])
    m.face([point(i, -0.004, a.top), point(i, 0.15, a.top), point(i + 1, 0.15, b.top), point(i + 1, -0.004, b.top)])
    m.face([point(i, 0.15, a.top), point(i, 0.172, a.slab), point(i + 1, 0.172, b.slab), point(i + 1, 0.15, b.top)])
  }
  gutter(m, p, q)
}
/** The gutter of the city: grey slabs end to end, a little below the asphalt beside them in colour only. Same line as the kerb. */
export function gutter(m: Mesh, p: readonly V2[], q: ReturnType<typeof random>, w = 0.34, lift = '') {
  const off = mitres(p, false),
    at = (i: number, d: number): V3 => {
      const [x, y] = [p[i][0] + off[i][0] * d, p[i][1] + off[i][1] * d]
      return [x, y, lay(x, y) + 0.007 + parseInt(lift[i] ?? '0', 36) * 0.002]
    }
  for (let i = 0; i + 1 < p.length; i++)
    m.face(
      [at(i + 1, -0.02), at(i, -0.02), at(i, -w), at(i + 1, -w)],
      { mat: 'paving-small', tint: '#77746e', k: q.range(0.88, 1.08) },
      [],
      undefined,
      [0, 0, 1],
    )
}
const DARK = '#6b6a66',
  PALE = '#b3aea2'
export function kerbs(m: Mesh) {
  // right of the direction of travel lies the pavement, so a kerb on the left runs backwards
  kerb(m, run(W, WL, 21, 135, 2).reverse(), PALE, 'west', 0.03)
  kerb(m, run(W, WL, 135, 287, 2).reverse(), PALE, 'west north')
  kerb(m, run(W, WR, 14, 66, 2), DARK, 'strip south')
  kerb(m, run(W, WR, 78, 136, 2), DARK, 'strip')
  kerb(m, run(W, WR, 163, 287, 2), DARK, 'strip north')
  kerb(m, run(E, EL, 12, 48, 2).reverse(), DARK, 'cars south')
  kerb(m, run(E, EL, 82, 135, 2).reverse(), DARK, 'cars')
  kerb(m, run(E, EL, 152, 289, 1).reverse(), DARK, 'cars north')
  kerb(m, run(E, EM, 94, 136, 2), DARK, 'station strip west')
  kerb(m, run(E, EB, 93.5, 150, 1.5).reverse(), DARK, 'station strip east')
  kerb(m, run(E, ER, 74, 148, 2), DARK, 'station south', 0.03)
  kerb(m, run(E, ER, 158, 289, 2), DARK, 'station', 0.03)
  kerb(m, run(E, EM, 12, 50, 2), DARK, 'tower')
  // the side streets keep the kerbs of the kit
  for (const [i, l] of RINNEN.entries()) gutter(m, every(l, 0.6), random(`gutter ${i}`), 0.34, HEBUNG[i])
}
