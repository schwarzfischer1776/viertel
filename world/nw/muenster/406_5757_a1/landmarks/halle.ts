// What one sees through the glass of the station hall: shops, a way to the platforms, two white galleries, a dark ceiling and the long skylight.
//
// The ground of the survey climbs to the tracks right through the building, and a block cannot cut it away. So the hall is a stage set: its real
// depth is squeezed into the few metres where there is room, along the lines of sight of somebody on the forecourt. Planes stay planes and
// straight lines stay straight, as in a relief; from there everything stands where it belongs, from elsewhere the hall looks a little less deep.
//
// SOURCE: one photo from inside (Commons, Münster - Hauptbahnhof (1), 2018) and what the photos from the city show through the glass.
// MEASURED: heights of the two galleries from the bands in the glass front, place of the skylight from the height model.
// ASSUMED: how deep each thing stands, about a metre; the way to the platforms. Names of shops are invented.
import { Part } from '../../../../../kit/landmark.ts'
import { normalOf, type Paint, type V3 } from '../../../../../kit/mesh.ts'
import { type Face, random } from '../../../../../kit/shapes.ts'
import { lamp, linear, standing } from './teile.ts'

const A = 14, // the eye stands so far before the glass,
  EYE = 1.8, // so high,
  SQUEEZE = 0.04134, // and 15.5 m of hall take 4 m
  FLOOR = 0.47,
  IN = 0.35 // the set begins behind the posts
/** How much smaller things are drawn at the depth `D`. */
export const shrink = (D: number) => 1 / (1 + SQUEEZE * D)
export const depth = (D: number) => (A + D) * shrink(D) - A + IN
type P3 = readonly [u: number, v: number, D: number]
type Tone = { c: string; k: number; /** Light of a lamp, which the green pane hardly changes. */ warm?: boolean }
const PANE = [0.62, 0.9, 0.87], // green glass, and what is behind it with it
  SKY = linear('#4a6a71') // what the upper panes mirror of the sky, laid over what is behind them
/** How a tone looks behind the pane: dyed by the glass and, where the line of sight passes it high up, with the sky mirrored over it. */
function shine({ c, k, warm }: Tone, v: number, D: number): Paint {
  const pass = EYE + ((v - EYE) * A) / (A + D),
    t = Math.max(0, Math.min(1, (pass - 5.6) / 4)),
    high = t * t * (3 - 2 * t)
  return lamp(linear(c).map((x, i) => x * k ** 2.2 * (warm ? 1 - (1 - PANE[i]) * 0.25 : PANE[i]) + SKY[i] * high))
}

/** Builds the set behind the wall `f`, which is `L` wide. */
export function hallway(out: Part, f: Face, L: number) {
  const m = out.m,
    r = random('hall within'),
    mid = L / 2,
    at = ([u, v, D]: P3): V3 => f.at(mid + (u - mid) * shrink(D), EYE + (v - EYE) * shrink(D), -depth(D)),
    /** A surface as bright as it looks from outside. */
    paint = (c: string, k = 1): Tone => ({ c, k }),
    // daylight comes through the front and the skylight; it is darker in the depth, at both ends and low down
    light = ([u, v, D]: P3) =>
      (0.3 + 0.12 * Math.exp(-D / 5) + 0.3 * Math.exp(-(((D - 12.5) / 4.5) ** 2)) * (0.55 + (0.45 * v) / 13)) *
      (1 - 0.3 * Math.abs((u - mid) / (mid + 0.4)) ** 3),
    lit = (c: string, k = 1): Tone => ({ c, k, warm: true }),
    /** Four corners, cut into pieces of a few metres so that light and haze can change along the way. */
    quad = (q: readonly P3[], p: Tone | Paint) => {
      if (typeof p === 'string' || !('c' in p)) return m.face(q.map(at), p)
      const far = (a: P3, b: P3) => Math.hypot(a[0] - b[0], a[1] - b[1], (a[2] - b[2]) * 0.6),
        nx = Math.min(6, 1 + Math.floor(Math.max(far(q[0], q[1]), far(q[3], q[2])) / 5)),
        ny = Math.min(6, 1 + Math.floor(Math.max(far(q[0], q[3]), far(q[1], q[2])) / 2.2)),
        n = normalOf(q.map(at)),
        first = m.verts
      for (let j = 0; j <= ny; j++)
        for (let i = 0; i <= nx; i++) {
          const [a, b] = [i / nx, j / ny],
            e = [0, 1, 2].map(c => (q[0][c] * (1 - a) + q[1][c] * a) * (1 - b) + (q[3][c] * (1 - a) + q[2][c] * a) * b) as unknown as P3,
            x = at(e)
          m.paint(shine({ ...p, k: p.k * light(e) }, e[1], e[2]))
          m.vert(x[0], x[1], x[2], n[0], n[1], n[2], e[0], e[1] + e[2])
        }
      for (let j = 0; j < ny; j++)
        for (let i = 0; i < nx; i++) {
          const a = first + j * (nx + 1) + i,
            d = a + nx + 1
          m.tri(a, a + 1, d + 1)
          m.tri(a, d + 1, d)
        }
    },
    wall = (u0: number, v0: number, u1: number, v1: number, D: number, p: Tone | Paint) =>
      quad(
        [
          [u0, v0, D],
          [u1, v0, D],
          [u1, v1, D],
          [u0, v1, D],
        ],
        p,
      ),
    floor = (u0: number, u1: number, D0: number, D1: number, v: number, p: Tone | Paint) =>
      quad(
        [
          [u0, v, D0],
          [u1, v, D0],
          [u1, v, D1],
          [u0, v, D1],
        ],
        p,
      ),
    ceiling = (u0: number, u1: number, D0: number, D1: number, v: number, p: Tone | Paint) =>
      quad(
        [
          [u0, v, D1],
          [u1, v, D1],
          [u1, v, D0],
          [u0, v, D0],
        ],
        p,
      ),
    /** A wall that runs into the depth; `s` 1 looks to the right, -1 to the left. */
    side = (u: number, D0: number, D1: number, v0: number, v1: number, s: number, p: Tone | Paint) => {
      const q: P3[] = [
        [u, v1, D1],
        [u, v1, D0],
        [u, v0, D0],
        [u, v0, D1],
      ]
      quad(s > 0 ? q : q.reverse(), p)
    },
    U0 = -0.4,
    U1 = L + 0.4,
    [UA, UB] = [U0 - 0.3, U1 + 0.3], // what runs across goes on behind both ends, so that no seam opens there
    TOP = 13,
    FRONT = 15.5, // shop fronts
    [WAY0, WAY1] = [10.4, 16.2],
    WHITE = '#e2e5e1',
    GLASS = '#33474a'

  // ---- floor: pale terrazzo, brightest under the skylight, with the dark ribbed strips for the blind
  // in slabs of slightly different tone: joints as lines of their own would be thinner than a pixel and sparkle
  const slab = (UB - UA) / 15
  for (let row = 0; row < 10; row++)
    for (let i = 0; i < 15; i++) {
      const [D0, D1] = [(row * FRONT) / 10, ((row + 1) * FRONT) / 10]
      floor(UA + i * slab, UA + (i + 1) * slab, D0, D1, FLOOR, paint('#b3b3aa', (row < 2 || row > 7 ? 0.65 : 0.57) * r.range(0.93, 1.05)))
    }
  for (const [u0, u1, D0, D1] of [
    [U0, U1, 7.2, 7.55],
    [13.1, 13.45, 0, FRONT],
  ] as const)
    floor(u0, u1, D0, D1, FLOOR + 0.045, paint('#4a4c49', 0.5))

  // ---- ceiling: dark panels between pale beams, lamps in the beams
  const dark = (D0: number, D1: number, k: number) => ceiling(UA, UB, D0, D1, TOP, paint('#3a403f', k))
  dark(0, 10.4, 0.62)
  dark(14.7, 22, 0.42)
  for (const D of [0.6, 3.9, 7.2, 10.2, 15, 18.4]) ceiling(UA, UB, D, D + 0.3, TOP - 0.03, paint(WHITE, 0.55))
  for (let u = 1.42; u < L; u += 2.84) {
    ceiling(u - 0.1, u + 0.1, 0, 10.4, TOP - 0.05, paint(WHITE, 0.5))
    for (const D of [2.2, 5.5, 8.8]) ceiling(u - 0.09, u + 0.09, D, D + 0.18, TOP - 0.07, { mat: 'glow', tint: '#f2f4ee', k: 1 })
  }
  // the skylight
  ceiling(UA, UB, 10.4, 14.7, 14.7, lit('#e4eef2', 2.4))
  wall(UA, TOP, UB, 14.7, 14.7, paint(WHITE, 0.95))
  for (let u = 0.3; u < U1; u += 2.3) ceiling(u - 0.07, u + 0.07, 10.4, 14.7, 14.55, paint(WHITE, 0.9))
  ceiling(UA, UB, 12.45, 12.6, 14.5, paint(WHITE, 0.9))

  // all round it, behind everything: without this one sees the sky past the set, and the sun finds its way out to the forecourt
  m.paint({ mat: 'plain', tint: '#1b1f1f' })
  const [l, e, B] = [-0.9, L + 0.9, -7.6],
    q = (u: number, v: number, d: number) => f.at(u, v, d)
  m.face([q(l, -0.6, B), q(e, -0.6, B), q(e, 13.8, B), q(l, 13.8, B)])
  m.face([q(l, 13.8, B), q(e, 13.8, B), q(e, 13.8, -0.16), q(l, 13.8, -0.16)])
  m.face([q(l, 13.8, B), q(l, 13.8, -0.16), q(l, -0.6, -0.16), q(l, -0.6, B)])
  m.face([q(e, 13.8, -0.16), q(e, 13.8, B), q(e, -0.6, B), q(e, -0.6, -0.16)])

  // ---- both ends, white with a band of glass on each floor
  for (const [u, s] of [
    [U0, 1],
    [U1, -1],
  ] as const) {
    side(u, 0, 22, FLOOR, 14.7, s, paint(WHITE, 0.55))
    for (const [v0, v1] of [
      [0.5, 4.5],
      [5.5, 8.8],
      [9.75, 12.6],
    ]) {
      side(u + s * 0.04, 0.3, 14.4, v0, v1, s, paint(GLASS, 1.1))
      for (let D = 0.3; D < 14.2; D += 2.3) side(u + s * 0.09, D, D + 0.1 + D * 0.018, v0, v1, s, paint('#8b9290', 0.8))
      side(u + s * 0.09, 0.3, 14.4, v0 + 2.1, v0 + 2.18, s, paint('#8b9290', 0.8))
    }
  }

  // ---- galleries
  /** A slab and its railing along a line, from left to right. */
  const gallery = (line: readonly (readonly [u: number, D: number])[], v0: number, v1: number, k: number) => {
    for (let i = 1; i < line.length; i++) {
      const [[a, A0], [b, B0]] = [line[i - 1], line[i]]
      quad(
        [
          [a, v0, A0],
          [b, v0, B0],
          [b, v1, B0],
          [a, v1, A0],
        ],
        paint(WHITE, k),
      )
      quad(
        [
          [a, v1 + 1.02, A0],
          [b, v1 + 1.02, B0],
          [b, v1 + 1.09, B0],
          [a, v1 + 1.09, A0],
        ],
        paint('#a8acaa', 0.7),
      )
      const n = Math.max(1, Math.round(Math.hypot(b - a, B0 - A0) / 0.24))
      for (let j = 0; j < n; j++) {
        const t = j / n,
          [u, D] = [a + (b - a) * t, A0 + (B0 - A0) * t],
          e = 0.022
        quad(
          [
            [u - e, v1, D],
            [u + e, v1, D],
            [u + e, v1 + 1.02, D],
            [u - e, v1 + 1.02, D],
          ],
          paint('#a8acaa', 0.55),
        )
      }
    }
  }
  const turn = (u: number, D: number, R: number, s: number) =>
    Array.from({ length: 7 }, (_, i): [number, number] => [
      u + s * R * Math.sin((i * Math.PI) / 12),
      D + R * (1 - Math.cos((i * Math.PI) / 12)),
    ])
  // behind them: offices in glass, and the white wall at the back of the upper floor
  wall(UA, 5.5, UB, 8.85, 18, paint(GLASS, 0.55))
  wall(UA, 8.85, UB, TOP, 21, paint(WHITE, 0.5))
  for (let u = 0.6; u < U1; u += 2.13) wall(u, 5.5, u + 0.09, 8.85, 17.95, paint('#7d8583', 0.5))
  wall(UA, 7.7, UB, 7.78, 17.94, paint('#7d8583', 0.5))
  ceiling(U0, 11.5, 14.8, 21, 8.85, paint(WHITE, 0.36))
  ceiling(21.5, U1, 14.8, 21, 8.85, paint(WHITE, 0.36))
  gallery([[U0, 14.8], [9.3, 14.8], ...turn(9.3, 14.8, 2.2, 1), [11.5, 21]], 8.85, 9.75, 0.82)
  gallery([[21.5, 21], ...turn(23.7, 14.8, 2.2, -1).reverse(), [U1, 14.8]], 8.85, 9.75, 0.82)
  ceiling(UA, UB, 14.2, FRONT + 0.5, 4.55, paint(WHITE, 0.42))
  for (let u = 0.8; u < L; u += 1.7) ceiling(u, u + 0.16, 14.75, 14.95, 4.53, { mat: 'glow', tint: '#fff1d0', k: 1 })
  gallery(
    [
      [U0, 14.2],
      [U1, 14.2],
    ],
    4.55,
    5.5,
    0.88,
  )

  // ---- shops
  const GOODS = ['#a5523c', '#d9b04c', '#5b7d4d', '#e5dcc6', '#3f5f7c', '#b97a45', '#7a3f4c', '#cfd6d2']
  const shop = (u0: number, u1: number, tint: string, glow: string, k: number) => {
    const B = 20.5
    wall(u0, FLOOR, u1, 3.5, B, lit(tint, k * 0.8))
    floor(u0, u1, FRONT, B, FLOOR + 0.01, lit('#a89f8d', k * 0.6))
    ceiling(u0, u1, FRONT, B, 3.5, lit(tint, k * 0.6))
    side(u0, FRONT, B, FLOOR, 3.5, 1, lit(tint, k * 0.7))
    side(u1, FRONT, B, FLOOR, 3.5, -1, lit(tint, k * 0.7))
    for (let u = u0 + 0.5; u < u1 - 0.5; u += 1.25)
      for (const D of [16.3, 18.4]) ceiling(u, u + 0.5, D, D + 0.5, 3.48, { mat: 'glow', tint: glow, k: 1 })
    // shelves with goods
    for (let v = FLOOR + 1.1; v < 2.7; v += 0.42) {
      wall(u0 + 0.3, v - 0.04, u1 - 0.3, v, B - 0.3, lit('#6d5336', k * 0.7))
      for (let u = u0 + 0.35; u < u1 - 0.6;) {
        const w = r.range(0.12, 0.42)
        if (r.chance(0.86)) wall(u, v, u + w * 0.88, v + r.range(0.16, 0.34), B - 0.32, lit(r.pick(GOODS), k * r.range(0.7, 1)))
        u += w
      }
    }
    // the band of glass over the front, lit from within
    wall(u0, 3.5, u1, 4.55, FRONT + 0.25, lit(glow, 1.55))
    for (let u = u0; u <= u1 + 0.01; u += (u1 - u0) / Math.round((u1 - u0) / 1.9))
      wall(u - 0.04, 3.5, u + 0.04, 4.55, FRONT, paint('#8b9290', 0.6))
    wall(u0, 3.42, u1, 3.56, FRONT - 0.02, paint('#8b9290', 0.7))
  }
  shop(U0, WAY0, '#d9a763', '#ffd79a', 1.45)
  shop(WAY1, U1, '#dfc9a2', '#ffe9c0', 1.2)
  // the counter of the one, with glass over the bread, and its pictures of coffee and rolls
  wall(0.4, FLOOR, 9.2, FLOOR + 0.78, 15.9, lit('#b0783f', 0.95))
  wall(0.4, FLOOR + 0.05, 9.2, FLOOR + 0.16, 15.88, { mat: 'glow', tint: '#ff9a3c', k: 0.55 })
  wall(0.4, FLOOR + 0.78, 9.2, FLOOR + 1.3, 16.2, { mat: 'glow', tint: '#ffdca6', k: 0.42 })
  for (let u = 0.5; u < 9; u += r.range(0.2, 0.42))
    wall(
      u,
      FLOOR + 0.84,
      u + r.range(0.14, 0.3),
      FLOOR + r.range(0.95, 1.14),
      16.15,
      lit(r.pick(['#b9763a', '#8d5527', '#d8a45c', '#c98b4a']), 1),
    )
  for (let i = 0; i < 4; i++) {
    wall(4.6 + i * 1.12, 2.75, 5.64 + i * 1.12, 3.36, 15.8, { mat: 'glow', tint: ['#3f7f93', '#8aa63f', '#d08a35', '#3f7f93'][i], k: 0.5 })
    wall(4.72 + i * 1.12, 2.85, 5.1 + i * 1.12, 3.26, 15.78, { mat: 'glow', tint: '#f3e7c8', k: 0.6 })
  }
  // tables with books before the other
  for (const [u, w] of [
    [17.4, 2.2],
    [20.6, 2.4],
    [24, 1.5],
  ]) {
    wall(u, FLOOR, u + w, FLOOR + 0.75, 16.4, paint('#59626a', 0.7))
    for (let x = u; x < u + w - 0.2; x += 0.26)
      wall(x, FLOOR + 0.75, x + 0.2, FLOOR + r.range(0.95, 1.1), 16.45, paint(r.pick(GOODS), 0.95))
  }

  // ---- the way to the platforms
  const E = 44
  ;[FRONT, 20, 26, 34, E].forEach((D, i, l) => {
    if (!i) return
    const k = [0, 0.5, 0.42, 0.34, 0.28][i]
    floor(WAY0, WAY1, l[i - 1], D, FLOOR, paint('#a6a69d', k))
    ceiling(WAY0, WAY1, l[i - 1], D, 4.1, paint('#4a504f', k))
    side(WAY0, l[i - 1], D, FLOOR, 4.1, 1, paint('#8f9896', k))
    side(WAY1, l[i - 1], D, FLOOR, 4.1, -1, paint('#8f9896', k))
    side(WAY0 + 0.05, l[i - 1] + 0.8, D - 0.6, 0.9, 3, 1, { mat: 'glow', tint: '#ffe3b0', k: 0.34 })
    side(WAY1 - 0.05, l[i - 1] + 0.8, D - 0.6, 0.9, 3, -1, { mat: 'glow', tint: '#e8f0ee', k: 0.3 })
  })
  for (let D = 16.5; D < E; D += 2.6)
    for (const u of [11.9, 14.4]) ceiling(u, u + 0.3, D, D + 1.5, 4.08, { mat: 'glow', tint: '#fbf6e8', k: 1 })
  wall(WAY0, FLOOR, WAY1, 4.1, E, { mat: 'glow', tint: '#9db3ba', k: 0.3 })
  wall(WAY0, 4.1, WAY1, 4.55, FRONT, paint(WHITE, 0.6))
  // signs in blue and white
  const board = (u0: number, v0: number, u1: number, v1: number, D: number) =>
    wall(u0, v0, u1, v1, D, { mat: 'glow', tint: '#1d3470', k: 0.5 })
  const write = (text: string, u: number, v: number, D: number, h: number, w: number, fg: string) =>
    out.signs.push({ text, at: at([u, v, D]), bearing: 281, w: w * shrink(D), h: h * shrink(D), kind: 'letters', fg })
  /** White letters of a lit sign: painted ones get no light in here. `u` is where they begin, `v` their foot. */
  const shining = (text: string, u: number, v: number, D: number, h: number, w: number) => {
    const k = shrink(D),
      d = -depth(D)
    standing(m, f, mid + (u - mid) * k, EYE + (v - EYE) * k, text, h * k, w * k, d - 0.004, d, lamp([0.3, 0.32, 0.33]), 0.15)
  }
  // an arrow straight on
  const arrow = (u: number, v: number, D: number) => {
    quad(
      [
        [u - 0.035, v, D],
        [u + 0.035, v, D],
        [u + 0.035, v + 0.3, D],
        [u - 0.035, v + 0.3, D],
      ],
      lit('#eef1f2', 1.6),
    )
    for (const e of [-1, 1]) {
      const q: P3[] = [
        [u, v + 0.38, D],
        [u + e * 0.16, v + 0.2, D],
        [u + e * 0.16, v + 0.1, D],
        [u, v + 0.27, D],
      ]
      quad(e > 0 ? q.reverse() : q, lit('#eef1f2', 1.6))
    }
  }
  board(WAY0 + 0.5, 2.9, WAY1 - 0.5, 3.48, 15.2)
  shining('Zu den Gleisen', 11.9, 3.02, 15.1, 0.34, 3.2)
  arrow(11.45, 3.0, 15.1)
  board(11, 5.35, 15.6, 7.1, 13.9)
  shining('Abfahrt', 11.2, 6.72, 13.8, 0.26, 1.25)
  for (let i = 0; i < 7; i++) {
    const v = 6.45 - i * 0.16
    for (const [u, w] of [
      [11.2, 0.35],
      [11.75, r.range(0.9, 1.7)],
      [14.1, 0.25],
    ])
      wall(u, v, u + w, v + 0.075, 13.86, { mat: 'glow', tint: '#e9edf2', k: 0.62 })
  }
  write('Reiseproviant', 5, 4.02, 15.4, 0.62, 4.6, '#7c3b1f')
  write('Lesestoff am Gleis', 21, 4.02, 15.4, 0.56, 5, '#27406b')

  // ---- ticket machines and a pillar with the map of the surroundings
  for (const [u, D, c] of [
    [17.6, 9.5, '#c9d0d2'],
    [18.7, 9.5, '#c9d0d2'],
    [23.3, 6.5, '#24406e'],
    [3.1, 7.5, '#24406e'],
  ] as const) {
    wall(u, FLOOR, u + 0.8, FLOOR + 1.95, D, paint(c, 0.62))
    side(u + (u < mid ? 0.8 : 0), D, D + 0.6, FLOOR, FLOOR + 1.95, u < mid ? 1 : -1, paint(c, 0.4))
    wall(u + 0.12, FLOOR + 1, u + 0.68, FLOOR + 1.6, D - 0.02, lit('#c3d3dc', 1.5))
    wall(u + 0.12, FLOOR + 1.48, u + 0.68, FLOOR + 1.6, D - 0.04, lit('#355f8f', 1.5))
    for (let i = 0; i < 4; i++)
      wall(
        u + 0.17,
        FLOOR + 1.38 - i * 0.1,
        u + r.range(0.4, 0.62),
        FLOOR + 1.42 - i * 0.1,
        D - 0.04,
        lit(i === 2 ? '#b5483c' : '#5f7486', 1.3),
      )
    wall(u + 0.08, FLOOR + 1.7, u + 0.72, FLOOR + 1.86, D - 0.02, paint('#a8322c', 0.7))
  }

  // ---- two round columns up to the ceiling
  for (const [u, D] of [
    [6.2, 5.2],
    [20.6, 5.2],
  ])
    for (let i = 0; i < 8; i++) {
      const a = (i: number) => -Math.PI / 2 + (i * Math.PI) / 8,
        p = (i: number): [number, number] => [u + 0.42 * Math.sin(a(i)), D - 0.42 * Math.cos(a(i))],
        [[x0, d0], [x1, d1]] = [p(i), p(i + 1)]
      quad(
        [
          [x0, FLOOR, d0],
          [x1, FLOOR, d1],
          [x1, TOP, d1],
          [x0, TOP, d0],
        ],
        paint('#b4bbbd', 0.45 + 0.4 * Math.sin(((i + 0.5) * Math.PI) / 8)),
      )
    }
}
