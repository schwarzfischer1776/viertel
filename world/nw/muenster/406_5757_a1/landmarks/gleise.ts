// Behind the station: tracks on their bed of stones, the two platforms in this block with their white winged roofs, and the brick north wing
// of the station, which stands between the forecourt and the tracks.
//
// MEASURED: edges of the roofs from the survey, rows of bays, hoods, masts and tracks from the aerial picture (0.1 m), heights of the roofs from
// laser data (edges 69.2 m, valley 67.9 m above sea level), the bed 63.1 to 63.5 m. Look of roofs and platforms from two Commons photos.
// ASSUMED: platforms 0.76 m above the rails, place of furniture, everything under the hoods, the yard side of the north wing below the tracks.
// LEFT OUT: logos and lettering of the railway; the railcar carries neither number nor line.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, random, tube } from '../../../../../kit/shapes.ts'
import { clinker, gridAt, letters, line, rect, skin, windows } from './fronts.ts'
import { axes, canopy, DARK, front, PLASTIC, rails, shop, SOOT, TIN } from './haus.ts'
import { land } from './plans.ts'

const Z = 59.5,
  BED = 63.26,
  RAIL = 63.44,
  DECK = 64.18,
  EDGE = 69.2,
  WHITE: Paint = { mat: 'paint', tint: '#dfe0dc' },
  CEIL: Paint = { mat: 'paint', tint: '#d6d6d0' },
  STONES: Paint = { mat: 'gravel', tint: '#85776b' },
  MAST: Paint = { mat: 'paint', tint: '#6f7c70' }

/** x on a line of corners at height y of the plan. The tracks run nearly north, so every line here is a function of y. */
const at = (l: readonly V2[]) => (y: number) => {
    let i = 1
    while (i < l.length - 1 && l[i][1] < y) i++
    const [a, b] = [l[i - 1], l[i]]
    return a[0] + ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1])
  },
  W1 = at([
    [195.81, -0.3],
    [199.86, 17.75],
    [210.2, 69.77],
    [213.34, 85.74],
    [223.61, 138.11],
    [233.88, 189.86],
    [237.61, 206.31],
    [245.2, 230],
    [251.2, 250],
  ]),
  E1 = at([
    [205.78, -2.46],
    [209.76, 15.51],
    [220.04, 67.88],
    [225.43, 95.52],
    [233.75, 138.18],
    [243.74, 189.06],
    [246.89, 204.36],
    [252.3, 230],
    [256.4, 250],
  ]),
  W2 = at([
    [214.9, 0],
    [218.09, 14.16],
    [228.23, 66.2],
    [231.23, 81.61],
    [239.59, 124.52],
    [254.89, 202.89],
  ]),
  E2 = at([
    [228.1, 0],
    [230.38, 11.89],
    [240.52, 63.83],
    [251.86, 121.97],
    [264.22, 184.43],
    [267.41, 200.44],
  ]),
  /** Foot of the bank: east wall of the station, then the wall along the yard of the north wing. */
  BANK = at([
    [189.5, 0],
    [194.6, 28],
    [197.2, 48],
    [215.9, 144.3],
    [221.7, 174.3],
    [225.4, 193],
    [226.6, 203],
    [228.2, 212],
    [233.2, 237],
    [236, 250],
  ]),
  /** Middle lines of the tracks with the first and last y. */
  TRACKS: [(y: number) => number, number, number][] = [
    [
      at([
        [193.7, 0],
        [204.4, 50],
        [211.2, 85],
        [214.1, 100],
        [223.6, 148],
        [234.2, 200],
        [243.4, 230],
        [249.4, 250],
      ]),
      0,
      250,
    ],
    [
      at([
        [204.9, 52],
        [207.2, 78],
        [209.8, 100],
        [217.7, 148],
        [230.8, 200],
        [238.5, 230],
        [243.6, 250],
      ]),
      52,
      250,
    ],
    [y => E1(y) + 1.65, 0, 237],
    [y => W2(y) - 1.95, 0, 176],
    [y => E2(y) + 1.65, 0, 108],
    [y => E2(y) + 6.2, 0, 86],
  ]

function bed(out: Part, fine: boolean) {
  const m = out.m,
    n = fine ? 62 : 10,
    k = 14,
    h = (x: number, y: number) => Math.max(x > 249.4 ? 0 : BED, land(x, y) + 0.09),
    p = (i: number, j: number): V3 => {
      const y = (250 * j) / n,
        w = BANK(y) + 0.1,
        x = w + ((249.95 - w) * i) / k
      return [x, y, h(x, y)]
    }
  m.paint(STONES)
  for (let j = 0; j < n; j++)
    for (let i = 0; i < k; i++) {
      const q = [p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1)]
      if (q[1][0] - q[0][0] > 0.05) m.face(q)
    }
  // colliders need no stones
  for (let j = 0; j < 10; j++) {
    const [a, b] = [j * 25, j * 25 + 25]
    out.hit.face(
      [
        [BANK(a), a, BED],
        [249.95, a, BED],
        [249.95, b, BED],
        [BANK(b), b, BED],
      ],
      'plain',
    )
  }
  if (!fine) return
  const r = random('sleepers'),
    SLEEPER: Paint = { mat: 'concrete', tint: '#9a8f80' },
    RUST: Paint = { mat: 'paint', tint: '#5d4a3d' },
    SHINE: Paint = { mat: 'metal', tint: '#aca79f' }
  for (const [x, a, b] of TRACKS) {
    for (let y = a + 0.3; y < b - 0.2; y += 0.62) {
      const c = x(y),
        s = (x(y + 0.5) - c) * 2
      if (c > 248.6) break
      const l = Math.hypot(1, s),
        [tx, ty] = [1 / l, -s / l]
      // top and the two long sides; the ends lie in the stones
      const q = (u: number, v: number, z: number): V3 => [c + tx * u - ty * v, y + ty * u + tx * v, z]
      m.paint({ ...(SLEEPER as object), k: r.range(0.82, 1.1) } as Paint)
      m.face([q(-1.3, -0.13, BED + 0.1), q(1.3, -0.13, BED + 0.1), q(1.3, 0.13, BED + 0.1), q(-1.3, 0.13, BED + 0.1)])
      m.face([q(-1.3, -0.15, BED - 0.02), q(1.3, -0.15, BED - 0.02), q(1.3, -0.13, BED + 0.1), q(-1.3, -0.13, BED + 0.1)])
      m.face([q(1.3, 0.15, BED - 0.02), q(-1.3, 0.15, BED - 0.02), q(-1.3, 0.13, BED + 0.1), q(1.3, 0.13, BED + 0.1)])
    }
    for (const d of [-0.7525, 0.7525]) {
      const path: V2[] = []
      for (let y = a; y <= b; y += 5) if (x(y) + d < 249.9) path.push([x(y) + d, y])
      for (let i = 0; i + 1 < path.length; i++) {
        const [q, w] = [path[i], path[i + 1]],
          e = (p: V2, u: number, z: number): V3 => [p[0] + u, p[1], z]
        m.face([e(q, 0.036, RAIL), e(w, 0.036, RAIL), e(w, -0.036, RAIL), e(q, -0.036, RAIL)], SHINE)
        m.face([e(w, 0.036, BED + 0.08), e(w, 0.036, RAIL), e(q, 0.036, RAIL), e(q, 0.036, BED + 0.08)].reverse(), RUST)
        m.face([e(q, -0.036, BED + 0.08), e(q, -0.036, RAIL), e(w, -0.036, RAIL), e(w, -0.036, BED + 0.08)].reverse(), RUST)
      }
    }
    // the wire over it, hung from a second one
    const wire = (z: number, sag: number, rr: number) => {
      const path: V3[] = []
      for (let y = a; y <= b; y += 7.25) if (x(y) < 249.5) path.push([x(y), y, z - sag * Math.sin(((y % 58) / 58) * Math.PI)])
      tube(m, path, rr, 3, { mat: 'plain', tint: '#3d3f3f' })
    }
    wire(RAIL + 5.35, 0, 0.011)
    wire(RAIL + 6.9, 1.1, 0.011)
  }
}

/** A platform from y0 to y1 between two edges: walls of blocks, a white edge, a ribbed strip for blind people, grey slabs. */
function deck(out: Part, W: (y: number) => number, E: (y: number) => number, y0: number, y1: number, fine: boolean) {
  const m = out.m,
    ys: number[] = []
  for (let y = y0; y < y1; y += 10) ys.push(y)
  ys.push(y1)
  const clip = (x: number) => Math.min(x, 249.95),
    strip = (a: (y: number) => number, b: (y: number) => number, z: number, p: Paint, into = out.m) => {
      for (let i = 0; i + 1 < ys.length; i++) {
        const [s, e] = [ys[i], ys[i + 1]]
        if (clip(b(s)) - a(s) < 0.02 && clip(b(e)) - a(e) < 0.02) continue
        into.face(
          [
            [clip(a(s)), s, z],
            [clip(b(s)), s, z],
            [clip(b(e)), e, z],
            [clip(a(e)), e, z],
          ],
          p,
        )
      }
    },
    off = (f: (y: number) => number, d: number) => (y: number) => f(y) + d
  const SLAB: Paint = { mat: 'paving', tint: '#8f8d88' },
    LINE: Paint = { mat: 'concrete', tint: '#dcd8cb' }
  strip(off(W, 0.3), off(E, -0.3), DECK, SLAB)
  strip(W, E, DECK - 0.005, LINE, out.hit)
  strip(W, off(W, 0.3), DECK + 0.002, LINE)
  strip(off(E, -0.3), E, DECK + 0.002, LINE)
  if (fine) {
    strip(off(W, 0.95), off(W, 1.25), DECK + 0.009, LINE)
    strip(off(E, -1.25), off(E, -0.95), DECK + 0.009, LINE)
  }
  for (const [f, s] of [
    [W, -1],
    [E, 1],
  ] as const)
    for (let i = 0; i + 1 < ys.length; i++) {
      const [a, b] = s < 0 ? [ys[i + 1], ys[i]] : [ys[i], ys[i + 1]]
      if (f(a) > 249.9 || f(b) > 249.9) continue
      const q: V3[] = [
        [f(a), a, BED - 0.5],
        [f(b), b, BED - 0.5],
        [f(b), b, DECK],
        [f(a), a, DECK],
      ]
      m.face(q, { mat: 'concrete', tint: '#a9a69c' })
      out.hit.face(q, 'plain')
    }
  for (const [y, s] of [
    [y0, -1],
    [y1, 1],
  ] as const) {
    if (y < 0.5 || y > 249.5) continue
    const q: V3[] = [
      [W(y), y, BED - 0.5],
      [clip(E(y)), y, BED - 0.5],
      [clip(E(y)), y, DECK],
      [W(y), y, DECK],
    ]
    m.face(s < 0 ? q : q.reverse(), { mat: 'concrete', tint: '#a9a69c' })
    out.hit.face(q, 'plain')
  }
}

/** The roof of a platform: bays of white sheets whose valley falls to the south, so that each bay ends in a step like a bell. Panes of glass
 *  between white ribs carry the outer part. `seams`: where a bay ends, measured on the middle line. */
function wings(
  out: Part,
  W: (y: number) => number,
  E: (y: number) => number,
  seams: readonly number[],
  fine: boolean,
  hoods: readonly (readonly [number, number])[],
) {
  const m = out.m,
    S = 0.198, // the joints stand square to the tracks
    P = (y: number, u: number): V2 => {
      const c = (W(y) + E(y)) / 2,
        half = (E(y) - W(y)) / 2
      return [c + half * u, y - S * half * u]
    },
    depth = (t: number) => 1.55 - 0.95 * t,
    top = (t: number, u: number) => EDGE - depth(t) * (1 - Math.abs(u)) ** 1.7,
    low = (t: number, u: number) => EDGE - 0.16 - 1.7 * (1 - Math.abs(u)) ** 1.5,
    G = 0.72,
    us = fine ? [-G, -0.5, -0.32, -0.16, 0, 0.16, 0.32, 0.5, G] : [-1, 0, 1],
    v = (y: number, u: number, z: number): V3 => [...P(y, u), z]
  for (let i = 0; i + 1 < seams.length; i++) {
    const [a, b] = [seams[i], seams[i + 1]],
      Y = (t: number) => a + (b - a) * t,
      steps = fine ? 2 : 1
    if ((W((a + b) / 2) + E((a + b) / 2)) / 2 > 249) break
    for (let s = 0; s < steps; s++) {
      const [t0, t1] = [s / steps, (s + 1) / steps]
      for (let k = 0; k + 1 < us.length; k++) {
        const [u0, u1] = [us[k], us[k + 1]]
        if (P(Y(t1), u1)[0] > 250.6) continue
        m.face(
          [v(Y(t0), u0, top(t0, u0)), v(Y(t0), u1, top(t0, u1)), v(Y(t1), u1, top(t1, u1)), v(Y(t1), u0, top(t1, u0))],
          Math.abs(u0 + u1) < 0.33 && fine ? { mat: 'paint', tint: '#b9b6a8' } : WHITE,
        )
        if (fine) m.face([v(Y(t1), u0, low(t1, u0)), v(Y(t1), u1, low(t1, u1)), v(Y(t0), u1, low(t0, u1)), v(Y(t0), u0, low(t0, u0))], CEIL)
      }
      if (fine)
        for (const s of [-1, 1]) {
          const [u0, u1] = s < 0 ? [-1, -G] : [G, 1]
          if (P(Y(t1), u1)[0] > 250.6) continue
          const q = [v(Y(t0), u0, top(t0, u0)), v(Y(t0), u1, top(t0, u1)), v(Y(t1), u1, top(t1, u1)), v(Y(t1), u0, top(t1, u0))]
          out.clear.face(q, 'plain')
          out.clear.face([...q].reverse(), 'plain')
        }
    }
    if (!fine) continue
    // ribs across the sheets and under the glass
    const n = 14
    for (let j = 0; j <= n; j++) {
      const t = j / n,
        y = Y(t),
        e = 0.03
      for (const s of [-1, 1]) {
        const [u0, u1] = [s, s * G]
        if (Math.max(P(y, u0)[0], P(y, u1)[0]) > 250.4) continue
        const c = (u: number, z: number, d: number): V3 => {
            const q = P(y, u)
            return [q[0] + S * d, q[1] + d, z]
          },
          [h0, h1, l0, l1] = [top(t, u0) + 0.03, top(t, u1) + 0.03, top(t, u0) - 0.1, top(t, u1) - 0.16]
        m.paint(WHITE)
        const wall = (d: number, f: number) => {
          const q = [c(u0, l0, d), c(u1, l1, d), c(u1, h1, d), c(u0, h0, d)]
          m.face(f * s > 0 ? q : q.reverse())
        }
        wall(-e, -1)
        wall(e, 1)
        for (const [z0, z1, f] of [
          [h0, h1, 1],
          [l0, l1, -1],
        ] as const) {
          const q = [c(u0, z0, -e), c(u1, z1, -e), c(u1, z1, e), c(u0, z0, e)]
          m.face(f * s < 0 ? q : q.reverse())
        }
      }
      if (j % 1 === 0 && j < n)
        for (let k = 0; k + 1 < us.length; k++) {
          const q = (u: number, d: number, h: number): V3 => {
            const g = P(y, u)
            return [g[0] + S * d, g[1] + d, top(t, u) + h]
          }
          if (P(y, us[k + 1])[0] > 250.4) continue
          m.face([q(us[k], -0.05, 0.005), q(us[k + 1], -0.05, 0.005), q(us[k + 1], 0, 0.045), q(us[k], 0, 0.045)], WHITE)
          m.face([q(us[k], 0, 0.045), q(us[k + 1], 0, 0.045), q(us[k + 1], 0.05, 0.005), q(us[k], 0.05, 0.005)], WHITE)
        }
    }
    // the step at the joint, dark glass behind a white rim; gutter boards along both edges, a line of lamps below
    const next = seams[i + 2] !== undefined
    for (let k = 0; k + 1 < us.length; k++) {
      const [u0, u1] = [us[k], us[k + 1]]
      if (P(b, u1)[0] > 250.4) continue
      m.face(
        [v(b, u1, next ? top(0, u1) : low(1, u1)), v(b, u0, next ? top(0, u0) : low(1, u0)), v(b, u0, top(1, u0)), v(b, u1, top(1, u1))],
        next ? { mat: 'lacquer', tint: '#39454c' } : WHITE,
      )
      if (!i) m.face([v(a, u0, low(0, u0)), v(a, u1, low(0, u1)), v(a, u1, top(0, u1)), v(a, u0, top(0, u0))], WHITE)
    }
    for (const s of [-1, 1]) {
      if (P(b, s)[0] > 250.4) continue
      const e = (y: number, z: number, d = 0): V3 => {
        const q = P(y, s)
        return [q[0] + d * s, q[1], z]
      }
      const q = [e(a, EDGE - 0.14, 0.02), e(b, EDGE - 0.14, 0.02), e(b, EDGE + 0.06, 0.02), e(a, EDGE + 0.06, 0.02)]
      m.face(s > 0 ? q : q.reverse(), { mat: 'metal', tint: '#b9bdbd' })
      for (let j = 0; j < 4; j++) {
        const [y0, y1] = [Y(j / 4 + 0.03), Y(j / 4 + 0.16)],
          z = low(0, s * 0.7) - 0.05,
          w = [v(y0, s * 0.68, z), v(y0, s * 0.72, z), v(y1, s * 0.72, z), v(y1, s * 0.68, z)]
        m.face(s > 0 ? [...w].reverse() : w, { mat: 'glow', tint: '#fff4dd' })
      }
    }
  }
  // posts in the middle, white hoods over the stairs
  for (const y of seams) {
    const c = (W(y) + E(y)) / 2
    if (c > 249.5 || hoods.some(([h]) => Math.abs(h - y) < 4.5)) continue
    box(m, [c, y, DECK], 0.5, 0.5, EDGE - 1.7 - DECK, 1.37, { mat: 'concrete', tint: '#c8c5bb' })
    box(out.hit, [c, y, DECK], 0.5, 0.5, 3, 1.37, 'plain')
  }
  for (const [y, len] of hoods) {
    const c = (W(y) + E(y)) / 2,
      turn = 1.37
    box(m, [c, y, EDGE - 1.6], len, 3.5, 2.05, turn, WHITE)
    if (!fine) continue
    // parapets round the stairs, steps down into the dark
    const f = (u: number, v2: number, z: number): V3 => [c + v2 * 0.98 + u * 0.196, y + u * 0.98 - v2 * 0.196, z],
      L = 6.2
    m.face([f(-L, -1.5, DECK + 0.006), f(-L, 1.5, DECK + 0.006), f(L, 1.5, DECK + 0.006), f(L, -1.5, DECK + 0.006)], SOOT)
    for (const s of [-1, 1]) {
      const q = [f(-L, s * 1.5, DECK), f(L, s * 1.5, DECK), f(L, s * 1.5, DECK + 1.1), f(-L, s * 1.5, DECK + 1.1)]
      for (const d of [q, [...q].reverse()]) {
        m.face(d, { mat: 'concrete', tint: '#cbc9c0' })
        out.hit.face(d, 'plain')
      }
      tube(m, [f(-L, s * 1.5, DECK + 1.13), f(L, s * 1.5, DECK + 1.13)], 0.03, 6, TIN)
    }
    for (const s of [-1]) {
      const q = [f(s * L, -1.5, DECK), f(s * L, 1.5, DECK), f(s * L, 1.5, DECK + 1.1), f(s * L, -1.5, DECK + 1.1)]
      for (const d of [q, [...q].reverse()]) {
        m.face(d, { mat: 'concrete', tint: '#cbc9c0' })
        out.hit.face(d, 'plain')
      }
    }
    const q = [f(L, -1.5, DECK), f(L, 1.5, DECK), f(L, 1.5, DECK + 1.5), f(L, -1.5, DECK + 1.5)]
    out.hit.face(q, 'plain')
  }
}

/** A mast of crossed bars with arms that hold the wires of both tracks. */
function mast(out: Part, x: number, y: number, left: number, right: number, fine: boolean) {
  const m = out.m,
    h = 10.6,
    w = (z: number) => 0.34 - (z / h) * 0.2,
    c = (i: number, z: number): V3 => [x + w(z) * [-1, 1, 1, -1][i], y + w(z) * [-1, -1, 1, 1][i], DECK + z]
  if (!fine) return box(m, [x, y, DECK], 0.4, 0.4, h, 0, MAST)
  for (let i = 0; i < 4; i++) tube(m, [c(i, 0), c(i, h)], 0.04, 4, MAST)
  for (let k = 0; k < 9; k++) for (let i = 0; i < 4; i++) tube(m, [c(i, (k * h) / 9), c((i + 1) % 4, ((k + 1) * h) / 9)], 0.022, 3, MAST)
  box(out.hit, [x, y, DECK], 0.7, 0.7, 3, 0, 'plain')
  for (const e of [left, right]) {
    const d = Math.sign(e - x)
    tube(
      m,
      [
        [x, y, RAIL + 7.3],
        [x + d * 0.8, y, RAIL + 7.2],
        [e, y, RAIL + 6.9],
      ],
      0.03,
      5,
      MAST,
    )
    tube(
      m,
      [
        [x, y, RAIL + 5.7],
        [e + d * 0.3, y, RAIL + 5.75],
      ],
      0.026,
      5,
      MAST,
    )
    tube(
      m,
      [
        [x + d * 0.6, y, RAIL + 5.72],
        [e, y, RAIL + 6.9],
      ],
      0.022,
      4,
      MAST,
    )
    for (const z of [7.24, 5.7])
      lathe(
        m,
        [x + d * 0.6, y, RAIL + z - 0.12],
        [
          [0, 0],
          [0.07, 0.02],
          [0.07, 0.2],
          [0, 0.22],
        ],
        7,
        { mat: 'paint', tint: '#6b3d2c' },
      )
  }
}

/** Two cars of a red railcar that waits for the evening, from y0 northwards on the first track. */
function railcar(out: Part, y0: number, fine: boolean) {
  const m = out.m,
    x = TRACKS[0][0],
    RED: Paint = { mat: 'lacquer', tint: '#b3261e' },
    GREY: Paint = { mat: 'paint', tint: '#4b4e50' },
    len = 20.6
  for (let k = 0; k < 2; k++) {
    const [ya, yb] = [y0 + k * (len + 0.5), y0 + k * (len + 0.5) + len],
      a: V2 = [x(ya), ya],
      b: V2 = [x(yb), yb],
      L = Math.hypot(b[0] - a[0], b[1] - a[1]),
      t: V2 = [(b[0] - a[0]) / L, (b[1] - a[1]) / L],
      n: V2 = [t[1], -t[0]],
      q = (u: number, d: number, z: number): V3 => [a[0] + t[0] * u + n[0] * d, a[1] + t[1] * u + n[1] * d, RAIL + z],
      // half of the section, from the skirt to the middle of the roof
      half: V2[] = [
        [1.28, 0.35],
        [1.42, 1.05],
        [1.45, 1.3],
        [1.45, 2.75],
        [1.34, 3.35],
        [1.05, 3.72],
        [0.6, 3.86],
        [0, 3.9],
      ],
      // the nose leans back: how far the body is shortened at each height
      nose = half.map(([, z]) => (z < 1.3 ? 0.15 : ((z - 1.3) / 2.6) ** 1.6 * 2.0 + 0.1)),
      u0 = (i: number) => (k ? 0 : nose[i]),
      u1 = (i: number) => L - (k ? nose[i] : 0),
      paint = (i: number): Paint => (i === 0 ? GREY : i >= 5 ? { mat: 'paint', tint: '#8f9496' } : RED)
    for (let i = 0; i + 1 < half.length; i++)
      for (const s of [1, -1]) {
        const [[d0, z0], [d1, z1]] = [half[i], half[i + 1]],
          f = [q(u0(i), s * d0, z0), q(u1(i), s * d0, z0), q(u1(i + 1), s * d1, z1), q(u0(i + 1), s * d1, z1)]
        m.face(s > 0 ? f : f.reverse(), paint(i))
        // both ends: a dark pane in the nose, grey between the cars
        const e = k ? L : 0,
          g = (i: number) => (k ? u1(i) : u0(i)),
          h = [q(g(i), 0, z0), q(g(i), s * d0, z0), q(g(i + 1), s * d1, z1), q(g(i + 1), 0, z1)],
          c = [q(L - e, 0, z0), q(L - e, s * d0, z0), q(L - e, s * d1, z1), q(L - e, 0, z1)],
          out1 = s > 0 === (k === 1)
        m.face(out1 ? [...h].reverse() : h, i >= 3 && i < 6 ? { mat: 'lacquer', tint: '#15181a' } : paint(Math.min(i, 4)))
        m.face(out1 ? c : [...c].reverse(), GREY)
      }
    out.hit.solid = true
    box(out.hit, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, RAIL], L, 2.9, 3.8, Math.atan2(t[1], t[0]), 'plain')
    if (!fine) continue
    for (const s of [1, -1]) {
      const f = new Face([...(s > 0 ? q(0, 1.45, 0) : q(L, -1.45, 0))] as V3, [n[0] * s, n[1] * s, 0], [t[0] * s, t[1] * s, 0])
      f.panel(m, 0.4, 0.95, L - 0.4, 1.02, 0.012, PLASTIC)
      f.block(m, k === (s > 0 ? 0 : 1) ? 2.3 : 0.6, 1.72, k === (s > 0 ? 0 : 1) ? L - 0.6 : L - 2.3, 2.62, 0, 0.012, {
        mat: 'lacquer',
        tint: '#1b2022',
      })
      for (const u of [5.6, 14.2]) {
        f.block(m, u, 0.62, u + 1.4, 2.72, 0, 0.02, { mat: 'lacquer', tint: '#c7cac8' })
        for (const d of [0.08, 0.74]) f.block(m, u + d, 1.35, u + d + 0.58, 2.6, 0.02, 0.026, { mat: 'lacquer', tint: '#1b2022' })
        f.block(m, u + 0.69, 0.62, u + 0.71, 2.72, 0.02, 0.024, SOOT)
      }
      for (const u of [1.7, 3.0, 16.9, 18.2]) tube(m, [f.at(u, 0.42, -0.45), f.at(u, 0.42, -0.24)], 0.42, 14, GREY, true)
    }
    // lamps and coupling at the free end
    const e = k ? L - 0.1 : 0.1
    for (const d of [-0.95, 0.95])
      lathe(
        m,
        q(k ? e : e - 0.06, d, 1.15),
        [
          [0, 0],
          [0.1, 0],
          [0.1, 0.1],
          [0, 0.1],
        ],
        10,
        { mat: 'glow', tint: '#d8453a' },
      )
  }
}

/** North wing: shops along the street with a flat roof, behind them two storeys of brick and a pale attic under a wide flat roof. */
function north(out: Part, fine: boolean) {
  const m = out.m,
    z = 59.55,
    N: V2 = [205.15, 244.9],
    S: V2 = [195.95, 198.86],
    SE: V2 = [218.63, 194.34],
    E1: V2 = [226.23, 232.3],
    E2: V2 = [227.79, 240.22],
    k = 7.95 / 22.3,
    back = (a: V2, b: V2): V2 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k],
    wall = clinker('#77503f'),
    stone: Paint = { mat: 'stone', tint: '#bfb298' },
    Ni = back(N, E2),
    Si = back(S, SE)
  // shops
  const { L } = line(N, S, z),
    n = 6,
    s = L / n,
    goods = ['food', 'books', 'pots', 'food', 'cloth', 'plants'] as const,
    { f } = front(
      out,
      N,
      S,
      z,
      {
        top: 4.55,
        wall: { mat: 'paint', tint: '#4a4d4f' },
        list: Array.from({ length: n }, (_, i) =>
          shop(
            {
              u0: i * s + 0.3,
              u1: (i + 1) * s - 0.3,
              h: 3.15,
              cols: [
                [0, 'show'],
                [0, 'show'],
                [1.05, 'leaf'],
                [1.05, 'leaf'],
                [0, 'show'],
              ],
              goods: goods[i],
              lamps: true,
              wall: ['#b8a88e', '#8f9a90', '#cfc8ba', '#6e4f3c', '#d3d0c8', '#9a8f6f'][i],
              seed: i,
            },
            fine,
          ),
        ),
      },
      fine,
    )
  canopy(out, f, 0, L, 3.35, 0.28, 1.5, { mat: 'paint', tint: '#5a5e60' }, { mat: 'paint', tint: '#9da09e' }, fine)
  f.block(m, 0, 3.6, L, 4.5, 0, 0.1, { mat: 'paint', tint: '#dcdcd6' })
  ;[
    ['Backwerk', '#7d3b22'],
    ['Buch & Presse', '#234f7c'],
    ['Saftladen', '#3d7a35'],
    ['Nudeln', '#a63527'],
    ['Tee und Kaffee', '#3a2f28'],
    ['Blumen', '#8a2f5d'],
  ].forEach(([t, c], i) => letters(out, f, (i + 0.5) * s, 4.05, Math.min(5, t.length * 0.36), 0.5, t, c, 0.12))
  m.face(
    [N, S, Si, Ni].map(([x, y]): V3 => [x, y, z + 4.6]),
    { mat: 'roof-flat', tint: '#7b745f' },
  )
  f.block(m, 0, 4.5, L, 4.72, -0.35, 0.04, TIN)
  front(out, S, Si, z, { top: 4.6, wall: { mat: 'plaster', tint: '#b9b5aa' } }, fine)
  front(out, Ni, N, z, { top: 4.6, wall: { mat: 'plaster', tint: '#b9b5aa' } }, fine)
  // brick above
  const low = windows(
      {
        w: 1.45,
        h: 2.1,
        sashes: [1, 1],
        light: 0.55,
        frame: '#d9d8d1',
        side: stone,
        sill: stone,
        deep: 0.12,
        e: 0.06,
        room: 'office',
        stone: { e: 0.16, foot: 0.16, d: 0.035, p: stone },
      },
      fine,
    ),
    up = windows(
      {
        w: 1.45,
        h: 1.9,
        sashes: [1, 1],
        light: 0.5,
        frame: '#d9d8d1',
        side: stone,
        sill: stone,
        deep: 0.12,
        e: 0.06,
        room: 'office',
        shutter: '#c6c2b6',
        stone: { e: 0.16, foot: 0.16, d: 0.035, p: stone },
      },
      fine,
    ),
    attic = windows(
      { w: 1.3, h: 1.25, sashes: [1, 1], frame: '#e4e3dd', side: stone, sill: stone, deep: 0.1, e: 0.06, room: 'office' },
      fine,
    ),
    side = (a: V2, b: V2, v0: number, deepRow: boolean) => {
      const q = line(a, b, z),
        us = axes(0.4, q.L - 0.4, Math.max(1, Math.round(q.L / 2.75)))
      skin(
        out,
        q.f,
        rect(0, v0, q.L, 11.0),
        wall,
        [
          ...us.map(u => low(u, 5.0)),
          ...us.map((u, i) => up(u, 8.25, (i * 5) % 7 === 0 ? 0.4 : 0)),
          ...(deepRow ? us.map(u => attic(u, 1.5)) : []),
        ],
        fine,
      )
      skin(
        out,
        q.f,
        rect(0, 11.0, q.L, 13.25),
        { mat: 'plaster', tint: '#cfcabd' },
        us.map(u => attic(u, 11.45)),
        fine,
        0,
        0.2,
      )
      q.f.block(m, -0.05, 10.86, q.L + 0.05, 11.08, 0, 0.14, stone)
      out.hit.face([q.f.at(0, 0), q.f.at(q.L, 0), q.f.at(q.L, 6), q.f.at(0, 6)], 'plain')
      if (v0 < 0) q.f.block(m, 0, -0.4, q.L, 0.8, 0, 0.05, { mat: 'stone', tint: '#8b8273' })
    }
  side(Ni, Si, 4.55, false)
  side(Si, SE, 4.55, false)
  front(out, Si, SE, z, { top: 4.55, wall, foot: 0.4 }, fine)
  side(SE, E1, -0.4, true)
  side(E1, E2, -0.4, true)
  side(E2, Ni, 4.55, false)
  front(out, E2, Ni, z, { top: 4.55, wall, foot: 0.4 }, fine)
  // the roof stands out a metre on all sides
  const ring: V2[] = [Si, SE, E2, Ni],
    mid: V2 = [ring.reduce((a, p) => a + p[0], 0) / 4, ring.reduce((a, p) => a + p[1], 0) / 4],
    wide = ring.map(([x, y]): V2 => {
      const [dx, dy] = [x - mid[0], y - mid[1]],
        // along and across the building
        [u, v] = [dx * 0.196 + dy * 0.98, dx * 0.98 - dy * 0.196],
        [u2, v2] = [u + Math.sign(u) * 0.9, v + Math.sign(v) * 0.9]
      return [mid[0] + u2 * 0.196 + v2 * 0.98, mid[1] + u2 * 0.98 - v2 * 0.196]
    })
  m.face(
    wide.map(([x, y]): V3 => [x, y, z + 13.62]),
    { mat: 'copper', tint: '#9fb39d' },
  )
  m.face(
    [...wide].reverse().map(([x, y]): V3 => [x, y, z + 13.25]),
    stone,
  )
  wide.forEach((a, i) => {
    const q = line(a, wide[(i + 1) % 4], z)
    q.f.block(m, 0, 13.25, q.L, 13.64, -0.1, 0.02, { mat: 'paint', tint: '#87907f' })
  })
  if (fine)
    for (const [x, y, w, d] of [
      [213.5, 199.5, 3.4, 2.4],
      [217, 226, 1.2, 1.2],
      [214, 214, 0.9, 0.9],
    ])
      box(m, [x, y, z + 13.6], w, d, 1.3, 1.37, { mat: 'metal', tint: '#a8acaa' })
  // the wall that holds the bank, with a rail on top
  const foot: V2[] = [
    [225.4, 192.9],
    [226.5, 203],
    [228.1, 212],
    [233.1, 237],
  ]
  for (let i = 0; i + 1 < foot.length; i++) {
    const q = line(foot[i + 1], foot[i], z),
      h = 4.05
    q.f.panel(m, 0, -0.5, q.L, h, 0, { mat: 'concrete', tint: '#938f85' })
    q.f.block(m, 0, h, q.L, h + 0.14, -0.35, 0.05, { mat: 'concrete', tint: '#aaa69c' })
    out.hit.face([q.f.at(0, 0), q.f.at(q.L, 0), q.f.at(q.L, h + 1.1), q.f.at(0, h + 1.1)], 'plain')
    rails(out, q.f, 0.1, q.L - 0.1, h + 0.16, -0.2, 1.0, { mat: 'paint', tint: '#6f7674' }, fine)
    if (fine) for (let u = 3; u < q.L; u += 3) q.f.panel(m, u - 0.01, -0.4, u + 0.01, h, 0.004, SOOT)
  }
}

/** What stands on the platforms: seats of wire, bins, boards, a shed of brick, lamps with two flat heads beyond the roof. */
function furniture(out: Part, fine: boolean) {
  const m = out.m,
    mid1 = (y: number) => (W1(y) + E1(y)) / 2,
    BLUE: Paint = { mat: 'paint', tint: '#1f2f5c' }
  // shed at the north end
  const shed: V2[] = [
    [243.0, 211.6],
    [246.9, 210.9],
    [247.9, 216.2],
    [244.0, 217.0],
  ]
  for (let i = 0; i < 4; i++) {
    const q = front(
      out,
      shed[i],
      shed[(i + 1) % 4],
      DECK,
      {
        top: 2.75,
        v0: -0.05,
        wall: clinker('#86584a'),
        foot: 0,
        list: i === 0 ? [gridAt({ w: 1.1, h: 2.15, cols: [[0, [[0, 'wood']]]], frame: DARK, side: DARK }, fine)(1.4, 0.02)] : [],
      },
      fine,
    )
    q.f.block(m, -0.25, 2.75, q.L + 0.25, 2.95, -0.3, 0.25, PLASTIC)
  }
  m.face(
    shed.map(([x, y]): V3 => [x, y, DECK + 2.93]),
    PLASTIC,
  )
  for (const y of [222, 232, 242]) {
    const x = mid1(y)
    if (x > 249) continue
    tube(
      m,
      [
        [x, y, DECK],
        [x, y, DECK + 5.2],
      ],
      0.07,
      8,
      { mat: 'metal', tint: '#9a9fa0' },
    )
    for (const s of [-1, 1]) box(m, [x + s * 0.52, y, DECK + 5.15], 0.85, 0.5, 0.14, -0.2, { mat: 'metal', tint: '#b6baba' })
    out.hit.face(
      [
        [x - 0.1, y, DECK],
        [x + 0.1, y, DECK],
        [x + 0.1, y, DECK + 3],
        [x - 0.1, y, DECK + 3],
      ],
      'plain',
    )
  }
  if (!fine) return
  const sign = (x: number, y: number, z: number, w: number, text: string) => {
    for (const s of [-1, 1]) {
      const f = new Face([x, y, z], [s, 0, 0], [0, s, 0])
      f.block(m, -w / 2, 0, w / 2, 0.55, -0.02, 0.03, BLUE)
      letters(out, f, 0, 0.28, w * 0.9, 0.34, text, '#f2f4f6', 0.035)
    }
  }
  sign(mid1(227), 227, DECK + 2.9, 3.2, 'Münster (Westf) Hbf')
  for (const y of [225.5, 228.5])
    tube(
      m,
      [
        [mid1(227), y, DECK],
        [mid1(227), y, DECK + 3.45],
      ],
      0.04,
      6,
      TIN,
    )
  for (const [W, E, ys] of [
    [W1, E1, [30, 54, 92, 103, 126, 149, 172, 195]],
    [W2, E2, [30, 53, 88, 110, 133, 156]],
  ] as const)
    for (const y of ys) {
      const c = (W(y) + E(y)) / 2
      if (c > 248) continue
      // seats back to back
      for (const s of [-1, 1])
        for (let i = 0; i < 4; i++) {
          const [x, yy] = [c + s * 0.42, y + 2.2 + i * 0.58]
          box(m, [x, yy, DECK + 0.44], 0.42, 0.5, 0.03, 0, { mat: 'metal', tint: '#b9bdbd' })
          box(m, [x - s * 0.24, yy, DECK + 0.5], 0.03, 0.5, 0.42, 0, { mat: 'metal', tint: '#b9bdbd' })
        }
      box(m, [c, y + 3.05, DECK], 0.1, 2.0, 0.44, 0, { mat: 'metal', tint: '#8d9293' })
      box(out.hit, [c, y + 3.05, DECK], 1.3, 2.4, 0.9, 0, 'plain')
      lathe(
        m,
        [c + 0.2, y + 5.4, DECK],
        [
          [0, 0],
          [0.24, 0],
          [0.24, 0.86],
          [0.2, 0.9],
          [0, 0.9],
        ],
        14,
        { mat: 'metal', tint: '#a9aeae' },
      )
      box(m, [c, y - 2.4, DECK], 0.34, 0.95, 2.1, 1.37, BLUE)
      box(out.hit, [c, y - 2.4, DECK], 0.34, 0.95, 2.1, 1.37, 'plain')
      // board with the next train, hung from the roof
      for (const s of [-1, 1]) {
        const x = c + s * 2.6,
          f = new Face([x, y + 0.5, DECK + 2.55], [0, -1, 0])
        f.block(m, -0.9, 0, 0.9, 0.62, -0.14, 0.14, { mat: 'paint', tint: '#23282c' })
        f.panel(m, -0.82, 0.08, 0.82, 0.54, 0.146, { mat: 'glow', tint: '#2c49b8' })
        tube(
          m,
          [
            [x, y + 0.5, DECK + 3.17],
            [x, y + 0.5, DECK + 4.2],
          ],
          0.025,
          5,
          TIN,
        )
      }
    }
}

export default landmark({
  title: 'Gleise, Bahnsteige und Nordflügel',
  sources: [
    'https://commons.wikimedia.org/wiki/File:MunsterHBFneu.JPG',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster_(Westfalen)_Hauptbahnhof.jpg',
    'Geobasis NRW: building models, aerial picture, laser points, height models (dl-de/zero-2-0)',
  ],
  at: [222, 120],
  bearing: 180, // the program works in the block's own axes
  z: Z,
  build({ fine }) {
    const out = new Part(),
      row = (from: number, n: number) => Array.from({ length: n }, (_, i) => from + i * 11.46)
    out.m.solid = false
    bed(out, fine)
    deck(out, W1, E1, 0.02, 249.95, fine)
    deck(out, W2, E2, 0.02, 205, fine)
    wings(out, W1, E1, [0.9, ...row(5.62, 18), 205], fine, [
      [71.5, 7],
      [20.4, 7],
    ])
    wings(out, W2, E2, [14, ...row(25.35, 16)], fine, [[66.3, 7]])
    for (const [y, W, E, l, r] of [
      [51.4, W1, E1, 0, 2],
      [109.4, W1, E1, 0, 2],
      [167, W1, E1, 0, 2],
      [224.5, W1, E1, 0, 2],
      [48, W2, E2, 3, 4],
      [105, W2, E2, 3, 4],
    ] as const)
      mast(out, (W(y) + E(y)) / 2, y, TRACKS[l][0](y), TRACKS[r][0](y), fine)
    railcar(out, 203, fine)
    north(out, fine)
    furniture(out, fine)
    return new Part().put(out, [-222, -120, -Z])
  },
})
