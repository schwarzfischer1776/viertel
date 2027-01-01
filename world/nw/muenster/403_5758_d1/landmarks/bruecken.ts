// Einsteinstraße crosses Domagkstraße on one wide concrete deck: path, bus lane and carriageway in the north, a strip with a railing in the middle,
// carriageway and path in the south. Under it the street runs between two abutments of raw concrete; a footbridge of steel leads to the car park.
// Measured: the lines across the deck (edges, kerbs, lanes) on the aerial picture; the abutments 18 m apart, from four street pictures of November
// 2021 whose cameras were solved together; heights from the terrain model, where the land on both sides of the deck is known.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, lathe, random, tube } from '../../../../../kit/shapes.ts'
import { barrier, bars, DARKSTEEL, far, LAMP, panels, pine, quad, side, STEEL, steps, type Coat } from './teile.ts'

const RAW: Coat = { mat: 'plaster', tint: '#8d8a82', uv: 0.8 },
  EDGE: Coat = { mat: 'plaster', tint: '#7f7c74', uv: 0.8 },
  ROAD: Coat = { mat: 'asphalt', tint: '#55565a' },
  SLAB: Coat = { mat: 'paving', tint: '#7b7a77' },
  RED: Coat = { mat: 'asphalt', tint: '#6f4f4a' },
  CLINKER: Coat = { mat: 'paving-red', tint: '#71605f' },
  KERB: Coat = { mat: 'plaster', tint: '#9a9890' },
  WHITE: Coat = { mat: 'plain', tint: '#d5d4ce' }

/** A line across the deck: where it runs, where it meets the land in the west and in the east, and how high it lies there. */
type Line = { y: (x: number) => number; w: V2; e: V2 }
const L = (y0: number, k: number, w: V2, e: V2): Line => ({ y: x => y0 + k * (x - 100), w, e }),
  LINES = {
    north: L(87.09, 0.2136, [80.5, 64.66], [135.5, 64.16]),
    walk: L(84.3, 0.215, [82, 64.65], [135.5, 64.16]),
    bike: L(81.7, 0.217, [84.5, 64.58], [135.5, 64.14]),
    kerbN: L(77.3, 0.226, [87.5, 64.56], [135.5, 64.1]),
    midN: L(67, 0.235, [91, 64.86], [136, 64.26]),
    midS: L(64.6, 0.232, [91, 64.88], [136.5, 64.42]),
    kerbS: L(50.9, 0.215, [92.5, 64.6], [138.5, 64.1]),
    bikeS: L(49.9, 0.214, [92.5, 64.66], [138.5, 64.2]),
    walkS: L(47.3, 0.208, [92.5, 64.72], [138.5, 64.26]),
    south: L(44.6, 0.2, [92, 64.8], [138.5, 64.28]),
  },
  ORDER = Object.values(LINES),
  /** Height of a line: even from the land in the west to the land in the east. */
  z = (l: Line, x: number) => -0.05 + l.w[1] + ((l.e[1] - l.w[1]) * (x - l.w[0])) / (l.e[0] - l.w[0]),
  /** Height of the road anywhere on the deck. */
  on = (x: number, y: number) => {
    let i = ORDER.findIndex(l => y >= l.y(x))
    i = i < 1 ? (i < 0 ? ORDER.length - 1 : 1) : i
    const [a, b] = [ORDER[i - 1], ORDER[i]],
      t = (y - b.y(x)) / (a.y(x) - b.y(x))
    return z(b, x) + (z(a, x) - z(b, x)) * t
  },
  // the abutments: line of the inner face in the west and in the east, and how far they stand back under the edges
  westX = (y: number) => 106.5 + (y - 87) * 0.012,
  eastX = (y: number) => 124.9 + (y - 87) * 0.03,
  SOFFIT = 63.45,
  FOOT = 58.2,
  BACK = 1.25

/** One strip of the deck between two lines, raised by `up`, cut into pieces a few metres long. */
function strip(m: Mesh, a: Line, b: Line, up: number, paint: Paint, hit: Mesh, x0?: number, x1?: number) {
  const n = 12,
    at = (l: Line, t: number): V3 => {
      const from = x0 ?? l.w[0],
        to = x1 ?? l.e[0],
        x = from + (to - from) * t
      return [x, l.y(x), z(l, x) + up - (x0 === undefined && (t === 0 || t === 1) ? 0.09 : 0)]
    }
  for (let i = 0; i < n; i++) {
    const q = [at(b, i / n), at(b, (i + 1) / n), at(a, (i + 1) / n), at(a, i / n)]
    m.face([q[0], q[1], q[2]], paint)
    m.face([q[0], q[2], q[3]], paint)
    hit.face([q[0], q[1], q[2]])
    hit.face([q[0], q[2], q[3]])
  }
}
/** A painted line on the road through points [x, y], `w` wide. */
function paintLine(m: Mesh, p: readonly V2[], w: number, tone: Paint = WHITE) {
  for (let i = 0; i + 1 < p.length; i++) {
    const [a, b] = [p[i], p[i + 1]],
      l = far(a, b),
      [u, v] = [(-(b[1] - a[1]) / l) * (w / 2), ((b[0] - a[0]) / l) * (w / 2)],
      q = (c: V2, s: number): V3 => [c[0] + u * s, c[1] + v * s, on(c[0] + u * s, c[1] + v * s) + 0.014]
    m.face([q(a, -1), q(b, -1), q(b, 1), q(a, 1)], tone)
  }
}
/** An arrow on the road, 5 m long: `to` is the heading, `turn` -1 left, 0 straight on, 1 right, and 2 for straight on and right. */
function arrow(m: Mesh, x: number, y: number, to: number, turn: number) {
  const d: V2 = [Math.cos(to), Math.sin(to)],
    at = (f: number, s: number): V3 => {
      const [X, Y] = [x + d[0] * f + d[1] * s, y + d[1] * f - d[0] * s]
      return [X, Y, on(X, Y) + 0.014]
    },
    tri = (a: V3, b: V3, c: V3) => m.face((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0 ? [a, b, c] : [a, c, b], WHITE),
    bar = (f0: number, s0: number, f1: number, s1: number, w: number) => {
      const l = Math.hypot(f1 - f0, s1 - s0),
        [u, v] = [(-(s1 - s0) / l) * (w / 2), ((f1 - f0) / l) * (w / 2)]
      tri(at(f0 - u, s0 - v), at(f1 - u, s1 - v), at(f1 + u, s1 + v))
      tri(at(f0 - u, s0 - v), at(f1 + u, s1 + v), at(f0 + u, s0 + v))
    }
  if (turn === 0 || Math.abs(turn) === 2) {
    bar(-2.5, 0, 1, 0, 0.16)
    tri(at(1, -0.34), at(2.5, 0), at(1, 0.34))
  } else bar(-2.5, 0, 0.4, 0, 0.16)
  if (turn) {
    const s = Math.sign(turn),
      f = Math.abs(turn) === 2 ? -0.8 : 0.4
    bar(f, 0, f + 0.7, s * 0.5, 0.2)
    tri(at(f + 0.35, s * 0.75), at(f + 1, s * 0.25), at(f + 1.25, s * 1.15))
  }
}
/** The word BUS on its lane, 4 m tall, to be read by somebody who drives along `to`. */
function bus(m: Mesh, x: number, y: number, to: number) {
  const d: V2 = [Math.cos(to), Math.sin(to)],
    pen = (s0: number, path: V2[]) =>
      paintLine(
        m,
        path.map(([u, v]) => [x + d[0] * v * 4 + d[1] * (s0 + u * 0.62), y + d[1] * v * 4 - d[0] * (s0 + u * 0.62)] as V2),
        0.13,
      )
  pen(-1.2, [
    [0, 0],
    [0, 1],
    [0.7, 1],
    [1, 0.86],
    [1, 0.64],
    [0.7, 0.52],
    [0, 0.52],
  ])
  pen(-1.2, [
    [0.7, 0.52],
    [1, 0.38],
    [1, 0.14],
    [0.7, 0],
    [0, 0],
  ])
  pen(-0.31, [
    [0, 1],
    [0, 0.14],
    [0.3, 0],
    [0.7, 0],
    [1, 0.14],
    [1, 1],
  ])
  pen(0.58, [
    [1, 0.84],
    [0.7, 1],
    [0.3, 1],
    [0, 0.84],
    [0, 0.66],
    [1, 0.34],
    [1, 0.16],
    [0.7, 0],
    [0.3, 0],
    [0, 0.16],
  ])
}
/** A tube railing on a wall: three level tubes. */
function tubes(m: Mesh, p: readonly V3[], fine: boolean, h = 0.95) {
  for (const v of fine ? [h, h * 0.55] : [h])
    tube(
      m,
      p.map(q => [q[0], q[1], q[2] + v] as V3),
      0.024,
      fine ? 6 : 3,
      STEEL,
    )
  if (!fine) return
  for (let i = 0; i + 1 < p.length; i++) {
    const [a, b] = [p[i], p[i + 1]],
      n = Math.max(1, Math.round(far([a[0], a[1]], [b[0], b[1]]) / 1.7))
    for (let k = i ? 1 : 0; k <= n; k++) {
      const q: V3 = [a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n, a[2] + ((b[2] - a[2]) * k) / n]
      tube(
        m,
        [
          [q[0], q[1], q[2] - 0.25],
          [q[0], q[1], q[2] + h],
        ],
        0.021,
        5,
        STEEL,
      )
    }
  }
}

export default landmark({
  title: 'Underpass of Domagkstraße and footbridge to the car park',
  sources: [
    'https://www.mapillary.com/app/?pKey=129218882867560',
    'https://www.mapillary.com/app/?pKey=601888434398336',
    'https://www.mapillary.com/app/?pKey=741374968743449',
    'Geobasis NRW: DOP10, DGM1; OpenStreetMap contributors (lanes, bridges)',
  ],
  at: [0, 0],
  bearing: 180,
  z: 0,
  build({ fine }) {
    const out = new Part(),
      { m, hit } = out,
      r = random('underpass'),
      { north, walk, bike, kerbN, midN, midS, kerbS, bikeS, walkS, south } = LINES,
      UP = 0.12
    // ---- what one drives and walks on. On the bridge itself the cycle paths are red asphalt, before and behind it clinker
    strip(m, walk, bike, UP, CLINKER, hit)
    strip(m, north, walk, UP, SLAB, hit)
    strip(m, bike, kerbN, UP, SLAB, hit)
    strip(m, kerbN, midN, 0, ROAD, hit)
    strip(m, midN, midS, UP, { mat: 'plaster', tint: '#77746d' }, hit)
    strip(m, midS, kerbS, 0, ROAD, hit)
    strip(m, kerbS, bikeS, UP, SLAB, hit)
    strip(m, bikeS, walkS, UP, CLINKER, hit)
    strip(m, walkS, south, UP, SLAB, hit)
    strip(m, walk, bike, UP + 0.012, RED, new Part().m, 106.6, 125.6)
    strip(m, bikeS, walkS, UP + 0.012, RED, new Part().m, 105.8, 123.6)
    // kerbs: upright face towards the road and a pale stone on top
    for (const [l, s] of [
      [kerbN, 1],
      [midN, -1],
      [midS, 1],
      [kerbS, -1],
    ] as [Line, 1 | -1][]) {
      const X = steps(l.w[0], l.e[0], fine ? 12 : 3)
      for (let i = 0; i + 1 < X.length; i++) {
        const q = (x: number, d: number, up: number): V3 => [x, l.y(x) + s * d, z(l, x) + up],
          wall = [q(X[i], 0, -0.05), q(X[i + 1], 0, -0.05), q(X[i + 1], 0, UP), q(X[i], 0, UP)],
          top = [q(X[i], 0, UP + 0.006), q(X[i + 1], 0, UP + 0.006), q(X[i + 1], 0.16, UP + 0.006), q(X[i], 0.16, UP + 0.006)]
        m.face(s > 0 ? wall : wall.reverse(), KERB)
        if (fine) m.face(s > 0 ? top : top.reverse(), KERB)
      }
    }
    // ---- edges of the deck: a raised rim, a fascia, and the underside that slopes up to it
    for (const [l, s] of [
      [north, 1],
      [south, -1],
    ] as [Line, 1 | -1][]) {
      const X = [l.w[0], 86.8, 92, 99, 106, 112, 118, 125, 131, l.e[0]],
        q = (x: number, d: number, up: number): V3 => [x, l.y(x) + s * d, z(l, x) + up],
        flip = (ring: V3[]) => (s > 0 ? ring : ring.reverse())
      for (let i = 0; i + 1 < X.length; i++) {
        // where the bridge to the Mensa begins there is no rim
        if (s > 0 && !i) continue
        const [a, b] = [X[i], X[i + 1]]
        m.face(flip([q(a, 0, UP + 0.1), q(b, 0, UP + 0.1), q(b, 0.32, UP + 0.1), q(a, 0.32, UP + 0.1)]), EDGE)
        m.face(flip([q(a, 0, UP), q(b, 0, UP), q(b, 0, UP + 0.1), q(a, 0, UP + 0.1)]), EDGE)
        m.face(flip([q(b, 0.32, -0.42), q(a, 0.32, -0.42), q(a, 0.32, UP + 0.1), q(b, 0.32, UP + 0.1)]), {
          ...EDGE,
          k: r.range(0.94, 1.04),
        })
        m.face(flip([q(a, -BACK, -0.95), q(a, 0.32, -0.42), q(b, 0.32, -0.42), q(b, -BACK, -0.95)]), { ...RAW, k: 0.9 })
        if (fine)
          out.stain(
            'ledge',
            side(s > 0 ? [b, l.y(b) + 0.33] : [a, l.y(a) - 0.33], s > 0 ? [a, l.y(a) + 0.33] : [b, l.y(b) - 0.33], z(l, (a + b) / 2)),
            0,
            -0.4,
            b - a,
            UP + 0.08,
            0.8,
          )
      }
      // railing, and a wall for everybody who would fall
      const p = (x: number): V3 => q(x, 0.14, UP + 0.1),
        // the footbridge to the car park begins between 130.3 and 132.8
        ends = s > 0 ? [87.2, 97, 107, 116, 125, 130.25, 132.85, 135] : [92.5, 100, 108, 116, 124, 132, 138]
      for (let i = 0; i + 1 < ends.length; i++) {
        if (ends[i] === 130.25) continue
        const [a, b] = [p(ends[i]), p(ends[i + 1])]
        bars(m, a, b, fine)
        barrier(hit, [a[0], a[1]], [b[0], b[1]], a[2] - 0.3, a[2] + 1.1, b[2] - 0.3, b[2] + 1.1)
      }
    }
    // ---- the slab from below, between the abutments
    const edge = (x: number, l: Line, s: number): V3 => [x, l.y(x) - s * BACK, z(l, x) - 0.95],
      YN = (x: number) => north.y(x) - BACK,
      YS = (x: number) => south.y(x) + BACK
    m.face([edge(106, north, 1), edge(125.5, north, 1), edge(123.2, south, -1), edge(105.5, south, -1)], { ...RAW, k: 0.86, uv: 0.8 })
    if (fine)
      for (let k = 1; k < 34; k++) {
        // the boards of the formwork left their seams
        const t = k / 34,
          q = (x: number): V3 => {
            const [a, b] = [edge(x, north, 1), edge(x, south, -1)]
            return [x, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t - 0.012]
          },
          [a, b] = [q(106), q(124)]
        m.face(
          [
            [a[0], a[1] + 0.02, a[2]],
            [b[0], b[1] + 0.02, b[2]],
            [b[0], b[1] - 0.02, b[2]],
            [a[0], a[1] - 0.02, a[2]],
          ],
          { ...RAW, k: 0.62 },
        )
      }
    // ---- abutments and the retaining walls that go on from them
    const wall = (a: V2, b: V2, top: (x: number) => number, name: string, n = 2.5) => {
      const l = far(a, b),
        f = side(a, b),
        N = Math.max(1, Math.round(l / n))
      m.face([f.at(0, FOOT, -0.02), f.at(l, FOOT, -0.02), f.at(l, top(b[0]), -0.02), f.at(0, top(a[0]), -0.02)], { ...RAW, k: 0.5 })
      m.face([f.at(l, FOOT, -0.35), f.at(0, FOOT, -0.35), f.at(0, top(a[0]), -0.35), f.at(l, top(b[0]), -0.35)], RAW)
      for (let i = 0; i < N; i++) {
        const [u0, u1] = [(l * i) / N, (l * (i + 1)) / N],
          x = (u: number) => a[0] + ((b[0] - a[0]) * u) / l,
          J = fine ? 0.012 : 0,
          k = r.range(0.93, 1.04)
        m.face([f.at(u0 + J, FOOT), f.at(u1 - J, FOOT), f.at(u1 - J, top(x(u1))), f.at(u0 + J, top(x(u0)))], { ...RAW, k })
        if (!fine) continue
        // upright boards
        for (let u = u0 + 0.2; u < u1 - 0.1; u += 0.2)
          m.face(
            [
              f.at(u - 0.006, FOOT, 0.006),
              f.at(u + 0.006, FOOT, 0.006),
              f.at(u + 0.006, top(x(u)) - 0.02, 0.006),
              f.at(u - 0.006, top(x(u)) - 0.02, 0.006),
            ],
            { ...RAW, k: 0.8 },
          )
        out.stain('damp', f, u0, 58.6, u1, 60.2, 0.7)
        out.stain('ledge', f, u0, 61, u1, 63.3, 0.6)
      }
      barrier(hit, a, b, FOOT, top(a[0]) - 0.05, FOOT, top(b[0]) - 0.05, 0.3)
      void name
    }
    const A: V2 = [westX(YN(106.5)), YN(106.5)],
      B: V2 = [westX(YS(105.9)), YS(105.9)],
      C: V2 = [eastX(YN(125)), YN(125)],
      D: V2 = [eastX(YS(123.6)), YS(123.6)],
      under = () => SOFFIT + 0.25
    wall(B, A, under, 'west') // looks east
    wall(C, D, under, 'east') // looks west
    const topN = (x: number) => z(north, x) - 0.5,
      topS = (x: number) => z(south, x) - 0.5
    wall(A, [86.9, YN(86.9)], topN, 'north-west') // looks north
    wall([131.5, YN(131.5)], C, topN, 'north-east')
    wall([92.3, YS(92.3)], B, topS, 'south-west') // looks south
    wall(D, [132, YS(132)], topS, 'south-east')
    // a low ledge of concrete at the foot of the eastern abutment: behind it the surveyed ground already climbs to the upper street
    {
      const f = side(C, D),
        l = far(C, D)
      f.block(m, 0, FOOT, l, 59.22, 0, 0.45, { ...RAW, k: 0.92 })
      const q = f.at(l / 2, FOOT, 0.22)
      box(hit, q, l, 0.45, 59.22 - FOOT, Math.atan2(f.t[1], f.t[0]))
    }
    // a lid inside the hollow deck, so that no sunlight finds its way down to the top of the walls
    for (const [x0, x1] of [
      [97, 107.4],
      [122.6, 133],
    ])
      for (const s of [1, -1]) {
        const ring: V3[] = [
          [x0, south.y(x0) + 0.4, 63.95],
          [x1, south.y(x1) + 0.4, 63.95],
          [x1, north.y(x1) - 0.4, 63.95],
          [x0, north.y(x0) - 0.4, 63.95],
        ]
        m.face(s > 0 ? ring : ring.reverse(), { ...RAW, k: 0.4 })
      }
    // ---- markings
    if (fine) {
      const line = (y0: number, k: number, x0: number, x1: number, w: number, dash = 0, gap = 0, phase = 0) => {
        const at = (x: number): V2 => [x, y0 + k * (x - 100)]
        if (!dash) for (let x = x0; x < x1; x += 4) paintLine(m, [at(x), at(Math.min(x1, x + 4))], w)
        else for (let x = x0 + phase; x < x1; x += dash + gap) paintLine(m, [at(x), at(Math.min(x1, x + dash))], w)
      }
      line(76.7, 0.226, 89, 135, 0.14)
      line(73.4, 0.222, 91, 127, 0.26)
      line(73.4, 0.222, 127.6, 135, 0.26, 1, 1)
      line(69.7, 0.215, 92.5, 135.5, 0.12, 2.9, 3, 0.2)
      for (const [y0, k, p] of [
        [60.9, 0.215, 1.5],
        [57.45, 0.215, 1.6],
        [54.15, 0.212, 0.5],
      ])
        line(y0, k, 93, 137, 0.12, 2.9, 2.95, p)
      const W = Math.PI + 0.215,
        E = 0.212
      arrow(m, 108.6, 73.3, W, -2)
      arrow(m, 108.6, 69.7, W, -1)
      arrow(m, 99.4, 62.6, E, -1)
      arrow(m, 100.2, 59.2, E, 0)
      arrow(m, 100.7, 55.9, E, 2)
      arrow(m, 101.2, 52.6, E, 1)
      arrow(m, 118.9, 66.4, E, -1)
      arrow(m, 119.8, 63.1, E, 0)
      arrow(m, 120.9, 59.9, E, 2)
      arrow(m, 121.6, 56.6, E, 1)
      bus(m, 121.5, 79.9, W)
      bus(m, 90.6, 73.3, W)
      // white blocks on the kerb side of the cycle path
      for (let x = 84.9; x < 134; x += 0.92) {
        const y = bike.y(x) + 0.9
        m.face(
          [
            [x, y, on(x, y) + UP + 0.02],
            [x + 0.42, y + 0.09, on(x, y) + UP + 0.02],
            [x + 0.42, y + 0.21, on(x, y) + UP + 0.02],
            [x, y + 0.12, on(x, y) + UP + 0.02],
          ],
          WHITE,
        )
      }
    }
    // ---- the railing between the carriageways, with a guard rail below
    const rail = (x: number): V3 => [x, midN.y(x) - 0.45, on(x, midN.y(x) - 0.45) + UP]
    for (const [a, b] of [
      [106.5, 116],
      [116, 126],
    ]) {
      bars(m, rail(a), rail(b), fine, 0.95)
      barrier(hit, [a, rail(a)[1]], [b, rail(b)[1]], 64, 65.4)
    }
    // ---- the footbridge of steel to the stairs of the car park
    const P0: V2 = [131.55, 93.15],
      P1: V2 = [133.35, 112.3],
      Z0 = 64.22,
      Z1 = 64.34,
      bf = side(P0, P1),
      bl = far(P0, P1),
      dz = (u: number) => Z0 + ((Z1 - Z0) * u) / bl,
      HALF = 1.2,
      q = (u: number, d: number, v: number): V3 => {
        const p = bf.at(u, 0, d)
        return [p[0], p[1], dz(u) + v]
      },
      STL: Coat = { mat: 'paint', tint: '#59626a' }
    m.face([q(0, HALF, 0), q(bl, HALF, 0), q(bl, -HALF, 0), q(0, -HALF, 0)], { mat: 'metal', tint: '#8b9195' })
    hit.face([q(0, HALF, 0), q(bl, HALF, 0), q(bl, -HALF, 0), q(0, -HALF, 0)])
    m.face([q(0, -HALF, -0.18), q(bl, -HALF, -0.18), q(bl, HALF, -0.18), q(0, HALF, -0.18)], STL)
    for (const s of [1, -1]) {
      const o = (u: number, d: number, v: number) => q(u, s * d, v),
        f4 = (a: V3, b: V3, c: V3, d: V3, p: Paint) => m.face(s > 0 ? [a, b, c, d] : [d, c, b, a], p)
      // an I-beam on each side, its web set back behind the flanges
      f4(o(0, HALF - 0.02, -0.5), o(bl, HALF - 0.02, -0.5), o(bl, HALF - 0.02, -0.02), o(0, HALF - 0.02, -0.02), STL)
      for (const v of [0.02, -0.5]) {
        f4(o(0, HALF + 0.1, v - 0.03), o(bl, HALF + 0.1, v - 0.03), o(bl, HALF + 0.1, v), o(0, HALF + 0.1, v), STL)
        f4(o(0, HALF + 0.1, v), o(bl, HALF + 0.1, v), o(bl, HALF - 0.12, v), o(0, HALF - 0.12, v), STL)
        f4(o(0, HALF - 0.12, v - 0.03), o(bl, HALF - 0.12, v - 0.03), o(bl, HALF + 0.1, v - 0.03), o(0, HALF + 0.1, v - 0.03), STL)
      }
      if (fine)
        for (const u of steps(1, bl - 1, 9))
          f4(o(u - 0.01, HALF + 0.08, -0.5), o(u + 0.01, HALF + 0.08, -0.5), o(u + 0.01, HALF + 0.08, 0), o(u - 0.01, HALF + 0.08, 0), STL)
      // railing of tubes with a fine mesh of upright bars, and a light under the handrail
      bars(m, o(0.1, HALF, 0.02), o(bl - 0.3, HALF, 0.02), fine, 1.15)
      const [a, b] = [o(0.1, HALF, 0), o(bl - 0.3, HALF, 0)]
      barrier(hit, [a[0], a[1]], [b[0], b[1]], 63.7, 65.5)
    }
    // two pairs of slanting legs, and lamps below the deck
    for (const u of [6.2, 14.6])
      for (const s of [1, -1]) {
        const g = bf.at(u, 0, 0),
          foot: V3 = [g[0] + s * 0.5, g[1], 60],
          head = q(u, s * 0.85, -0.5)
        tube(m, [foot, head], 0.09, fine ? 10 : 4, STL)
        box(hit, [foot[0], foot[1], 59], 0.4, 0.4, 5)
      }
    if (fine)
      for (const u of [4, 11, 17.5]) {
        const c = q(u, 0, -0.19)
        lathe(
          m,
          [c[0], c[1], c[2] - 0.05],
          [
            [0, 0],
            [0.13, 0.01],
            [0.15, 0.05],
          ],
          10,
          LAMP,
        )
      }
    // ---- low walls of concrete: round the slope with the pines, and along the pavement in front of the car park
    const low = (p: readonly V2[], z0: number, tops: readonly number[], rail: boolean, n = 1.25) => {
      for (let i = 0; i + 1 < p.length; i++) {
        const [a, b] = [p[i], p[i + 1]],
          l = far(a, b),
          f = side(a, b),
          T = (u: number) => tops[i] + ((tops[i + 1] - tops[i]) * u) / l,
          W = 0.25
        m.face([f.at(0, z0), f.at(l, z0), f.at(l, T(l)), f.at(0, T(0))], { mat: 'plaster', tint: '#a29f96' })
        m.face([f.at(l, z0, -W), f.at(0, z0, -W), f.at(0, T(0), -W), f.at(l, T(l), -W)], { mat: 'plaster', tint: '#a29f96' })
        m.face([f.at(0, T(0)), f.at(l, T(l)), f.at(l, T(l), -W), f.at(0, T(0), -W)], { mat: 'plaster', tint: '#aeaba2' })
        for (const [u, s] of [
          [0, 1],
          [l, -1],
        ]) {
          const e = [f.at(u, z0, -W), f.at(u, z0), f.at(u, T(u)), f.at(u, T(u), -W)]
          m.face(s > 0 ? e : e.reverse(), { mat: 'plaster', tint: '#a29f96' })
        }
        if (fine) {
          for (const u of steps(0, l, Math.max(1, Math.round(l / (n * 2)))).slice(1, -1))
            m.face(quad(f, u - 0.007, z0, u + 0.007, T(u) - 0.01, 0.005), { mat: 'plaster', tint: '#6e6b64' })
          out.stain('ledge', f, 0, z0 + 0.1, l, Math.min(T(0), T(l)), 0.7)
        }
        barrier(hit, a, b, z0, T(0), z0, T(l), 0.3)
      }
      if (rail)
        tubes(
          m,
          p.map((q, i) => [q[0] - 0.1, q[1], tops[i]] as V3),
          fine,
        )
    }
    // ---- wide stairs from the ring path down to Domagkstraße: three flights between two low walls, with two rails in the middle
    {
      const f = side([90.3, 41.45], [106.9, 44.4]), // u runs down the stairs, d to the south
        W = 3.8,
        HEAD = 64.855,
        RISE = 0.158,
        CONCRETE: Coat = { mat: 'plaster', tint: '#a5a196', uv: 0.8 },
        flights: readonly (readonly [number, number, number])[] = [
          [3.8, 11, 0.305],
          [7.96, 13, 0.32],
          [12.97, 13, 0.317],
        ],
        way: V2[] = [[-0.6, HEAD]]
      for (const [u, n, tread] of flights) {
        const h = way[way.length - 1][1]
        way.push([u, h], [u + n * tread, h - n * RISE])
      }
      way.push([17.7, way[way.length - 1][1]])
      for (let i = 0; i + 1 < way.length; i++) {
        const [[u0, z0], [u1, z1]] = [way[i], way[i + 1]],
          slope = (w0: number, w1: number): V3[] => [f.at(u0, z0, w1), f.at(u1, z1, w1), f.at(u1, z1, w0), f.at(u0, z0, w0)]
        hit.face(slope(0, W))
        if (!fine || z0 === z1) {
          m.face(slope(0, W), CONCRETE)
          continue
        }
        const [, n, tread] = flights[(i - 1) / 2]
        for (let k = 0; k < n; k++) {
          const [a, b, hi, lo] = [u0 + k * tread, u0 + (k + 1) * tread, z0 - k * RISE, z0 - (k + 1) * RISE]
          m.face([f.at(a, lo, W), f.at(a, lo, 0), f.at(a, hi, 0), f.at(a, hi, W)], { ...CONCRETE, k: 0.78 })
          m.face([f.at(a, lo, W), f.at(b, lo, W), f.at(b, lo, 0), f.at(a, lo, 0)], { ...CONCRETE, k: r.range(0.94, 1.04) })
          // the front edge of a step is trodden pale
          m.face([f.at(b - 0.035, lo + 0.002, W), f.at(b, lo + 0.002, W), f.at(b, lo + 0.002, 0), f.at(b - 0.035, lo + 0.002, 0)], {
            ...CONCRETE,
            k: 1.22,
          })
        }
      }
      // an edge stone where the slabs of the path end
      m.face([f.at(-0.6, HEAD + 0.004, W), f.at(-0.32, HEAD + 0.004, W), f.at(-0.32, HEAD + 0.004, 0), f.at(-0.6, HEAD + 0.004, 0)], {
        ...CONCRETE,
        tint: '#98948a',
      })
      m.face([f.at(-0.6, HEAD, W), f.at(-0.6, HEAD, 0), f.at(-0.6, HEAD - 0.4, 0), f.at(-0.6, HEAD - 0.4, W)], {
        ...CONCRETE,
        tint: '#98948a',
      })
      for (const d of [-0.01, W + 0.24])
        low(
          way.map(([u]) => f.at(u, 0, d)).map(q => [q[0], q[1]] as V2),
          57.9,
          way.map(q => q[1] + 0.42),
          false,
          9,
        )
      for (const d of [1.27, 2.53]) {
        const rail = way.slice(1, -1)
        for (const v of [0.92, 0.5])
          tube(
            m,
            rail.map(([u, h]) => f.at(u, h + v, d)),
            v > 0.6 ? 0.024 : 0.014,
            fine ? 6 : 3,
            { mat: 'metal', tint: '#8c9295' },
          )
        rail.forEach(([u, h], i) => {
          tube(m, [f.at(u, h - 0.1, d), f.at(u, h + 0.92, d)], 0.02, fine ? 6 : 3, { mat: 'metal', tint: '#8c9295' })
          if (i + 1 === rail.length) return
          const [v, g] = rail[i + 1],
            [p, q] = [f.at(u, 0, d), f.at(v, 0, d)]
          barrier(hit, [p[0], p[1]], [q[0], q[1]], h - 0.1, h + 1, g - 0.1, g + 1, 0.06)
          if (fine && h !== g)
            for (const t of [1 / 3, 2 / 3])
              tube(m, [f.at(u + (v - u) * t, h + (g - h) * t - 0.1, d), f.at(u + (v - u) * t, h + (g - h) * t + 0.92, d)], 0.02, 6, {
                mat: 'metal',
                tint: '#8c9295',
              })
        })
      }
    }
    // the dark wall beside the pines
    low(
      [
        [125.2, 103.9],
        [131.3, 105.2],
      ],
      58.3,
      [60.5, 61.9],
      false,
    )
    low(
      [
        [125.2, 101.2],
        [125.2, 103.9],
      ],
      58.3,
      [59.2, 60.5],
      false,
    )
    // in front of the car park, with a railing for the ramp behind it
    low(
      [
        [124.35, 120.9],
        [124.1, 115.2],
        [124, 111.2],
        [127.2, 111],
      ],
      58.3,
      [59.35, 59.75, 60.05, 60.15],
      true,
    )
    void DARKSTEEL
    void panels
    // ---- the two pines between the footbridge and the road bridge
    const t = new Part()
    pine(t.m, [0, 0, 0], 16.4, r, fine)
    box(t.hit, [0, 0, 0], 0.45, 0.45, 2.4)
    for (const [x, y, z, a] of [
      [126.3, 98.8, 59.3, 0],
      [128.3, 95.9, 59.8, 2.3],
    ])
      out.put(t, [x, y, z], a)
    return out
  },
})
