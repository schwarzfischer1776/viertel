// What the kit cannot lay by itself on the streets of this block: old dark kerbs with two rows of setts before them, and the iron covers in the road.
import { Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, mitres, random, tube } from '../../../../../kit/shapes.ts'
import { ground } from './plans.ts'
import { KERBS } from './kerbs.ts'

/** From s metres along Hittorfstraße and t metres across it, to the north-east, to metres in the block. */
export const on = (s: number, t: number): V2 => [187.74 - 0.5263 * s + 0.8503 * t, 0.8503 * s + 0.5263 * t]

const IRON: Paint = { mat: 'metal', tint: '#4a4744' },
  FRONT = '#4e4a45',
  TOP = '#59554f',
  SETTS = ['#4c4843', '#57514a', '#443f3b', '#5f5850', '#504a45']
const LITTER: Paint = { mat: 'forest', tint: '#56493a' },
  TURF: Paint = { mat: 'grass' }
/** The stretches without a kerb: the wooded side of Rottendorffweg, and Am Schlossgarten along the park. */
const MIDDLE: readonly V2[] = [[222, 104], [211, 120], [199, 140], [190.5, 160], [184.5, 180], [181, 200], [178.5, 220], [176, 233]] // prettier-ignore
const park = ([x, y]: V3) => {
  const i = MIDDLE.findIndex((q, k) => k + 1 < MIDDLE.length && y >= q[1] && y < MIDDLE[k + 1][1])
  if (i < 0) return null
  const [a, b] = [MIDDLE[i], MIDDLE[i + 1]]
  return x > a[0] + ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) ? TURF : null
}
/** What covers the edge of a road, told by where its line begins and ends; null where there is a kerb. */
const bank = (a: { x: number; y: number }, b: { x: number; y: number }): ((p: V3) => Paint | null) | null =>
  Math.abs(a.x - 131) < 2 && a.y < 3 && b.y > 245 ? () => LITTER : a.x > 245 && a.y > 55 ? park : null
/** The kit's kerbs are of pale concrete. Here they are grey stone that has gone dark, about a metre long each, so one a finger's breadth larger lies
 *  over every piece. The gutter before it is two rows of dark setts, stone by stone. */
export function kerbs(out: Part) {
  const m = out.m,
    q = random('kerb 404_5757_a4')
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
    const own = bank(p[1], p[p.length - 2])
    for (let s = 0; s < L - 0.05;) {
      if (own?.(at(s, 0, 0))) {
        s += 0.5
        continue
      }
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
    // the joints of the gutter, and its stones on them
    for (let s = 0; s < L - 0.05;) {
      const e = Math.min(L, s + 2)
      if (own?.(at(s, 0, 0))) {
        s = e
        continue
      }
      m.paint({ mat: 'soil', tint: '#2f2b27' })
      strip(s, e, [-0.375, 0.008, true], [-0.34, 0.017, true])
      strip(s, e, [-0.34, 0.017, true], [-0.02, 0.019, true])
      s = e
    }
    // where nobody laid a kerb, what lies under the trees or the turf runs out over the edge of the road
    if (own) {
      const ragged = Array.from({ length: Math.ceil(L / 0.5) + 1 }, () => q())
      for (let i = 0; i + 1 < ragged.length; i++) {
        const [s, e] = [i * 0.5, Math.min(L, (i + 1) * 0.5)],
          cover = own(at(s, 0, 0))
        if (!cover) continue
        m.paint(cover)
        const edge = (k: number): (readonly [number, number, boolean?])[] => [[-0.38 - ragged[k] * 0.16, 0.004, true], [-0.2, 0.05 + ragged[k] * 0.02, true], [0, 0.012], [0.19, 0.014], [0.3, -0.006]] // prettier-ignore
        const [a, b] = [edge(i), edge(i + 1)]
        for (let j = 0; j + 1 < a.length; j++) m.face([at(s, ...a[j]), at(s, ...a[j + 1]), at(e, ...b[j + 1]), at(e, ...b[j])])
      }
    }
    for (const [r, d] of [-0.335, -0.18].entries())
      for (let s = r * 0.09; s < L - 0.1;) {
        if (own?.(at(s, 0, 0))) {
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

/** The parking bays north of the bend: old setts a hand wide, laid by hand, so smaller stones than the kit has for the ground. */
export function bays(out: Part) {
  const west: V2[] = [[86.75, 201.2], [87.05, 205], [87.6, 210], [88.1, 215], [88.55, 220], [89, 225], [89.5, 230], [90.15, 235], [90.8, 240], [91.45, 245], [92.3, 249.4]], // prettier-ignore
    east: V2[] = [[89.45, 201], [89.8, 205], [90.25, 210], [90.85, 215], [91.25, 220], [91.55, 225], [92.05, 230], [92.9, 235], [93.45, 240], [94.1, 245], [94.7, 249.4]], // prettier-ignore
    mix = (a: V2, b: V2, k: number): V2 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k],
    up = ([x, y]: V2): V3 => [x, y, ground(x, y) - 0.046]
  for (let i = 0; i + 1 < west.length; i++)
    for (let j = 0; j < 4; j++)
      for (let k = 0; k < 2; k++) {
        const p = (a: number, b: number) => mix(mix(west[i], west[i + 1], a / 4), mix(east[i], east[i + 1], a / 4), b / 2),
          q = [p(j, k), p(j, k + 1), p(j + 1, k + 1), p(j + 1, k)],
          [, y] = p(j + 0.5, k + 0.5)
        // not over the pits with the birch and the bicycles
        if (y > 209.3 && y < 219.5) continue
        out.m.face(q.map(up), { mat: 'sett-small', tint: '#57534e' }) // prettier-ignore
      }
  // three rows of stones between them and the asphalt
  const r = random('bays'),
    off = mitres(west, false)
  for (let i = 0; i + 1 < west.length; i++) {
    const L = Math.hypot(west[i + 1][0] - west[i][0], west[i + 1][1] - west[i][1]),
      n = Math.round(L / 0.19),
      on = (k: number, d: number): V3 => { const c = mix(west[i], west[i + 1], k), o = mix(off[i], off[i + 1], k); return up([c[0] + o[0] * d, c[1] + o[1] * d]) } // prettier-ignore
    out.m.face(
      [on(0, -0.5), on(0, 0.05), on(1, 0.05), on(1, -0.5)].map(([x, y, z]): V3 => [x, y, z + 0.004]),
      { mat: 'soil', tint: '#2f2b27' },
    )
    for (let j = 0; j < 3; j++)
      for (let k = 0; k < n; k++) {
        const d = -0.49 + j * 0.17,
          h = 0.01 + r() * 0.004,
          [a, b] = [(k + 0.05) / n, (k + 0.95) / n]
        out.m.face([on(a, d), on(a, d + 0.155), on(b, d + 0.155), on(b, d)].map(([x, y, z]): V3 => [x, y, z + h]), { mat: 'stone', tint: ['#4f4542', '#5a4b46', '#4a4643', '#605450'][Math.floor(r() * 4)] }) // prettier-ignore
      }
  }
}
/** A flat iron grate at the edge of the red lane, its bars across the flow. */
export function grate(): Part {
  const p = new Part(),
    [W, D] = [0.5, 0.34]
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
