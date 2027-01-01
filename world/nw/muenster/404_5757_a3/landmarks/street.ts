// What the kit cannot lay by itself on the streets of this block: old dark kerbs with two rows of setts before them, and the iron covers in the road.
import { Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, mitres, random, tube } from '../../../../../kit/shapes.ts'
import { ground } from './plans.ts'
import { KERBS } from './kerbs.ts'

/** From s metres along Hittorfstraße and t metres across it, to the north-east, to metres in the block. s counts from the border to 404_5757_a4, so it
 *  is negative here: -122 at the mouth into Hüfferstraße. The neighbour measures the same way. */
export const on = (s: number, t: number): V2 => [187.74 - 0.5263 * s + 0.8503 * t, 250 + 0.8503 * s + 0.5263 * t]

const IRON: Paint = { mat: 'metal', tint: '#4a4744' },
  FRONT = '#4e4a45',
  TOP = '#59554f',
  SETTS = ['#4c4843', '#57514a', '#443f3b', '#5f5850', '#504a45']
/** Along Hittorfstraße the gutter is a smooth band of concrete a hand and a half wide; everywhere else it is two rows of setts. */
const smooth = ([x, y]: V3) => {
  const [a, b] = [x - 187.74, y - 250],
    [s, t] = [-0.5263 * a + 0.8503 * b, 0.8503 * a + 0.5263 * b]
  return s > -119 && Math.abs(t) < 6
}
/** The kit's kerbs are of pale concrete. Here they are grey stone that has gone dark, about a metre long each, so one a finger's breadth larger lies
 *  over every piece. The gutter before it is two rows of dark setts, stone by stone. */
export function kerbs(out: Part) {
  const m = out.m,
    q = random('kerb 404_5757_a3')
  for (const text of KERBS) {
    const p = text
        .split(',')
        .map(w => w.split(' ').map(Number))
        .map(([x, y, z, h]) => ({ x: x / 100, y: y / 100, z: 60 + z / 1000, h: h / 1000 })),
      off = mitres(
        p.map((e): V2 => [e.x, e.y]),
        false,
      ),
      far = [0]
    for (let i = 1; i < p.length; i++) far.push(far[i - 1] + Math.hypot(p[i].x - p[i - 1].x, p[i].y - p[i - 1].y))
    const L = far[far.length - 1]
    let k = 0
    /** At `s` metres along the line, `d` metres from it towards the pavement and `up` over the top of the kit's stone. */
    const at = (s: number, d: number, up: number, low = false): V3 => {
      while (k > 0 && far[k] > s) k--
      while (k + 2 < p.length && far[k + 1] < s) k++
      const u = Math.min(1, Math.max(0, (s - far[k]) / (far[k + 1] - far[k] || 1))),
        mix = (a: number, b: number) => a + (b - a) * u,
        [a, b, o, n] = [p[k], p[k + 1], off[k], off[k + 1]]
      return [mix(a.x, b.x) + mix(o[0], n[0]) * d, mix(a.y, b.y) + mix(o[1], n[1]) * d, mix(a.z, b.z) + up - (low ? mix(a.h, b.h) : 0)]
    }
    const strip = (s0: number, s1: number, a: readonly [number, number, boolean?], b: readonly [number, number, boolean?]) =>
      m.face([at(s0, ...a), at(s0, ...b), at(s1, ...b), at(s1, ...a)])
    for (let s = 0; s < L - 0.05;) {
      const e = Math.min(L, s + 0.94 + q() * 0.12),
        [a, b] = [s + 0.004, e - 0.004],
        g = 0.88 + q() * 0.24
      m.paint({ mat: 'concrete', tint: FRONT, k: g })
      strip(a, b, [-0.026, 0, true], [-0.024, -0.012])
      m.paint({ mat: 'concrete', tint: TOP, k: g })
      strip(a, b, [-0.024, -0.012], [-0.008, 0.009])
      strip(a, b, [-0.008, 0.009], [0.155, 0.009])
      strip(a, b, [0.155, 0.009], [0.162, -0.012])
      s = e
    }
    // the joints of the gutter, and its stones on them. Or the band, with a little of last year's leaves against the kerb
    for (let s = 0; s < L - 0.05;) {
      if (smooth(at(s, 0, 0))) {
        const e = Math.min(L, s + 1)
        m.paint({ mat: 'concrete', tint: '#5a5551', k: 0.9 + q() * 0.16 })
        strip(s + 0.003, e - 0.003, [-0.375, 0.008, true], [-0.345, 0.031, true])
        strip(s + 0.003, e - 0.003, [-0.345, 0.031, true], [-0.02, 0.031, true])
        if (q() < 0.45) {
          m.paint({ mat: 'forest', tint: '#4c3c2d' })
          const [a, b] = [s + q() * 0.3, s + 0.55 + q() * 0.6],
            [u, v] = [-0.05 - q() * 0.07, -0.05 - q() * 0.05]
          if (b < L) m.face([at(a, -0.022, 0.036, true), at(a, u, 0.033, true), at(b, v, 0.033, true), at(b, -0.022, 0.036, true)])
        }
        s = e
        continue
      }
      const e = Math.min(L, s + 2)
      m.paint({ mat: 'soil', tint: '#2f2b27' })
      strip(s, e, [-0.375, 0.008, true], [-0.34, 0.017, true])
      strip(s, e, [-0.34, 0.017, true], [-0.02, 0.019, true])
      s = e
    }
    for (const [r, d] of [-0.335, -0.18].entries())
      for (let s = r * 0.09; s < L - 0.1;) {
        if (smooth(at(s, 0, 0))) {
          s += 0.5
          continue
        }
        const e = Math.min(L, s + 0.15 + q() * 0.07),
          tint = SETTS[Math.floor(q() * SETTS.length)]
        m.paint({ mat: 'stone', tint, k: 0.9 + q() * 0.25 })
        strip(s + 0.007, e - 0.007, [d, 0.026 + q() * 0.004, true], [d + 0.14, 0.026 + q() * 0.004, true])
        s = e
      }
  }
}

/** A flat iron grating, its bars across the flow. */
export function grate(): Part {
  const p = new Part(),
    [W, D] = [0.5, 0.42]
  p.m.face([[-W / 2, -D / 2, 0.008], [W / 2, -D / 2, 0.008], [W / 2, D / 2, 0.008], [-W / 2, D / 2, 0.008]], { mat: 'metal', tint: '#121110' }) // prettier-ignore
  for (const y of [-D / 2 + 0.02, D / 2 - 0.02]) box(p.m, [0, y, 0], W, 0.04, 0.018, 0, IRON, true)
  for (let i = 0; i <= 8; i++) box(p.m, [-W / 2 + 0.02 + (i * (W - 0.04)) / 8, 0, 0], 0.03, D, 0.018, 0, IRON, true)
  return p
}
/** A bow of steel tube beside a street tree, to lean a bicycle on. */
export function hoop(): Part {
  const p = new Part(),
    R = 0.15,
    [W, H] = [0.3, 0.8],
    arc = (x: number, from: number): V3[] => Array.from({ length: 6 }, (_, i) => { const a = from + (i * Math.PI) / 10; return [x + Math.cos(a) * R, 0, H - R + Math.sin(a) * R] }) // prettier-ignore
  tube(p.m, [[W, 0, -0.2], ...arc(W - R, 0), ...arc(R - W, Math.PI / 2), [-W, 0, -0.2]], 0.024, 8, { mat: 'metal', tint: '#7f8586' }) // prettier-ignore
  box(p.hit, [0, 0, 0], 0.64, 0.08, 0.8)
  return p
}

/** Round iron covers in the road, each in its ring of concrete, with a pattern of raised bars. */
export function covers(out: Part, places: readonly V2[]) {
  const m = out.m
  for (const [x, y] of places) {
    const z = ground(x, y) - 0.06,
      ring = (r0: number, r1: number, up: number, p: Paint) => {
        m.paint(p)
        for (let i = 0; i < 24; i++) {
          const [a, b] = [(i * Math.PI) / 12, ((i + 1) * Math.PI) / 12],
            c = (r: number, w: number): V3 => [x + Math.cos(w) * r, y + Math.sin(w) * r, z + up]
          m.face(r0 ? [c(r0, a), c(r1, a), c(r1, b), c(r0, b)] : [c(0, a), c(r1, a), c(r1, b)])
        }
      }
    ring(0.31, 0.375, 0.012, { mat: 'metal', tint: '#5d5954' })
    ring(0, 0.31, 0.01, { mat: 'concrete', tint: '#4d4a46' })
    m.paint(IRON)
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6,
        [c, s] = [Math.cos(a), Math.sin(a)],
        f = (u: number, v: number): V3 => [x + c * u - s * v, y + s * u + c * v, z + 0.016]
      m.face([f(0.17, -0.022), f(0.285, -0.03), f(0.285, 0.03), f(0.17, 0.022)])
    }
  }
}
