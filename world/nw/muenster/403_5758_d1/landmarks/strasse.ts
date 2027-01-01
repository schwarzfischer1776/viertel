// What stands along the big streets and the kit has no model of: gantries with road boards, traffic lights on curved masts, tall lamps in the
// medians, the dark red bus shelters, a stop column, traffic signs, and the trees on the bridge, where the surveyed ground lies five metres too low.
// Positions from the feet of the shadows on the aerial picture, shapes from street pictures of August 2025 and November 2021.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { MatName } from '../../../../../kit/materials.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, lathe, random, ribbon, tube, type Random } from '../../../../../kit/shapes.ts'
import { HEADS, STRIPS, SURFACES } from './striche.ts'
import { barrier, bars, bicycles, DARKSTEEL, far, ivy, ivyHeap, side, STEEL, streetTree, type Coat } from './teile.ts'

const ZINC: Coat = { mat: 'metal', tint: '#8b9192' },
  WHITE = '#eceeed',
  YELLOW = '#d9a520',
  BLUE = '#2456a4',
  WINE: Coat = { mat: 'paint', tint: '#571f2b' },
  BACK: Coat = { mat: 'metal', tint: '#7f8587' },
  GREEN: Coat = { mat: 'paint', tint: '#2f4039' }

/** Compass degrees of the direction in which a wall looks. */
const looks = (n: V3) => (Math.atan2(n[0], n[1]) * 180) / Math.PI
type Board = { u: number; v: number; w: number; h: number; text: string; bg: string; fg?: string }
/** A frame over the road: two posts, a beam, and boards that hang before it. The boards look to the right of the way from a to b. */
function gantry(out: Part, a: V3, b: V3, top: number, boards: readonly Board[], fine: boolean) {
  const { m, hit } = out,
    A: V2 = [a[0], a[1]],
    B: V2 = [b[0], b[1]],
    f = side(A, B),
    l = far(A, B),
    turn = Math.atan2(f.t[1], f.t[0])
  for (const [u, z] of [
    [0, a[2]],
    [l, b[2]],
  ]) {
    const q = f.at(u, 0, 0)
    box(m, [q[0], q[1], z - 0.1], 0.24, 0.24, top - z + 0.1, turn, ZINC)
    if (fine) box(m, [q[0], q[1], z - 0.02], 0.5, 0.5, 0.06, turn, BACK)
    box(hit, [q[0], q[1], z - 0.1], 0.4, 0.4, 3, turn)
  }
  const mid = f.at(l / 2, 0, 0)
  box(m, [mid[0], mid[1], top - 0.24], l + 0.24, 0.24, 0.24, turn, ZINC, true)
  for (const { u, v, w, h, text, bg, fg } of boards) {
    f.block(m, u - w / 2, top + v, u + w / 2, top + v + h, 0.16, 0.2, { mat: 'paint', tint: bg })
    if (!fine) continue
    f.panel(m, u + w / 2, top + v, u - w / 2, top + v + h, 0.158, BACK)
    // a dark line round the board, a little inside its edge
    for (const [x0, y0, x1, y1] of [
      [0.03, 0.03, w - 0.03, 0.05],
      [0.03, h - 0.05, w - 0.03, h - 0.03],
      [0.03, 0.05, 0.05, h - 0.05],
      [w - 0.05, 0.05, w - 0.03, h - 0.05],
    ])
      f.panel(m, u - w / 2 + x0, top + v + y0, u - w / 2 + x1, top + v + y1, 0.204, { mat: 'paint', tint: fg ?? '#1c1e1f' })
    out.signs.push({
      text,
      kind: 'letters',
      at: f.at(u, top + v + h / 2, 0.215),
      bearing: looks(f.n),
      w: w * 0.86,
      h: h * 0.62,
      fg: fg ?? '#1c1e1f',
    })
  }
  if (fine)
    for (const s of [-1, 1])
      tube(m, [f.at(l / 2 + (s * l) / 2 - s * 1.1, top - 0.2, 0), f.at(l / 2 + (s * l) / 2 - s * 0.05, top - 1.2, 0)], 0.05, 6, ZINC)
}
/** Three lights with their hoods on a dark back plate. They look along `n`; `on` is the one that burns. */
function head(m: Mesh, at: V3, n: V2, on: 0 | 1 | 2, fine: boolean) {
  const f = side([at[0], at[1]], [at[0] - n[1], at[1] + n[0]], at[2]),
    LENS = ['#d8402c', '#d99a25', '#35c07a']
  f.block(m, -0.17, -0.48, 0.17, 0.48, 0, 0.2, GREEN)
  f.panel(m, 0.17, -0.48, -0.17, 0.48, 0, GREEN)
  if (!fine) return
  for (let i = 0; i < 3; i++) {
    const c: V2 = [0, 0.31 - i * 0.31],
      ring = (R: number, d: number) =>
        Array.from({ length: 12 }, (_, k) => f.at(c[0] + Math.cos((k * Math.PI) / 6) * R, c[1] + Math.sin((k * Math.PI) / 6) * R, d))
    m.face(ring(0.1, 0.205), i === on ? { mat: 'glow', tint: LENS[i] } : { mat: 'paint', tint: LENS[i], k: 0.28 })
    const hood = ring(0.12, 0.2),
      lip = ring(0.12, 0.38)
    for (let k = 0; k < 6; k++) {
      m.face([hood[k], lip[k], lip[k + 1], hood[k + 1]], GREEN)
      m.face([hood[k + 1], lip[k + 1], lip[k], hood[k]], GREEN)
    }
  }
}
/** A mast that bends over the lanes, with one light at its end and one at its foot. `to` is the end of the arm, `n` where the lights look. */
function mast(out: Part, foot: V3, to: V2, n: V2, on: 0 | 1 | 2, fine: boolean, more: readonly number[] = []) {
  const { m, hit } = out,
    H = 5.6,
    at = (t: number, v: number): V3 => [foot[0] + (to[0] - foot[0]) * t, foot[1] + (to[1] - foot[1]) * t, foot[2] + v],
    path = [at(0, 0), at(0, 3.9), at(0.03, 4.8), at(0.12, 5.35), at(0.26, H), at(1, H + 0.1)]
  tube(m, path, 0.075, fine ? 9 : 4, ZINC)
  box(hit, foot, 0.4, 0.4, 3)
  for (const t of [1, ...more]) {
    const q = at(t, H)
    head(m, [q[0] + n[0] * 0.1, q[1] + n[1] * 0.1, q[2] - 0.15], n, on, fine)
  }
  head(m, [foot[0] + n[0] * 0.12, foot[1] + n[1] * 0.12, foot[2] + 2.7], n, on, fine)
}
/** A lamp of 9.5 m with two flat heads, or one. */
function lamp(out: Part, at: V3, across: V2, heads: 1 | 2, fine: boolean, h = 9.5) {
  const { m, hit } = out,
    turn = Math.atan2(across[1], across[0])
  lathe(
    m,
    at,
    [
      [0.11, -0.1],
      [0.11, 1.1],
      [0.085, 1.15],
      [0.05, h],
    ],
    fine ? 9 : 4,
    ZINC,
  )
  for (const s of heads === 2 ? [1, -1] : [1]) {
    const q: V3 = [at[0] + across[0] * s * 0.62, at[1] + across[1] * s * 0.62, at[2] + h - 0.05]
    box(m, q, 0.95, 0.26, 0.09, turn, DARKSTEEL, true)
    if (fine)
      box(
        m,
        [q[0] + across[0] * s * 0.1, q[1] + across[1] * s * 0.1, q[2] - 0.012],
        0.6,
        0.2,
        0.012,
        turn,
        { mat: 'glow', tint: '#d9dcda' },
        true,
      )
  }
  box(hit, at, 0.4, 0.4, 3)
}
/** The bus shelter of the city: dark red steel, glass, a bench, a lit poster on one end. Its open side looks along `n`. */
function shelter(out: Part, at: V3, n: V2, W: number, D: number, fine: boolean) {
  const { m, clear, hit } = out,
    f = side([at[0] - (n[0] * D) / 2, at[1] - (n[1] * D) / 2], [at[0] - (n[0] * D) / 2 - n[1], at[1] - (n[1] * D) / 2 + n[0]], at[2]),
    w = W / 2,
    turn = Math.atan2(f.t[1], f.t[0]),
    post = (u: number, d: number) => box(m, f.at(u, 0, d), 0.09, 0.09, 2.35, turn, WINE)
  for (const u of [-w, -w / 3, w / 3, w]) post(u, 0)
  for (const u of [-w, w]) post(u, D)
  const roof = f.at(0, 2.35, D / 2)
  box(m, roof, W + 0.5, D + 0.4, 0.22, turn, WINE, true)
  box(m, [roof[0], roof[1], roof[2] + 0.22], W + 0.3, D + 0.2, 0.05, turn, { mat: 'roof-flat', tint: '#4c3a3c' })
  for (const [u, d, lw, ld] of [
    [0, 0, W, 0.14],
    [-w, D / 2, 0.14, D],
    [w, D / 2, 0.14, D],
  ])
    box(hit, f.at(u, 0, d), lw, ld, 2.4, turn)
  if (!fine) return
  // glass: behind and on the side without the poster; rails at knee height
  clear.face([f.at(-w, 0.25, 0.01), f.at(w, 0.25, 0.01), f.at(w, 2.2, 0.01), f.at(-w, 2.2, 0.01)], { mat: 'lacquer', tint: '#8d9a98' })
  for (const v of [0.22, 2.2]) f.block(m, -w, v, w, v + 0.05, -0.03, 0.03, WINE)
  const s = side([f.at(w, 0, 0)[0], f.at(w, 0, 0)[1]], [f.at(w, 0, D)[0], f.at(w, 0, D)[1]], at[2]),
    c = side([f.at(-w, 0, D)[0], f.at(-w, 0, D)[1]], [f.at(-w, 0, 0)[0], f.at(-w, 0, 0)[1]], at[2])
  clear.face([c.at(0.05, 0.25), c.at(D - 0.05, 0.25), c.at(D - 0.05, 2.2), c.at(0.05, 2.2)], { mat: 'lacquer', tint: '#8d9a98' })
  // the poster case: a plain picture, no advert
  s.block(m, 0.1, 0.35, D - 0.1, 2.2, -0.08, 0.08, WINE)
  for (const d of [0.085, -0.085]) {
    const pane = (v0: number, v1: number, tint: string, k = 1) => {
      const q = [s.at(0.2, v0, d * k), s.at(D - 0.2, v0, d * k), s.at(D - 0.2, v1, d * k), s.at(0.2, v1, d * k)]
      m.face(d > 0 ? q : q.reverse(), { mat: 'lacquer', tint })
    }
    pane(0.5, 2.1, '#27503f')
    pane(0.5, 0.95, '#b9b29c', 1.03)
    for (const [text, v, w] of [
      ['mit dem', 1.8, 0.6],
      ['rad zur', 1.58, 0.56],
      ['uni', 1.36, 0.3],
    ] as const)
      out.signs.push({
        text,
        kind: 'letters',
        at: s.at(D / 2, v, d * 1.1),
        bearing: looks(d > 0 ? s.n : [-s.n[0], -s.n[1], 0]),
        w: (D - 0.6) * w * 1.3,
        h: 0.16,
        fg: '#e9e4d2',
      })
  }
  // bench and timetable
  f.block(m, -w * 0.55, 0.45, w * 0.45, 0.5, 0.12, 0.5, { mat: 'wood', tint: '#7a5b40' })
  for (const u of [-w * 0.45, w * 0.35]) f.block(m, u - 0.03, 0.02, u + 0.03, 0.45, 0.25, 0.32, DARKSTEEL)
  f.block(m, w * 0.55, 1, w * 0.86, 1.9, 0.03, 0.06, { mat: 'paint', tint: '#e7e7e2' })
}
/** A post with plates, lowest first: [shape, colour, size]. */
type Plate = ['disc' | 'stop' | 'square' | 'up' | 'down' | 'diamond' | 'cross' | 'house', string, number, string?, string?]
function post(out: Part, at: V3, n: V2, plates: readonly Plate[], fine: boolean, from = 2.25) {
  const { m, hit } = out,
    f = side([at[0], at[1]], [at[0] - n[1], at[1] + n[0]], at[2]),
    total = plates.reduce((s, p) => s + p[2] + 0.05, from)
  tube(m, [at, [at[0], at[1], at[2] + total]], 0.03, fine ? 7 : 3, ZINC)
  box(hit, at, 0.4, 0.4, 2.4)
  let v = from
  for (const [shape, tint, s, text, fg] of plates) {
    const c = v + s / 2,
      n0 = shape === 'disc' ? 16 : shape === 'stop' ? 8 : shape === 'up' || shape === 'down' ? 3 : 4,
      flat = shape === 'square' || shape === 'cross' || shape === 'house',
      a0 = shape === 'stop' ? Math.PI / 8 : shape === 'up' ? Math.PI / 2 : shape === 'down' ? -Math.PI / 2 : flat ? Math.PI / 4 : 0,
      R = (s / 2) * (flat ? Math.SQRT2 : 1),
      ring = (k: number, d: number) =>
        Array.from({ length: n0 }, (_, i) =>
          f.at(Math.cos(a0 + (i * 2 * Math.PI) / n0) * R * k, c + Math.sin(a0 + (i * 2 * Math.PI) / n0) * R * k, d),
        )
    m.face(ring(1, 0.045), { mat: 'paint', tint })
    m.face(ring(1, 0.035).reverse(), BACK)
    if (fine && fg) m.face(ring(0.72, 0.049), { mat: 'paint', tint: fg })
    if (fine && text)
      out.signs.push({
        text,
        kind: 'letters',
        at: f.at(0, c, 0.055),
        bearing: looks(f.n),
        w: s * 0.62,
        h: s * 0.62,
        fg: shape === 'stop' || (shape === 'square' && tint === BLUE) ? '#f4f6f6' : '#1c1e1f',
      })
    const white: Paint = { mat: 'paint', tint: '#f1f3f3' },
      black: Paint = { mat: 'paint', tint: '#1b1d1e' },
      bar = (x0: number, y0: number, x1: number, y1: number, w: number, d: number, p: Paint) => {
        const l = Math.hypot(x1 - x0, y1 - y0),
          [a, b] = [(-(y1 - y0) / l) * w, ((x1 - x0) / l) * w]
        m.face([f.at(x0 - a, c + y0 - b, d), f.at(x1 - a, c + y1 - b, d), f.at(x1 + a, c + y1 + b, d), f.at(x0 + a, c + y0 + b, d)], p)
      }
    if (fine && shape === 'cross') {
      // somebody walks over stripes in a white triangle
      m.face([f.at(-0.25, c - 0.22, 0.049), f.at(0.25, c - 0.22, 0.049), f.at(0, c + 0.24, 0.049)], white)
      for (const q of [
        [0.01, 0.06, 0, -0.05, 0.028],
        [0, -0.05, -0.055, -0.15, 0.014],
        [0, -0.05, 0.05, -0.15, 0.014],
        [0.01, 0.045, 0.06, -0.03, 0.01],
        [0.01, 0.045, -0.05, -0.01, 0.01],
      ])
        bar(q[0], q[1], q[2], q[3], q[4], 0.053, black)
      m.face(
        Array.from({ length: 8 }, (_, i) => f.at(0.014 + Math.cos(i * 0.785) * 0.026, c + 0.095 + Math.sin(i * 0.785) * 0.026, 0.053)),
        black,
      )
      for (const x of [-0.18, -0.09, 0, 0.09, 0.18]) bar(x - 0.022, -0.19, x + 0.022, -0.19, 0.02, 0.053, black)
    }
    // red arrows that point upwards, for everybody who comes too close to the island
    if (fine && shape === 'square' && s === 0.5 && !text && !fg)
      for (const y0 of [-0.2, 0, 0.2])
        for (const x of [-1, 1]) bar(x * 0.25, y0 - 0.13, 0, y0 + 0.06, 0.05, 0.05, { mat: 'paint', tint: '#c02b2b' })
    if (fine && shape === 'house') {
      // car park under a roof, with the lamp that says it has room
      bar(-0.36, 0.2, 0, 0.38, 0.03, 0.05, white)
      bar(0, 0.38, 0.36, 0.2, 0.03, 0.05, white)
      bar(-0.1, -0.42, 0.1, -0.42, 0.06, 0.05, { mat: 'glow', tint: '#36d67a' })
      out.signs[out.signs.length - 1].at = f.at(0, c - 0.08, 0.055)
    }
    v += s + 0.05
  }
}
/** A bus stop: a tall post, beside it the plate with the H, lower down a basket for litter. */
function stop(out: Part, at: V3, n: V2, fine: boolean) {
  const { m, hit } = out,
    f = side([at[0], at[1]], [at[0] - n[1], at[1] + n[0]], at[2]),
    YELLOW_H: Paint = { mat: 'paint', tint: '#e8c71d' },
    GREEN_H: Paint = { mat: 'paint', tint: '#1e6b3c' }
  tube(m, [at, [at[0], at[1], at[2] + 3.4]], 0.045, fine ? 8 : 3, DARKSTEEL)
  box(hit, at, 0.4, 0.4, 2.4)
  f.block(m, -0.56, 2.42, -0.06, 3.36, -0.02, 0.02, { mat: 'paint', tint: '#dcdedb' })
  if (!fine) return
  for (const s of [1, -1]) {
    const q = (u: number, v: number, d: number) => f.at(u, v, d * s),
      put = (ring: V3[], p: Paint) => m.face(s > 0 ? ring : ring.reverse(), p),
      disc = (R: number, d: number) =>
        Array.from({ length: 18 }, (_, i) => q(-0.31 + Math.cos((i * Math.PI) / 9) * R, 3.1 + Math.sin((i * Math.PI) / 9) * R, d)),
      patch = (u0: number, v0: number, u1: number, v1: number, d: number, p: Paint) =>
        put([q(u0, v0, d), q(u1, v0, d), q(u1, v1, d), q(u0, v1, d)], p)
    put(disc(0.21, 0.024), GREEN_H)
    put(disc(0.18, 0.027), YELLOW_H)
    for (const [u0, v0, u1, v1] of [
      [-0.39, 3, -0.355, 3.2],
      [-0.265, 3, -0.23, 3.2],
      [-0.355, 3.085, -0.265, 3.118],
    ])
      patch(u0, v0, u1, v1, 0.03, GREEN_H)
    patch(-0.54, 2.76, -0.08, 2.83, 0.024, { mat: 'paint', tint: '#b8322f' })
    for (const v of [2.66, 2.58, 2.5]) patch(-0.52, v, -0.16 - (v % 0.1), v + 0.03, 0.024, { mat: 'paint', tint: '#6d7274' })
  }
  lathe(
    m,
    [at[0], at[1], at[2] + 0.72],
    [
      [0.14, 0],
      [0.18, 0.05],
      [0.2, 0.62],
      [0.17, 0.66],
      [0.15, 0.6],
    ],
    12,
    { mat: 'paint', tint: '#4b5760' },
  )
}
/** The stop's column: clock, H, and the board with the next buses as rows of orange dots. */
function column(out: Part, at: V3, n: V2, fine: boolean) {
  const { m, hit } = out,
    f = side([at[0], at[1]], [at[0] - n[1], at[1] + n[0]], at[2])
  f.block(m, -0.36, 0, 0.36, 3.5, -0.14, 0.14, { mat: 'paint', tint: '#a9adab' })
  f.panel(m, 0.36, 0, -0.36, 3.5, -0.14, { mat: 'paint', tint: '#a9adab' })
  box(hit, at, 0.75, 0.4, 3)
  if (!fine) return
  f.panel(m, -0.3, 1.45, 0.3, 2.35, 0.145, { mat: 'lacquer', tint: '#191a1a' })
  for (let i = 0; i < 7; i++)
    for (const [u0, u1] of [
      [-0.26, -0.18],
      [-0.13, 0.08 + 0.04 * (i % 3)],
      [0.2, 0.26],
    ])
      f.panel(m, u0, 1.53 + i * 0.11, u1, 1.58 + i * 0.11, 0.15, { mat: 'glow', tint: '#d9772a' })
  const disc = (v: number, R: number, d: number, p: Paint) =>
    m.face(
      Array.from({ length: 20 }, (_, i) => f.at(Math.cos((i * Math.PI) / 10) * R, v + Math.sin((i * Math.PI) / 10) * R, d)),
      p,
    )
  disc(3.2, 0.22, 0.145, { mat: 'paint', tint: '#f0f0ec' })
  tube(m, [f.at(0, 3.2, 0.15), f.at(0.05, 3.36, 0.15)], 0.008, 4, DARKSTEEL)
  tube(m, [f.at(0, 3.2, 0.15), f.at(-0.1, 3.16, 0.15)], 0.01, 4, DARKSTEEL)
  disc(2.68, 0.19, 0.145, { mat: 'paint', tint: '#1f7a45' })
  disc(2.68, 0.16, 0.148, { mat: 'paint', tint: '#e8c52c' })
  out.signs.push({ text: 'H', kind: 'letters', at: f.at(0, 2.68, 0.155), bearing: looks(f.n), w: 0.2, h: 0.22, fg: '#1f7a45' })
}
/** A red and white beacon at the head of an island. */
function beacon(m: Mesh, at: V3, n: V2) {
  const f = side([at[0], at[1]], [at[0] - n[1], at[1] + n[0]], at[2])
  f.block(m, -0.13, 0.15, 0.13, 1.05, -0.03, 0.03, { mat: 'paint', tint: '#e9e9e5' })
  for (let i = 0; i < 4; i++)
    m.face(
      [
        f.at(-0.13, 0.15 + i * 0.22, 0.034),
        f.at(0.13, 0.28 + i * 0.22, 0.034),
        f.at(0.13, 0.39 + i * 0.22, 0.034),
        f.at(-0.13, 0.26 + i * 0.22, 0.034),
      ],
      { mat: 'paint', tint: '#c02b2b' },
    )
}

export default landmark({
  title: 'Masts, gantries, shelters and signs of Einsteinstraße and the ring',
  sources: [
    'https://www.mapillary.com/app/?pKey=1456521155639581',
    'https://www.mapillary.com/app/?pKey=1852805891941240',
    'https://www.mapillary.com/app/?pKey=601888434398336',
    'Geobasis NRW: DOP10, DGM1',
  ],
  at: [0, 0],
  bearing: 180,
  z: 0,
  build({ fine }) {
    const out = new Part(),
      { m } = out,
      r: Random = random('street'),
      dir = (deg: number): V2 => [Math.sin((deg * Math.PI) / 180), Math.cos((deg * Math.PI) / 180)]
    // ---- gantries
    gantry(
      out,
      [187.2, 168.1, 62.48],
      [173.2, 169.8, 62.83],
      68.7,
      [
        { u: 2.62, v: -0.44, w: 2.95, h: 0.5, text: '←      Centrum', bg: WHITE },
        { u: 5.66, v: -0.34, w: 2.8, h: 0.52, text: '↑    1   43', bg: BLUE, fg: '#f2f4f5' },
        { u: 8.75, v: -0.3, w: 2.85, h: 0.48, text: '↑    ZOO', bg: WHITE },
        { u: 11.77, v: 0.74, w: 2.78, h: 0.52, text: 'Coesfeld      →', bg: YELLOW },
        { u: 11.77, v: 0.28, w: 2.78, h: 0.42, text: 'MS-Gievenbeck  →', bg: WHITE },
        { u: 11.77, v: -0.14, w: 2.78, h: 0.38, text: 'Uniklinik   →', bg: WHITE },
        { u: 11.77, v: -0.66, w: 2.78, h: 0.48, text: 'Hautklinik     →', bg: WHITE },
      ],
      fine,
    )
    gantry(
      out,
      [65.6, 57.6, 64.9],
      [65.4, 74.5, 64.6],
      71,
      [
        { u: 8.2, v: 0.72, w: 2.6, h: 0.5, text: '↑  Coesfeld', bg: YELLOW },
        { u: 8.2, v: 0.2, w: 2.6, h: 0.48, text: '↑  MS-Roxel', bg: YELLOW },
        { u: 8.2, v: -0.32, w: 2.6, h: 0.48, text: '↑  MS-Gievenbeck', bg: WHITE },
        { u: 8.2, v: -0.84, w: 2.6, h: 0.48, text: '↑  Hautklinik', bg: WHITE },
        { u: 11.6, v: -0.34, w: 3.2, h: 0.5, text: '↱  Naturwiss. Zentrum', bg: WHITE },
      ],
      fine,
    )
    gantry(
      out,
      [83.5, 62.3, 64.9],
      [85.6, 47.1, 64.65],
      71,
      [
        { u: 11.4, v: -0.34, w: 2.8, h: 0.5, text: '↱  Uniklinik', bg: WHITE },
        { u: 7.6, v: -0.34, w: 2.8, h: 0.5, text: '↑  Centrum', bg: WHITE },
        { u: 4, v: -0.36, w: 2.9, h: 0.54, text: '↰  1   43', bg: BLUE, fg: '#f2f4f5' },
      ],
      fine,
    )
    if (fine) {
      const f = side([187.2, 168.1], [186.2, 168.22], 62.48)
      for (const [v, h] of [
        [1.72, 0.44],
        [2.18, 0.44],
        [2.64, 0.6],
      ])
        f.block(m, -0.24, v, 0.24, v + h, 0.13, 0.16, { mat: 'paint', tint: '#dfe1de' })
      const disc = (k: number, d: number) =>
        Array.from({ length: 16 }, (_, i) => f.at(Math.cos((i * Math.PI) / 8) * k, 2.96 + Math.sin((i * Math.PI) / 8) * k, d))
      m.face(disc(0.19, 0.165), { mat: 'paint', tint: '#b92c2c' })
      m.face(disc(0.14, 0.168), { mat: 'paint', tint: '#eceeeb' })
      for (const [text, v] of [
        ['frei', 2.38],
        ['1000 m', 1.92],
      ] as const)
        out.signs.push({ text, kind: 'letters', at: f.at(0, v, 0.17), bearing: looks(f.n), w: 0.34, h: 0.16, fg: '#26292a' })
    }
    // ---- lights on curved masts. The crossing shows green to the ring
    mast(out, [193.9, 66.6, 63.05], [188.1, 64.9], dir(180), 2, fine, [0.45])
    mast(out, [180.6, 110.6, 63.25], [176.2, 109.4], dir(8), 2, fine)
    mast(out, [152.4, 79.2, 64], [150.4, 75.4], dir(255), 0, fine)
    mast(out, [200.9, 91.6, 62.9], [199.4, 97.2], dir(74), 0, fine)
    // ---- lamps
    for (const [x, y, z, b] of [
      [21, 57.2, 65.0, 2],
      [47.7, 56.9, 64.95, 1],
      [74.8, 60.2, 64.9, -14],
      [99.7, 65.7, 64.75, -12],
      [126.2, 71.9, 64.45, -13],
      [143.4, 76.2, 64.3, -15],
      [175, 8, 63.37, 90],
      [175, 30, 63.55, 90],
      [174.9, 52, 63.65, 90],
      [182.8, 123, 63.4, 97],
      [184.9, 146, 63.02, 99],
      [188.4, 173.5, 62.52, 98],
      [190.3, 199, 62.35, 97],
      [220.8, 97, 62.72, -14],
    ])
      lamp(out, [x, y, z], dir(b), 2, fine)
    // one head, over Domagkstraße from its east side
    for (const [x, y, z] of [
      [124.9, 132.2, 58.95],
      [125.6, 157, 59.05],
      [126.9, 191, 59.35],
      [128.6, 224, 59.75],
    ])
      lamp(out, [x, y, z], dir(275), 1, fine, 7.5)
    // ---- shelters
    shelter(out, [95.2, 77.45, 64.6], dir(169), 3.75, 1.2, fine)
    shelter(out, [72.9, 74.5, 64.6], dir(176), 3.75, 1.2, fine)
    shelter(out, [54, 43.1, 64.72], dir(0), 3.75, 1.2, fine)
    shelter(out, [169.2, 180.9, 62.82], dir(98), 3.75, 1.2, fine)
    column(out, [84.6, 75.7, 64.56], dir(82), fine)
    // ---- signs. Crossing for people on foot, on both sides of the stripes
    const cross: Plate[] = [['cross', BLUE, 0.62]]
    post(out, [113.2, 120.4, 58.83], dir(182), cross, fine)
    post(out, [123.7, 125.4, 58.95], dir(2), cross, fine)
    post(out, [124.05, 109.2, 58.7], dir(185), [['house', BLUE, 1.05, 'P']], fine, 2.2)
    post(out, [123.3, 99.2, 58.65], dir(185), [['disc', '#c02b2b', 0.6, undefined, BLUE]], fine)
    post(out, [113.1, 133.5, 58.9], dir(2), [['disc', '#c02b2b', 0.6, undefined, BLUE]], fine)
    post(
      out,
      [167.3, 112.5, 63.55],
      dir(8),
      [
        ['diamond', '#f1f1ed', 0.75, undefined, '#e3b322'],
        ['square', '#e3b322', 0.4, '54'],
      ],
      fine,
    )
    post(out, [170.4, 148, 63.2], dir(8), [['up', '#c02b2b', 0.85, undefined, '#f1f1ed']], fine)
    post(out, [192.3, 52, 63.2], dir(180), [['diamond', '#f1f1ed', 0.75, undefined, '#e3b322']], fine)
    // the eastern arm of the crossing: give way, a stop sign and a board with arrows on the island
    post(out, [216.2, 112.9, 62.35], dir(92), [['down', '#c02b2b', 0.9, undefined, '#f1f1ed']], fine, 2.3)
    post(out, [207.2, 106.2, 62.62], dir(92), [['stop', '#b3262a', 0.62, 'STOP']], fine, 2.1)
    post(out, [211.2, 106, 62.42], dir(100), [['square', '#f1f1ed', 0.5]], fine, 0.45)
    stop(out, [173.4, 177.8, 62.85], dir(8), fine)
    stop(out, [90.3, 77.4, 64.56], dir(82), fine)
    stop(out, [59.5, 44.4, 64.72], dir(262), fine)
    stop(out, [198.4, 169, 62.75], dir(188), fine)
    post(out, [124.2, 45.5, 58.9], dir(185), [['disc', '#c02b2b', 0.6, '30', '#f1f1ed']], fine)
    for (const [x, y, z, b] of [
      [174.9, 59.6, 63.55, 180],
      [165.4, 82.5, 63.55, 80],
      [182.1, 101.4, 63.3, 190],
      [198, 90.6, 62.95, 255],
    ])
      if (fine) beacon(m, [x, y, z], dir(b))
    // ---- the edge of the path above the Mensa's garden: old railing with weeds at its foot, board, totem and the heap of ivy
    const edge: V3[][] = [
      [
        [41.2, 80.35, 64.68],
        [50.2, 80.45, 64.66],
      ],
      [
        [57.1, 80.85, 64.6],
        [68, 81.5, 64.62],
        [78.9, 82.6, 64.54],
      ],
    ]
    for (const way of edge)
      for (let i = 0; i + 1 < way.length; i++) {
        const [a, b] = [way[i], way[i + 1]]
        bars(m, a, b, fine)
        box(
          m,
          [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, a[2] - 0.7],
          far([a[0], a[1]], [b[0], b[1]]),
          0.28,
          0.73,
          Math.atan2(b[1] - a[1], b[0] - a[0]),
          { mat: 'plaster', tint: '#8a8b86' },
        )
        barrier(out.hit, [a[0], a[1]], [b[0], b[1]], 63.9, 65.8)
        if (fine) ivy(m, [a[0], a[1] - 0.2, a[2]], [b[0], b[1] - 0.2, b[2]], 0.62, r)
      }
    ivyHeap(m, [77.3, 86.2, 63.6], 1.15, 2.7, r, fine)
    if (fine) {
      // the board says where bicycles may stand: a plan in blue and white on one post
      const f = side([71.55, 82.3], [71.95, 83.55], 64.2)
      tube(
        m,
        [
          [71.8, 82.9, 64.2],
          [71.8, 82.9, 66.6],
        ],
        0.05,
        8,
        STEEL,
      )
      for (const [d, back] of [
        [0.07, false],
        [-0.07, true],
      ] as const) {
        const q = (u0: number, v0: number, u1: number, v1: number, e = 0): V3[] => {
          const p = [
            f.at(u0, v0, d + (back ? -e : e)),
            f.at(u1, v0, d + (back ? -e : e)),
            f.at(u1, v1, d + (back ? -e : e)),
            f.at(u0, v1, d + (back ? -e : e)),
          ]
          return back ? p.reverse() : p
        }
        m.face(q(-0.15, 2.05, 1.35, 2.85), { mat: 'paint', tint: '#dfe4e6' })
        for (const [a, b, c, e] of [
          [0, 2.7, 1.2, 2.78],
          [0.1, 2.15, 0.45, 2.35],
          [0.55, 2.2, 0.8, 2.55],
          [0.9, 2.3, 1.2, 2.45],
          [0.1, 2.42, 0.5, 2.48],
          [0.6, 2.62, 1.1, 2.65],
        ])
          m.face(q(a, b, c, e, 0.006), { mat: 'paint', tint: '#4a77ad' })
      }
      // the café's totem leans a little, white with dark letters (the name is invented)
      const g = side([74.3, 82.95], [74.95, 84.4], 64)
      g.block(m, 0, 0, 1.6, 3, -0.08, 0.08, { mat: 'paint', tint: '#dcdedb' })
      for (const [word, v, h] of [
        ['café', 2.2, 0.42],
        ['am ring', 1.7, 0.3],
      ] as const)
        out.signs.push({ text: word, kind: 'letters', at: g.at(0.8, v, 0.1), bearing: looks(g.n), w: 1.15, h, fg: '#39424a' })
      box(out.hit, g.at(0.8, 0, 0), 1.6, 0.4, 3, Math.atan2(g.t[1], g.t[0]))
      // a few bicycles lean on the railing of the bridge
      const lean = bicycles(3, 19, 2)
      for (const [i, [x, y, turn]] of [
        [94.2, 84.7, 0.2],
        [100.9, 86.1, 3.34],
        [102.9, 86.6, 0.24],
      ].entries())
        out.put(lean[i], [x, y, 64.62], turn)
    }
    // ---- trees on the bridge and its ramps
    const green = ['#8fa94e', '#9fb95a', '#84a047', '#aabf62', '#96a850']
    const maples = [streetTree(8.5, 2.5, 1, fine, green), streetTree(7.6, 2.2, 2, fine, green)]
    for (const t of maples) box(t.hit, [0, 0, 0], 0.4, 0.4, 2.4)
    for (const [i, [x, y, z]] of [
      [103.6, 81.1, 64.55],
      [94.3, 80.1, 64.55],
      [97.8, 65.3, 64.75],
      [105.1, 67, 64.7],
      [126.9, 55.6, 64.3],
      [128.9, 86.2, 64.35],
    ].entries())
      out.put(maples[i % 2], [x, y, z], i * 1.9)
    // ---- markings on the ground. They are worn, each a little differently. The engine draws surveyed markings a little nearer than they are,
    // so the strips that hide the wrong ones lie five centimetres up: then none of them shines through from twenty metres away
    if (fine) {
      const at = (q: readonly number[], i: number, up: number): V3 => [q[i] / 100, q[i + 1] / 100, 58 + q[i + 2] / 1000 + up]
      for (const q of STRIPS) {
        const [mat, tint] = SURFACES[q[0]].split(' '),
          white = mat === 'white',
          p: V3[] = []
        for (let i = 2; i < q.length; i += 3) p.push(at(q, i, white ? 0.062 : 0.052))
        ribbon(
          m,
          p,
          q[1] / 100,
          white ? { mat: 'plain', tint: '#dddcd5', k: r.range(0.86, 1) } : { mat: mat as MatName, tint: tint || undefined, k: 0.97 },
        )
      }
      for (const q of HEADS) {
        const p = [0, 3, 6].map(i => at(q, i, 0.062)),
          up = (p[1][0] - p[0][0]) * (p[2][1] - p[0][1]) - (p[1][1] - p[0][1]) * (p[2][0] - p[0][0]) > 0
        m.face(up ? p : p.reverse(), { mat: 'plain', tint: '#dddcd5', k: r.range(0.88, 1) })
      }
    }
    return out
  },
})
