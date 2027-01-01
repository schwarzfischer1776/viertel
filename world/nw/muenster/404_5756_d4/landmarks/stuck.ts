// What plasterers made for the houses of 1900 to 1910: mouldings that run round bays, fluted pilasters, scrolls, shells, oval frames.
import { holeOf, stoneWindow, type Opening, type StoneWindow } from '../../../../../kit/classical.ts'
import { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2 } from '../../../../../kit/mesh.ts'
import { Face, sweep, tube } from '../../../../../kit/shapes.ts'
import type { P3 } from './fronts.ts'

/** A moulding along a line on the ground plan of a front, (u, d) from left to right. The profile lists [out of the wall, height above v]. */
export function trim(out: Part, f: Face, path: readonly V2[], v: number, profile: readonly V2[], p: Paint, fine: boolean) {
  const q = path.map(([u, d]): V2 => {
      const [x, y] = f.at(u, 0, d)
      return [x, y]
    }),
    far: V2[] = [profile[0], profile.reduce((a, b) => (b[0] > a[0] ? b : a)), profile[profile.length - 1]]
  sweep(out.m, q, fine ? profile : far, f.o[2] + v, p, false, fine)
}
/** Profiles, from below to above. */
export const LEDGE: readonly V2[] = [
    [0, 0],
    [0.04, 0.02],
    [0.07, 0.07],
    [0.13, 0.1],
    [0.13, 0.17],
    [0, 0.2],
  ],
  CORNICE: readonly V2[] = [
    [0, 0],
    [0.05, 0.02],
    [0.07, 0.1],
    [0.16, 0.18],
    [0.2, 0.2],
    [0.3, 0.3],
    [0.38, 0.33],
    [0.4, 0.43],
    [0, 0.47],
  ],
  BEAD: readonly V2[] = [
    [0, 0],
    [0.05, 0.01],
    [0.05, 0.07],
    [0, 0.08],
  ]
/** Part of a circle in the ground plan between u0 and u1, `s` deep in the middle. */
export function bow(u0: number, u1: number, s: number, n: number): V2[] {
  const h = (u1 - u0) / 2,
    R = (h * h + s * s) / (2 * s),
    a = Math.asin(h / R)
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = -a + (2 * a * i) / n
    return [(u0 + u1) / 2 + Math.sin(t) * R, Math.cos(t) * R - (R - s)]
  })
}
/** The sheet between two points of a front's ground plan. */
export function facet(f: Face, a: V2, b: V2) {
  const [p, q] = [f.at(a[0], 0, a[1]), f.at(b[0], 0, b[1])],
    L = Math.hypot(q[0] - p[0], q[1] - p[1])
  return { L, f: new Face(p, [(q[1] - p[1]) / L, -(q[0] - p[0]) / L, 0]) }
}
/** A window under an arch, `arch` its rise. */
export function arched(o: StoneWindow & { w: number; h: number; arch: number }, fine: boolean) {
  const part = stoneWindow(o, fine),
    ring = holeOf(o.w, o.h, o.arch)
  return (u: number, v: number): Opening => ({ u, v, part, ring })
}
/** A pilaster with `n` flutes. */
export function fluted(m: Mesh, f: Face, u0: number, u1: number, v0: number, v1: number, d: number, p: Paint, n = 3) {
  const e = (u1 - u0) * 0.16,
    w = (u1 - u0 - 2 * e) / (2 * n - 1)
  f.block(m, u0, v0, u1, v1, 0, d * 0.55, p)
  for (const [a, b] of [
    [u0, u0 + e],
    [u1 - e, u1],
  ])
    f.block(m, a, v0, b, v1, d * 0.55, d)
  for (let i = 1; i < 2 * n - 1; i += 2) f.block(m, u0 + e + i * w, v0 + 0.12, u0 + e + (i + 1) * w, v1 - 0.12, d * 0.55, d)
  for (const [a, b] of [
    [v0, v0 + 0.12],
    [v1 - 0.12, v1],
  ])
    f.block(m, u0 + e, a, u1 - e, b, d * 0.55, d)
}
/** A strip with sunk joints. */
export function jointed(m: Mesh, f: Face, u0: number, u1: number, v0: number, v1: number, d: number, p: Paint, step = 0.42, joint = 0.03) {
  const n = Math.max(1, Math.round((v1 - v0) / step)),
    s = (v1 - v0) / n
  f.block(m, u0 + 0.02, v0, u1 - 0.02, v1, 0, d - 0.025, p)
  for (let i = 0; i < n; i++) f.block(m, u0, v0 + i * s + joint / 2, u1, v0 + (i + 1) * s - joint / 2, 0, d)
}
/** A scroll on the shoulder of a gable: a round slab with a spiral on it. `turn`: 1 winds to the right. */
export function scroll(m: Mesh, f: Face, u: number, v: number, r: number, d0: number, d1: number, p: Paint, turn: 1 | -1, fine: boolean) {
  const n = fine ? 22 : 8,
    at = (i: number, d: number, k = 1) => f.at(u + Math.cos((i / n) * 6.2832) * r * k, v + Math.sin((i / n) * 6.2832) * r * k, d)
  m.paint(p)
  m.face(Array.from({ length: n }, (_, i) => at(i, d1)))
  for (let i = 0; i < n; i++) m.face([at(i, d1), at(i, d0), at(i + 1, d0), at(i + 1, d1)])
  m.face(Array.from({ length: n }, (_, i) => at(n - i, d0)))
  if (!fine) return
  const line = Array.from({ length: 34 }, (_, i) => {
    const t = i / 33,
      a = Math.PI / 2 + turn * t * 2.6 * 6.2832,
      k = r * (0.93 - 0.8 * t)
    return f.at(u + Math.cos(a) * k, v + Math.sin(a) * k, d1 + 0.008)
  })
  tube(m, line, r * 0.055, 5, p, true)
}
/** The shell that crowns a window: ribs that spread from its lower edge. */
export function shell(m: Mesh, f: Face, u: number, v: number, w: number, h: number, d: number, p: Paint) {
  const n = 9
  m.paint(p)
  for (let i = 0; i < n; i++) {
    const [a, b] = [Math.PI * (1 - i / n), Math.PI * (1 - (i + 1) / n)],
      c = (a + b) / 2,
      at = (t: number, k: number, q: number) => f.at(u + Math.cos(t) * (w / 2) * k, v + Math.sin(t) * h * k, q)
    m.face([at(a, 0.16, 0.02), at(c, 0.16, d * 0.5), at(c, 1, d), at(a, 0.94, 0.02)])
    m.face([at(c, 0.16, d * 0.5), at(b, 0.16, 0.02), at(b, 0.94, 0.02), at(c, 1, d)])
    m.face([at(a, 0.94, 0.02), at(c, 1, d), at(b, 0.94, 0.02)])
  }
}
/** A bracket: a block that swings forward towards the top. */
export function bracket(m: Mesh, f: Face, u: number, v0: number, v1: number, w: number, d: number, p: Paint) {
  m.paint(p)
  const n = 5,
    q = (i: number): V2 => {
      const t = i / n
      return [d * (0.12 + 0.88 * t * t * (3 - 2 * t)), v0 + (v1 - v0) * t]
    },
    [a, b] = [u - w / 2, u + w / 2]
  for (let i = 0; i < n; i++) {
    const [s, e] = [q(i), q(i + 1)]
    m.face([f.at(a, s[1], s[0]), f.at(b, s[1], s[0]), f.at(b, e[1], e[0]), f.at(a, e[1], e[0])])
    m.face([f.at(a, s[1], 0), f.at(a, s[1], s[0]), f.at(a, e[1], e[0]), f.at(a, e[1], 0)])
    m.face([f.at(b, s[1], s[0]), f.at(b, s[1], 0), f.at(b, e[1], 0), f.at(b, e[1], e[0])])
  }
  m.face([f.at(a, v0, 0), f.at(b, v0, 0), f.at(b, v0, d * 0.12), f.at(a, v0, d * 0.12)])
}
/** A flat ring round an oval opening, and the glass in it. */
export function oculus(
  out: Part,
  f: Face,
  u: number,
  v: number,
  w: number,
  h: number,
  e: number,
  d: number,
  p: Paint,
  fine: boolean,
  frame = '#e9e9e4',
) {
  const m = out.m,
    n = fine ? 20 : 10,
    at = (i: number, k: number, q: number) =>
      f.at(u + Math.cos((i / n) * 6.2832) * (w / 2 + k), v + Math.sin((i / n) * 6.2832) * (h / 2 + k), q)
  m.face(
    Array.from({ length: n }, (_, i) => at(i, 0, 0.004)),
    { mat: 'plain', tint: '#39434c' },
  )
  m.paint({ mat: 'paint', tint: frame })
  for (let i = 0; i < n; i++) m.face([at(i, -0.05, 0.02), at(i, 0, 0.02), at(i + 1, 0, 0.02), at(i + 1, -0.05, 0.02)])
  if (fine) {
    f.block(m, u - 0.018, v - h / 2 + 0.02, u + 0.018, v + h / 2 - 0.02, 0.004, 0.02)
    f.block(m, u - w / 2 + 0.02, v - 0.018, u + w / 2 - 0.02, v + 0.018, 0.004, 0.02)
  }
  if (!e) return
  m.paint(p)
  for (let i = 0; i < n; i++) {
    m.face([at(i, 0, d), at(i, e, d), at(i + 1, e, d), at(i + 1, 0, d)])
    m.face([at(i, e, d), at(i, e, 0), at(i + 1, e, 0), at(i + 1, e, d)])
    m.face([at(i, 0, 0), at(i, 0, d), at(i + 1, 0, d), at(i + 1, 0, 0)])
  }
}
/** Leaves that curl away from a middle to both sides, `w` wide and `h` high, drawn as rolls of plaster. */
export function curls(m: Mesh, f: Face, u: number, v: number, w: number, h: number, d: number, p: Paint) {
  for (const s of [-1, 1]) {
    for (const [x, y, r, t] of [
      [0.3, 0.1, 0.42, 1],
      [0.74, -0.12, 0.3, -1],
      [0.5, 0.62, 0.24, 1],
    ]) {
      // a small curl ends before it gets narrower than the roll it is made of
      const R = (r * h) / 2,
        thick = Math.max(0.009, R * 0.16),
        fit = Math.min(1, (1 - (1.7 * thick) / R) / 0.86),
        n = 20,
        line = Array.from({ length: n }, (_, i) => {
          const q = (i / (n - 1)) * fit,
            a = Math.PI * 1.5 + s * t * q * 1.7 * 6.2832,
            k = R * (1 - 0.86 * q)
          return f.at(u + s * x * (w / 2) + Math.cos(a) * k, v + (y * h) / 2 + Math.sin(a) * k, d * 0.5)
        })
      tube(m, line, thick, 5, p, true)
    }
    tube(
      m,
      [
        f.at(u, v - h * 0.45, d * 0.4),
        f.at(u + s * w * 0.14, v - h * 0.3, d * 0.6),
        f.at(u + s * w * 0.3, v - h * 0.36, d * 0.5),
        f.at(u + s * w * 0.48, v - h * 0.16, d * 0.3),
      ],
      h * 0.035,
      5,
      p,
      true,
    )
  }
}
/** The sheet `d` in front of another. */
export const lift = (f: Face, d: number) => new Face(f.at(0, 0, d), f.n, f.t)
/** A house whose roof has the same section from u0 to u1: pairs of depth and height from the front to the back. `cut`: where a gable takes the
 *  place of the eaves. */
export const section = (u0: number, u1: number, line: readonly V2[], cut?: readonly [number, number]): P3[][] =>
  line.slice(1).flatMap((b, i): P3[][] => {
    const a = line[i]
    if (cut && !i)
      return [
        [u0, cut[0]],
        [cut[1], u1],
      ].map(([p, q]): P3[] => [
        [p, a[0], a[1]],
        [q, a[0], a[1]],
        [q, b[0], b[1]],
        [p, b[0], b[1]],
      ])
    return [
      a[1] <= b[1] || i === 0
        ? [
            [u0, a[0], a[1]],
            [u1, a[0], a[1]],
            [u1, b[0], b[1]],
            [u0, b[0], b[1]],
          ]
        : [
            [u1, b[0], b[1]],
            [u0, b[0], b[1]],
            [u0, a[0], a[1]],
            [u1, a[0], a[1]],
          ],
    ]
  })
/** A hole of any outline, for panels that lie deeper than the wall. The corners run counter-clockwise as seen from the street. */
export const cutout = (ring: readonly V2[]): Opening => ({
  u: 0,
  v: 0,
  part: Object.assign(new Part(), { open: true }),
  ring: g => ring.map(q => g.at(q[0], q[1])),
})
/** The edges between a wall and a panel of any outline behind it. */
export function edges(m: Mesh, f: Face, ring: readonly V2[], deep: number, p: Paint, from = 0) {
  m.paint(p)
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length]
    m.face([f.at(a[0], a[1], from), f.at(b[0], b[1], from), f.at(b[0], b[1], -deep), f.at(a[0], a[1], -deep)])
  })
}
/** A dormer under a round arch on a steep slope: its middle u, outer width w, from v0 up to the crown v1. */
export function roundDormer(
  out: Part,
  f: Face,
  o: { u: number; w: number; v0: number; v1: number; back: (v: number) => number; front: Paint; cheek: Paint; frame?: string; e?: number },
  fine: boolean,
) {
  const { u, w, v0, v1, back } = o,
    m = out.m,
    r = w / 2,
    e = o.e ?? 0.2,
    d = back(v0),
    n = fine ? 12 : 6,
    ring: V2[] = [
      [u - r, v0],
      [u + r, v0],
      ...Array.from({ length: n + 1 }, (_, i): V2 => [u + Math.cos((i / n) * Math.PI) * r, v1 - r + Math.sin((i / n) * Math.PI) * r]),
    ],
    W = w - 2 * e,
    win = arched(
      {
        w: W,
        h: v1 - v0 - e - 0.12,
        arch: W / 2,
        surround: 0,
        sill: 0,
        trim: o.front,
        frame: o.frame ?? '#efeeea',
        sashes: 2,
        transom: 0.66,
        bars: [1, 1],
        deep: 0.1,
        room: 'home',
      },
      fine,
    )(u, v0 + 0.12),
    g = new Face(f.at(0, 0, d), f.n, f.t)
  m.face(
    ring.map(q => g.at(q[0], q[1])),
    o.front,
    fine ? [win.ring(g, win.u, win.v)] : [],
  )
  out.on(g, win.part, win.u, win.v)
  for (let i = 1; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length]
    m.face(
      [f.at(a[0], a[1], d), f.at(a[0], a[1], back(a[1]) - 0.05), f.at(b[0], b[1], back(b[1]) - 0.05), f.at(b[0], b[1], d)],
      i > 1 && i < ring.length - 1 ? { mat: 'metal', tint: '#5b5f61' } : o.cheek,
    )
  }
  if (!fine) return
  // a moulding round the arch, a sill of lead
  const band = (k0: number, k1: number, z: number) => {
    const at = (i: number, k: number, q: number) =>
      g.at(u + Math.cos((i / n) * Math.PI) * (r + k), v1 - r + Math.sin((i / n) * Math.PI) * (r + k), q)
    for (let i = 0; i < n; i++) {
      m.face([at(i, k0, z), at(i, k1, z), at(i + 1, k1, z), at(i + 1, k0, z)], o.front)
      m.face([at(i, k1, z), at(i, k1, -0.08), at(i + 1, k1, -0.08), at(i + 1, k1, z)])
      m.face([at(i, k0, 0), at(i, k0, z), at(i + 1, k0, z), at(i + 1, k0, 0)])
    }
  }
  band(-0.07, 0.03, 0.06)
  for (const s of [-1, 1])
    g.block(
      m,
      Math.min(u + s * (r - 0.07), u + s * (r + 0.03)),
      v0,
      Math.max(u + s * (r - 0.07), u + s * (r + 0.03)),
      v1 - r,
      0,
      0.06,
      o.front,
    )
  g.block(m, u - r - 0.06, v0 - 0.05, u + r + 0.06, v0 + 0.04, 0, 0.1, { mat: 'metal', tint: '#85898b' })
}
