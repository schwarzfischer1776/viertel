// What stands and lies on the streets of this block: dark kerbs, cycle symbols, iron covers, the two kinds of street lamp, posts, rails for bicycles and signs.
import { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, lathe, mitres, random, tube } from '../../../../../kit/shapes.ts'
import { ground, road } from './plans.ts'
import { crownAt, crownTop } from './street-crown.ts'
import { BEFORE, KERBS } from './street-data.ts'

const paint = (tint: string): Paint => ({ mat: 'paint', tint }),
  WHITE = paint('#cfd1cd'),
  BLACK = paint('#1b1d1e'),
  BLUE = paint('#17396e'),
  RED = paint('#6a141b'),
  BACK: Paint = { mat: 'metal', tint: '#8c9192' },
  STEEL = paint('#868d8c'),
  DARK = paint('#4c4f4e'),
  IRON: Paint = { mat: 'metal', tint: '#3f3c39' },
  LID = paint('#b8862b')

// ---- kerbs
/** Drives, where wheels keep the gutter clean: x, y, radius. */
const ENTRIES = [[30.7, 56.8, 6.3], [126.3, 72.3, 3.6], [123.6, 62.6, 2.2]] as const // prettier-ignore
/** The kit lays pale kerbs and two rows of setts before them. Here the stones have gone dark, about a metre long each, and the asphalt runs up to them. So a
 *  stone one finger larger lies over each, and a strip of what the road is made of over the setts, with the dirt that gathers there. */
export function kerbs(out: Part) {
  const m = out.m,
    q = random('kerb 404_5756_d4')
  for (const text of KERBS) {
    const [kind, rest] = text.split(':'),
      p = rest
        .split(',')
        .map(w => w.split(' ').map(Number))
        .map(([x, y, z, h]) => ({ x: x / 100, y: y / 100, z: 50 + z / 1000, h: h / 1000 })),
      off = mitres(
        p.map((e): V2 => [e.x, e.y]),
        false,
      ),
      far = [0]
    for (let i = 1; i < p.length; i++) far.push(far[i - 1] + Math.hypot(p[i].x - p[i - 1].x, p[i].y - p[i - 1].y))
    const L = far[far.length - 1],
      [mat, tint] = BEFORE[+kind].split(' '),
      before = (tint ? { mat, tint } : { mat: 'asphalt', tint: '#525150' }) as Paint,
      leafy = p[0].y > 120 && p[0].y > 0.64 * p[0].x + 88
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
    // a stone ends wherever the line turns, or the corner of the kit's kerb would look out from under it
    const turns = far.filter((_, i) => {
      if (!i || i === p.length - 1) return false
      const [a, b, c] = [p[i - 1], p[i], p[i + 1]]
      return Math.abs(Math.sin(Math.atan2(c.y - b.y, c.x - b.x) - Math.atan2(b.y - a.y, b.x - a.x))) > 0.035
    })
    const until = (s: number, e: number) => turns.find(t => t > s + 0.02 && t < e + 0.12) ?? Math.min(L, e)
    type E = readonly [number, number, boolean?]
    const strip = (s0: number, s1: number, a: E, b: E) => m.face([at(s0, ...a), at(s0, ...b), at(s1, ...b), at(s1, ...a)])
    // dark joints under the stones, or the pale ones of the kit would shine through
    for (let s = 0; s < L - 0.02;) {
      const e = until(s, s + 1.5)
      m.paint({ mat: 'soil', tint: '#2b2825' })
      strip(s, e, [-0.022, 0, true], [-0.02, -0.013])
      strip(s, e, [-0.02, -0.013], [-0.007, 0.005])
      strip(s, e, [-0.007, 0.005], [0.158, 0.005])
      s = e
    }
    for (let s = 0; s < L - 0.02;) {
      const e = until(s, s + 0.94 + q() * 0.12),
        [a, b] = [s + 0.003, e - 0.003],
        g = 0.84 + q() * 0.3
      m.paint({ mat: 'concrete', tint: '#45423e', k: g })
      strip(a, b, [-0.026, 0, true], [-0.024, -0.012])
      m.paint({ mat: 'concrete', tint: '#55524c', k: g })
      strip(a, b, [-0.024, -0.012], [-0.008, 0.009])
      strip(a, b, [-0.008, 0.009], [0.155, 0.009])
      strip(a, b, [0.155, 0.009], [0.162, -0.012])
      s = e
    }
    // in steps that follow the bends of the line, so that the strip never leaves the road
    const cuts = [0]
    for (let i = 1; i < far.length; i++)
      for (let n = Math.ceil((far[i] - far[i - 1]) / 2.5), j = 1; j <= n; j++) cuts.push(far[i - 1] + ((far[i] - far[i - 1]) * j) / n)
    let edge = 0.06
    for (let i = 0; i + 1 < cuts.length; i++) {
      const [s, e] = [cuts[i] + 1e-4, cuts[i + 1] - 1e-4]
      if (e - s < 0.01) continue
      m.paint(before)
      strip(s, e, [-0.66, 0.002, true], [-0.4, 0.05, true])
      strip(s, e, [-0.4, 0.05, true], [-0.02, 0.052, true])
      // earth and old leaves against the stone, in a ragged line
      for (let t = s; t < e - 0.02;) {
        const u = Math.min(e, t + 0.3 + q() * 0.4),
          w = Math.max(0.015, Math.min(leafy ? 0.12 : 0.07, edge + q.range(-0.05, 0.05))),
          [x, y] = at(t, 0, 0)
        if (ENTRIES.some(([a, b, d]) => Math.hypot(a - x, b - y) < d)) {
          t = u
          continue
        }
        m.face([at(t, -0.03 - edge, 0.056, true), at(t, -0.022, 0.064, true), at(u, -0.022, 0.064, true), at(u, -0.03 - w, 0.056, true)], { mat: leafy ? 'forest' : 'soil', tint: leafy ? '#433a2e' : '#36322d', k: 0.85 + q() * 0.3 }) // prettier-ignore
        edge = w
        t = u
      }
    }
  }
}
/** An iron grate beside the kerb, its bars across the flow. */
export function grate(): Part {
  const p = new Part(),
    [W, D] = [0.5, 0.34]
  p.m.face([[-W / 2, -D / 2, 0.057], [W / 2, -D / 2, 0.057], [W / 2, D / 2, 0.057], [-W / 2, D / 2, 0.057]], { mat: 'metal', tint: '#121110' }) // prettier-ignore
  for (const y of [-D / 2 + 0.02, D / 2 - 0.02]) box(p.m, [0, y, 0.01], W, 0.04, 0.054, 0, IRON, true)
  for (let i = 0; i <= 8; i++) box(p.m, [-W / 2 + 0.02 + (i * (W - 0.04)) / 8, 0, 0.01], 0.03, D, 0.054, 0, IRON, true)
  return p
}

// ---- on the road
/** The road with its crown. */
const onRoad = (x: number, y: number) => road(x, y) + crownAt(x, y)
const circle = (m: Mesh, x: number, y: number, r0: number, r1: number, up: number, p: Paint, n = 24, gaps?: (i: number) => boolean) => {
  m.paint(p)
  const c = (r: number, w: number): V3 => {
    const [a, b] = [x + Math.cos(w) * r, y + Math.sin(w) * r]
    return [a, b, onRoad(a, b) + up]
  }
  for (let i = 0; i < n; i++) {
    if (gaps?.(i)) continue
    const [a, b] = [(i / n) * Math.PI * 2, ((i + 1) / n) * Math.PI * 2]
    m.face(r0 ? [c(r0, a), c(r1, a), c(r1, b), c(r0, b)] : [c(0, a), c(r1, a), c(r1, b)])
  }
}
/** Round iron covers, each in its ring of concrete, with raised bars. */
export function covers(out: Part, places: readonly V2[]) {
  for (const [x, y] of places) {
    circle(out.m, x, y, 0.31, 0.385, 0.012, { mat: 'concrete', tint: '#4d4a46' })
    circle(out.m, x, y, 0, 0.31, 0.011, { mat: 'metal', tint: '#4b4844' })
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6,
        f = (u: number, v: number): V3 => {
          const [b, c] = [x + Math.cos(a) * u - Math.sin(a) * v, y + Math.sin(a) * u + Math.cos(a) * v]
          return [b, c, onRoad(b, c) + 0.016]
        }
      out.m.face([f(0.15, -0.022), f(0.285, -0.032), f(0.285, 0.032), f(0.15, 0.022)], IRON)
    }
  }
}
/** How strong one of the stains over an old dash is. */
const COVER = 0.9
type Ribbons = readonly (readonly number[])[]
const corner = (p: readonly number[], i: number, up: number): V3 => [p[i * 3] / 100, p[i * 3 + 1] / 100, 57 + p[i * 3 + 2] / 1000 + up]
/** White lines on the road, worn unevenly by tyres. */
export function ribbons(out: Part, list: Ribbons) {
  const r = random('ribbons')
  for (const p of list)
    for (let i = 0; i * 3 + 9 < p.length; i += 2)
      out.m.face(
        [1, 3, 2, 0].map(k => corner(p, i + k, 0.01)),
        { mat: 'plain', tint: ['#cbc9c1', '#c4c2ba', '#b9b7af'][Math.floor(r() * 3)] },
      )
}
/** Dashes of the survey that are not there any more. Near the eye the crown of the road (street-crown.ts) hides them. From about 45 m on the
 *  kit's depth bias pulls them through it, a few pixels wide. So stains lie on them, exactly as high and a little longer, because anything deeper
 *  seems shifted along the road when seen flat. Four of them always overlap and turn the white of a marking into the grey of this asphalt. They
 *  have the stronger bias and come through a little earlier, so at 35 to 50 m one or two dashes look like a mended joint. */
export function blacked(out: Part, list: Ribbons) {
  const LONG = 4,
    PAST = 2,
    WIDE = 1.5
  for (const p of list) {
    const n = p.length / 6 - 1,
      mid = (i: number): V3 => {
        const [a, b] = [corner(p, i * 2, 0), corner(p, i * 2 + 1, 0)]
        return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, a[2]]
      },
      at = (i: number, side: 1 | -1): V3 => {
        // before the first and after the last place the line goes straight on, as deep below the crown as there
        const k = Math.max(0, Math.min(n, i)),
          s = Math.max(0, Math.min(n - 2, i - 1)),
          [q, a, b] = [mid(k), mid(s), mid(s + 2)],
          [dx, dy] = [(b[0] - a[0]) / 2, (b[1] - a[1]) / 2],
          [x, y] = [q[0] + dx * (i - k), q[1] + dy * (i - k)],
          l = Math.hypot(dx, dy) || 1,
          over = (crownTop(q[0], q[1]) ?? q[2]) - q[2],
          w = (side * 0.075 * WIDE) / l
        return [x - dy * w, y + dx * w, (crownTop(x, y) ?? q[2] + over) - over - 0.002]
      },
      // at the very end of the street there is no crown to hide them: the last dash stays, it leads over to those of the next block
      bare = (i: number) => {
        const q = mid(Math.max(0, Math.min(n, i)))
        return (crownTop(q[0], q[1]) ?? q[2]) - q[2] < 0.03
      }
    for (let i = -2 - PAST; i < n - 1 + PAST; i++) {
      if (bare(i) || bare(i + LONG)) continue
      out.stains.push({ kind: 'seam', p: [at(i, 1), at(i, -1), at(i + LONG, -1), at(i + LONG, 1)], w: 0.24, h: 0.56, strength: COVER })
    }
  }
}
/** The stairs from Bismarckallee down to the path at the lake: seven treads, a landing, five treads, as the aerial picture shows them. Their
 *  material and the kerbs at their sides are a guess. One walks on a smooth slope over the edges of the treads. */
export function lakeStairs(out: Part) {
  const o: V2 = [29.35, 157.02],
    up: V2 = [0.453, -0.891],
    W = 2.95,
    /** `u` to the right and `v` ahead for somebody who climbs them. */
    at = (u: number, v: number, z: number): V3 => [o[0] + up[1] * u + up[0] * v, o[1] - up[0] * u + up[1] * v, z],
    q = random('lake stairs'),
    stone = (k = 1): Paint => ({ mat: 'concrete', tint: '#8f8b82', k: k * (0.93 + q() * 0.14) }),
    /** Front edge and height of every tread. */
    treads: V2[] = [],
    foot = 56.2
  for (let i = 0; i < 7; i++) treads.push([0.05 + i * 0.38, foot + 0.13 * (i + 1)])
  for (let i = 0; i < 5; i++) treads.push([3.95 + i * 0.38, foot + 0.91 + 0.11 * (i + 1)])
  const end = 6.75
  for (const [i, [v, z]] of treads.entries()) {
    const [next] = treads[i + 1] ?? [end],
      low = i ? treads[i - 1][1] : foot - 0.15
    // slabs of a metre and a half, the joint in the middle, and a darker riser with a rounded edge over it
    for (const [a, b] of [
      [0.02, W / 2 - 0.004],
      [W / 2 + 0.004, W - 0.02],
    ] as const) {
      // prettier-ignore
      out.m.face([at(a, v + 0.012, low), at(b, v + 0.012, low), at(b, v + 0.012, z - 0.03), at(a, v + 0.012, z - 0.03)], stone(0.72))
      out.m.face([at(a, v - 0.012, z - 0.03), at(b, v - 0.012, z - 0.03), at(b, v, z), at(a, v, z)], stone(0.95))
      out.m.face([at(a, v, z), at(b, v, z), at(b, next + 0.012, z), at(a, next + 0.012, z)], stone())
    }
    out.m.face([at(0.02, next - 0.03, z + 0.004), at(W - 0.02, next - 0.05, z + 0.004), at(W - 0.02, next + 0.012, z + 0.004), at(0.02, next + 0.012, z + 0.004)], { mat: 'forest', tint: '#4a4232' }) // prettier-ignore
  }
  // kerbs along both sides, and the slope to walk on
  const line: V2[] = [[-0.1, foot - 0.02], [0.05, foot + 0.13], [2.33, foot + 0.91], [3.95, foot + 1.02], [5.47, foot + 1.46], [end, foot + 1.46]] // prettier-ignore
  for (let i = 0; i + 1 < line.length; i++) {
    const [[a, y], [b, z]] = [line[i], line[i + 1]]
    for (const s of [-0.16, W - 0.02]) {
      const [l, r] = [s, s + 0.18],
        k = stone(0.9)
      out.m.face([at(l, a, y + 0.07), at(r, a, y + 0.07), at(r, b, z + 0.07), at(l, b, z + 0.07)], k)
      out.m.face([at(l, b, z + 0.07), at(l, b, z - 0.55), at(l, a, y - 0.55), at(l, a, y + 0.07)], k)
      out.m.face([at(r, a, y + 0.07), at(r, a, y - 0.55), at(r, b, z - 0.55), at(r, b, z + 0.07)], k)
      if (!i) out.m.face([at(l, a, y - 0.3), at(r, a, y - 0.3), at(r, a, y + 0.07), at(l, a, y + 0.07)], k)
    }
    out.hit.face([at(-0.16, a, y), at(W + 0.16, a, y), at(W + 0.16, b, z), at(-0.16, b, z)])
  }
}
// ---- lamps
/** The tall lamp of Bismarckallee and Scharnhorststraße: 8.3 m of dark steel, then an arm that rises a little to a flat head. Faces south. */
export function tall(fine: boolean, arm = 2.6): Part {
  const p = new Part(),
    n = fine ? 10 : 4
  lathe(p.m, [0, 0, -0.2], [[0.085, 0], [0.085, 1.25], [0.07, 1.3], [0.045, 8.5]], n, DARK) // prettier-ignore
  tube(p.m, [[0, 0.03, 8.24], [0, -arm * 0.55, 8.55], [0, -arm, 8.78]], 0.032, fine ? 7 : 3, DARK, true) // prettier-ignore
  box(p.m, [0, -arm - 0.24, 8.75], 0.24, 0.62, 0.075, 0, DARK, true)
  if (fine) {
    box(p.m, [0, -arm - 0.3, 8.735], 0.17, 0.4, 0.016, 0, { mat: 'glow', tint: '#d9dad2', k: 0.5 }, true)
    box(p.m, [0, -0.083, 0.55], 0.09, 0.012, 0.42, 0, paint('#3d403f'))
  }
  box(p.hit, [0, 0, 0], 0.3, 0.3, 2.6)
  return p
}
/** The lower one on Scharnhorststraße near the row houses: the head sits on the pole with hardly any arm. */
export const short = (fine: boolean) => tall(fine, 0.5)
/** The lamp of Körnerstraße: a cup of frosted glass under a flat hat, on a steel pole. 5.05 m, as the same lamp on Hittorfstraße. */
export function lantern(fine: boolean): Part {
  const p = new Part(),
    n = fine ? 10 : 4
  lathe(p.m, [0, 0, -0.2], [[0.078, 0], [0.078, 0.5]], n, paint('#3a3b3a')) // prettier-ignore
  lathe(p.m, [0, 0, 0.3], [[0.072, 0], [0.068, 1.6], [0.052, 1.75], [0.039, 4.26]], n, STEEL) // prettier-ignore
  lathe(p.m, [0, 0, 4.54], [[0.039, 0], [0.09, 0.028], [0.098, 0.07]], n, paint('#39443c')) // prettier-ignore
  lathe(p.m, [0, 0, 4.61], [[0.098, 0], [0.122, 0.06], [0.135, 0.16], [0.147, 0.35]], fine ? 14 : 5, { mat: 'glow', tint: '#c4c6bd', k: 0.6 }) // prettier-ignore
  lathe(p.m, [0, 0, 4.95], [[0.147, 0], [0.308, 0.012], [0.316, 0.026], [0.3, 0.044], [0.15, 0.078], [0, 0.09]], fine ? 16 : 6, paint('#5c5e5a')) // prettier-ignore
  box(p.hit, [0, 0, 0], 0.3, 0.3, 2.6)
  return p
}

// ---- small things
/** A round oak post in the verge, its top cut slanting, grey from the weather. */
export function post(h: number, seed: number): Part {
  const p = new Part(),
    q = random(`post ${seed}`),
    lean: V2 = [q.range(-0.04, 0.04), q.range(-0.04, 0.04)]
  tube(p.m, [[0, 0, -0.2], [lean[0] * 0.5, lean[1] * 0.5, h * 0.5], [lean[0], lean[1], h - 0.03], [lean[0], lean[1], h]], i => (i === 3 ? 0.055 : 0.072), 9, { mat: 'wood', tint: '#4b443b', k: q.range(0.85, 1.1) }, true) // prettier-ignore
  box(p.hit, [0, 0, 0], 0.14, 0.14, h)
  return p
}
/** A field stone laid into the verge to keep cars off. */
export function stone(r: number, seed: number): Part {
  const p = new Part(),
    q = random(`stone ${seed}`),
    bump = Array.from({ length: 9 }, () => q.range(0.82, 1.14))
  p.m.paint({ mat: 'stone', tint: '#8a857b', k: q.range(0.85, 1.05) })
  p.m.sheet(5, 10, (i, j) => {
    const a = ((j % 9) / 9) * Math.PI * 2,
      e = [-0.4, 0.15, 0.62, 1.1, Math.PI / 2][i],
      w = r * bump[j % 9],
      n: V3 = [Math.cos(a) * Math.cos(e), Math.sin(a) * Math.cos(e), Math.sin(e)]
    return { p: [n[0] * w, n[1] * w * 0.8, n[2] * r * 0.72], n, u: a * r, v: e * r }
  })
  box(p.hit, [0, 0, 0], r * 1.5, r * 1.3, r * 0.7)
  return p
}
/** Red and white steel post that keeps cars out. */
export function bollard(lean = 0): Part {
  const p = new Part()
  for (const [a, b, t] of [[-0.1, 0.42, STEEL], [0.42, 0.56, WHITE], [0.56, 0.7, RED], [0.7, 0.84, WHITE], [0.84, 0.95, RED]] as const) tube(p.m, [[lean * a, 0, a], [lean * b, 0, b]], 0.038, 9, t, b > 0.9) // prettier-ignore
  box(p.hit, [0, 0, 0], 0.1, 0.1, 0.95)
  return p
}
/** A bow of steel tube to lean a bicycle on. */
export function hoop(W = 0.42): Part {
  const p = new Part(),
    R = 0.13,
    H = 0.82,
    arc = (x: number, from: number): V3[] => Array.from({ length: 6 }, (_, i) => { const a = from + (i * Math.PI) / 10; return [x + Math.cos(a) * R, 0, H - R + Math.sin(a) * R] }) // prettier-ignore
  tube(p.m, [[W, 0, -0.1], ...arc(W - R, 0), ...arc(R - W, Math.PI / 2), [-W, 0, -0.1]], 0.022, 8, BACK) // prettier-ignore
  tube(p.m, [[-W, 0, 0.42], [W, 0, 0.42]], 0.016, 6, BACK) // prettier-ignore
  box(p.hit, [0, 0, 0], W * 2, 0.08, H)
  return p
}

/** A black bin on two wheels with a yellow lid, as they stand at the kerb on the day before they are emptied. */
/** Three boards for posters in frames of concrete. What hangs on them is made up. */
export function boards(): Part {
  const p = new Part(),
    FRAME: Paint = { mat: 'concrete', tint: '#6f6c66' },
    PAPER = [
      ['#c9c6ba', '#b08a3a', '#3d6a78'],
      ['#d4d0c6', '#8c3540', '#26282c'],
      ['#d4d0c6', '#8c3540', '#26282c'],
    ]
  for (let i = 0; i < 3; i++) {
    const x = (i - 1) * 0.94 - (i ? 0 : 0.08),
      up = i ? 0.1 : -0.06
    box(p.m, [x, 0, -0.1], 0.92, 0.12, 1.45 + up, 0, FRAME, true)
    const at = (a: number, b: number, c: number, d: number, out: number, tint: string) =>
      flat(p.m, oblong(x + a, b + up, x + c, d + up), 0.06 + out, paint(tint))
    at(-0.39, 0.32, 0.39, 1.34, 0.004, '#3a3b3a')
    at(-0.36, 0.35, 0.36, 1.31, 0.008, PAPER[i][0])
    at(-0.3, 1.1, 0.3, 1.2, 0.012, PAPER[i][1])
    at(-0.3, 0.42, 0.18, 0.47, 0.012, PAPER[i][2])
    flat(p.m, round(x + 0.02, 0.79, 0.23), 0.072, paint(PAPER[i][1]))
    flat(p.m, round(x - 0.02, 0.82, 0.16), 0.076, paint(PAPER[i][2]))
  }
  box(p.hit, [0, 0, 0], 2.9, 0.16, 1.4)
  return p
}
/** The large square parasol of a café, beige, a little faded. */
export function sunshade(w: number, cloth = '#7d6c5b'): Part {
  const p = new Part(),
    CLOTH = paint(cloth),
    UNDER = paint('#4f453b'),
    h = w / 2,
    rim: V3[] = [[-h, -h, 2.25], [h, -h, 2.25], [h, h, 2.25], [-h, h, 2.25]], // prettier-ignore
    top: V3 = [0, 0, 3.05]
  for (let i = 0; i < 4; i++) {
    const [a, b] = [rim[i], rim[(i + 1) % 4]]
    p.m.face([a, b, top], CLOTH)
    p.m.face([b, a, [0, 0, 2.98]], UNDER)
    const down = (v: V3): V3 => [v[0], v[1], v[2] - 0.18]
    p.m.face([down(a), down(b), b, a], CLOTH)
    p.m.face([down(b), down(a), a, b], UNDER)
  }
  tube(p.m, [[0, 0, 0], [0, 0, 3.1]], 0.035, 8, paint('#4a3c31'), true) // prettier-ignore
  box(p.m, [0, 0, 0], 0.8, 0.8, 0.12, 0, paint('#56544f'), true)
  box(p.hit, [0, 0, 0], 0.5, 0.5, 2.2)
  return p
}
/** A round table and its light chairs, each pushed away a little differently. */
export function seats(n: number, seed: number): Part {
  const p = new Part(),
    WHITE = paint('#c9c9c4'),
    LEG: Paint = { mat: 'metal', tint: '#9a9da0' },
    r = random(`seats ${seed}`)
  lathe(p.m, [0, 0, 0], [[0, 0.73], [0.38, 0.73], [0.38, 0.75], [0, 0.75]], 14, WHITE) // prettier-ignore
  box(p.m, [0, 0, 0.02], 0.06, 0.06, 0.71, 0, LEG)
  box(p.m, [0, 0, 0], 0.5, 0.5, 0.025, 0.4, LEG)
  box(p.hit, [0, 0, 0], 0.5, 0.5, 0.75)
  for (let i = 0; i < n; i++) {
    const w = (i / n) * Math.PI * 2 + r() * 0.5,
      far = 0.62 + r() * 0.2,
      c = [Math.cos(w), Math.sin(w)],
      turn = w + (r() - 0.5) * 0.5,
      at = (x: number, y: number, z: number): V3 => [
        c[0] * far + x * Math.cos(turn) - y * Math.sin(turn),
        c[1] * far + x * Math.sin(turn) + y * Math.cos(turn),
        z,
      ]
    box(p.m, at(0, 0, 0.44), 0.42, 0.42, 0.025, turn, WHITE)
    box(p.m, at(0.2, 0, 0.6), 0.02, 0.42, 0.24, turn, WHITE)
    for (const [x, y] of [[-0.18, -0.18], [-0.18, 0.18], [0.2, -0.19], [0.2, 0.19]]) box(p.m, at(x, y, 0), 0.025, 0.025, x > 0 ? 0.84 : 0.44, turn, LEG) // prettier-ignore
  }
  return p
}
/** A carport in a yard: a folded roof with a slight fall on thin posts. */
export function carport(w: number, d: number, h: number): Part {
  const p = new Part(),
    SHEET: Paint = { mat: 'metal', tint: '#8d9496' },
    STEEL: Paint = { mat: 'metal', tint: '#5b6063' },
    n = Math.round(w / 0.5),
    at = (i: number, y: number): V3 => [(i / n - 0.5) * w, y, h + (i % 2) * 0.07 + (y / d) * 0.16]
  for (let i = 0; i < n; i++) {
    const [a, b, c, e] = [at(i, -d / 2), at(i + 1, -d / 2), at(i + 1, d / 2), at(i, d / 2)]
    p.m.face([a, b, c, e], SHEET)
    p.m.face([e, c, b, a], { mat: 'metal', tint: '#6e7375' })
  }
  for (const y of [-d / 2 + 0.3, d / 2 - 0.3]) {
    box(p.m, [0, y, h - 0.16 + (y / d) * 0.16], w - 0.1, 0.1, 0.16, 0, STEEL, true)
    for (let i = 0; i < 4; i++) {
      const x = (i / 3 - 0.5) * (w - 0.4)
      box(p.m, [x, y, -0.15], 0.1, 0.1, h, 0, STEEL)
      box(p.hit, [x, y, 0], 0.14, 0.14, h)
    }
  }
  return p
}

export function wheelie(): Part {
  const p = new Part(),
    BODY = paint('#26292b'),
    at = (w: number, d: number, z: number): V3[] => [[-w, -d, z], [w, -d, z], [w, d + 0.03, z], [-w, d + 0.03, z]], // prettier-ignore
    [a, b] = [at(0.23, 0.24, 0.05), at(0.285, 0.33, 0.98)]
  for (let i = 0; i < 4; i++) p.m.face([a[i], a[(i + 1) % 4], b[(i + 1) % 4], b[i]], BODY)
  for (const x of [-0.14, 0.14]) box(p.m, [x, -0.285, 0.1], 0.03, 0.05, 0.8, 0, paint('#2e3234'))
  box(p.m, [0, 0.01, 0.97], 0.6, 0.7, 0.035, 0, LID, true)
  box(p.m, [0, -0.02, 1.0], 0.48, 0.52, 0.025, 0, LID)
  tube(p.m, [[-0.26, 0.4, 0.99], [0.26, 0.4, 0.99]], 0.017, 6, BODY, true) // prettier-ignore
  for (const x of [-0.27, 0.27]) tube(p.m, [[x - 0.03, 0.27, 0.1], [x + 0.03, 0.27, 0.1]], 0.1, 12, paint('#17191a'), true) // prettier-ignore
  box(p.hit, [0, 0, 0], 0.58, 0.72, 1)
  return p
}

// ---- signs, all facing south
const flat = (m: Mesh, ring: readonly V2[], d: number, p: Paint) =>
  m.face(
    ring.map(([x, z]): V3 => [x, -d, z]),
    p,
  )
const oblong = (x0: number, z0: number, x1: number, z1: number): V2[] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]] // prettier-ignore
const round = (x: number, z: number, r: number, n = 26) =>
  Array.from({ length: n }, (_, i): V2 => [x + Math.cos((i / n) * 6.2832) * r, z + Math.sin((i / n) * 6.2832) * r])
function stroke(m: Mesh, a: V2, b: V2, w: number, d: number, p: Paint) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
    n: V2 = [(-(b[1] - a[1]) / l) * w * 0.5, ((b[0] - a[0]) / l) * w * 0.5]
  flat(m, [[a[0] - n[0], a[1] - n[1]], [b[0] - n[0], b[1] - n[1]], [b[0] + n[0], b[1] + n[1]], [a[0] + n[0], a[1] + n[1]]], d, p) // prettier-ignore
}
const behind = (m: Mesh, ring: V2[]) =>
  m.face(
    [...ring].reverse().map(([x, z]): V3 => [x, -0.036, z]),
    BACK,
  )
const pole = (p: Part, h: number, r = 0.03) => {
  tube(p.m, [[0, 0, -0.1], [0, 0, h]], r, 8, BACK, true) // prettier-ignore
  box(p.hit, [0, 0, 0], 0.1, 0.1, 2.4)
}
function plate(m: Mesh, z: number, w: number, h: number, t = WHITE) {
  box(m, [0, -0.045, z], w, 0.012, h, 0, t, true)
  for (const [a, b] of [[oblong(-w / 2 + 0.012, z + 0.012, w / 2 - 0.012, z + 0.02)], [oblong(-w / 2 + 0.012, z + h - 0.02, w / 2 - 0.012, z + h - 0.012)], [oblong(-w / 2 + 0.012, z + 0.012, -w / 2 + 0.02, z + h - 0.012)], [oblong(w / 2 - 0.02, z + 0.012, w / 2 - 0.012, z + h - 0.012)]] as V2[][][]) flat(m, a ?? b, 0.055, BLACK) // prettier-ignore
}
const wheel = (m: Mesh, x: number, z: number, r: number, w: number, d: number, p: Paint) => {
  const ring = round(x, z, r, 12)
  ring.forEach((q, i) => stroke(m, q, ring[(i + 1) % 12], w, d, p))
}
/** The blue disc with a white bicycle. */
const bicycle = (m: Mesh, z: number, r: number) => {
  flat(m, round(0, z, r), 0.063, BLUE)
  const k = r / 0.215
  for (const x of [-0.1, 0.1]) wheel(m, x * k, z - 0.035 * k, 0.058 * k, 0.012 * k, 0.067, WHITE)
  for (const [a, b] of [[[-0.1, -0.035], [-0.055, 0.045]], [[-0.055, 0.045], [0.06, 0.045]], [[0.06, 0.045], [-0.005, -0.035]], [[-0.005, -0.035], [-0.055, 0.045]], [[0.1, -0.035], [0.055, 0.075]], [[-0.1, -0.035], [-0.005, -0.035]]] as [V2, V2][]) stroke(m, [a[0] * k, z + a[1] * k], [b[0] * k, z + b[1] * k], 0.014 * k, 0.067, WHITE) // prettier-ignore
}
/** Start of the street for bicycles, with the plate that lets cars in. */
export function cycleStreet(): Part {
  const p = new Part()
  pole(p, 3.1)
  plate(p.m, 2.38, 0.6, 0.66)
  bicycle(p.m, 2.79, 0.2)
  p.signs.push({ text: 'Fahrradstraße', at: [0, -0.068, 2.48], bearing: 180, w: 0.5, h: 0.085, kind: 'letters', fg: '#1b1d1e' })
  plate(p.m, 2.0, 0.6, 0.34)
  p.signs.push({ text: 'Kfz frei', at: [0, -0.068, 2.17], bearing: 180, w: 0.36, h: 0.12, kind: 'letters', fg: '#1b1d1e' })
  return p
}
/** No stopping; `arrow` −1 or 1 is the way the white arrow points. */
export function noStopping(arrow: -1 | 0 | 1 = 0, low = false): Part {
  const p = new Part(),
    z = low ? 2.35 : 2.75,
    r = 0.21
  pole(p, z + 0.22)
  behind(p.m, round(0, z, r))
  flat(p.m, round(0, z, r), 0.045, RED)
  flat(p.m, round(0, z, r * 0.8), 0.049, BLUE)
  for (const s of [1, -1]) stroke(p.m, [-s * r * 0.62, z - r * 0.62], [s * r * 0.62, z + r * 0.62], 0.045, 0.053, RED)
  if (arrow) {
    stroke(p.m, [-0.08 * arrow, z + 0.08], [0.08 * arrow, z + 0.08], 0.018, 0.057, WHITE)
    for (const s of [1, -1]) stroke(p.m, [0.085 * arrow, z + 0.08], [0.045 * arrow, z + 0.08 + s * 0.035], 0.018, 0.057, WHITE)
  }
  return p
}
/** Give way. */
export function giveWay(): Part {
  const p = new Part(),
    z = 2.3,
    t = (k: number): V2[] => [[0, z - 0.34 * k + 0.1], [0.39 * k, z + 0.34 * k + 0.1], [-0.39 * k, z + 0.34 * k + 0.1]] // prettier-ignore
  pole(p, z + 0.5)
  behind(p.m, t(1))
  flat(p.m, t(1), 0.045, RED)
  flat(p.m, t(0.62).map(([x, y]): V2 => [x, y + 0.045]), 0.049, WHITE) // prettier-ignore
  return p
}
/** The end of the 30 zone: grey, struck through. */
export function zoneEnd(): Part {
  const p = new Part()
  pole(p, 2.95)
  plate(p.m, 2.3, 0.6, 0.6)
  flat(p.m, round(0, 2.63, 0.2), 0.059, paint('#8d908e'))
  flat(p.m, round(0, 2.63, 0.16), 0.062, WHITE)
  p.signs.push({ text: '30', at: [0, -0.068, 2.63], bearing: 180, w: 0.2, h: 0.15, kind: 'letters', fg: '#77797a' })
  p.signs.push({ text: 'ZONE', at: [0, -0.066, 2.37], bearing: 180, w: 0.28, h: 0.075, kind: 'letters', fg: '#77797a' })
  for (const d of [-0.03, 0, 0.03]) stroke(p.m, [-0.24 + d, 2.36 - d], [0.24 + d, 2.84 - d], 0.011, 0.071, paint('#55585a'))
  return p
}
/** A bus stop of this town: a pole with the yellow and green sign, the timetable and a bin. No names and no numbers. */
export function stop(): Part {
  const p = new Part(),
    m = p.m
  pole(p, 2.95, 0.038)
  box(m, [-0.2, -0.045, 2.42], 0.36, 0.02, 0.36, 0, paint('#1f6a3c'), true)
  flat(m, round(-0.2, 2.6, 0.135), 0.058, paint('#d8b92a'))
  flat(m, round(-0.2, 2.6, 0.113), 0.061, paint('#1f6a3c'))
  p.signs.push({ text: 'H', at: [-0.2, -0.066, 2.6], bearing: 180, w: 0.12, h: 0.14, kind: 'letters', fg: '#e3c634' })
  box(m, [0.2, -0.045, 2.28], 0.36, 0.02, 0.5, 0, WHITE, true)
  for (let i = 0; i < 4; i++) flat(m, oblong(0.05, 2.34 + i * 0.1, 0.33, 2.39 + i * 0.1), 0.058, paint(i === 2 ? '#27527f' : '#5d6264'))
  box(m, [-0.2, -0.045, 2.28], 0.36, 0.02, 0.13, 0, paint('#7e1f35'), true)
  box(m, [0, -0.055, 1.15], 0.3, 0.03, 0.42, 0, DARK, true)
  flat(m, oblong(-0.13, 1.17, 0.13, 1.55), 0.073, WHITE)
  for (let i = 0; i < 9; i++) flat(m, oblong(-0.11, 1.2 + i * 0.036, 0.11, 1.214 + i * 0.036), 0.075, paint('#8b9092'))
  lathe(m, [0.17, 0, 0.45], [[0.14, 0], [0.16, 0.5], [0.13, 0.52], [0.12, 0.42]], 10, paint('#3b4149')) // prettier-ignore
  return p
}
/** A name of a street as they hang in Münster: black on white. */
export function nameOf(out: Part, text: string, at: V3, bearing: number, w: number) {
  box(out.m, [at[0], at[1], at[2] - 0.125], w, 0.042, 0.25, (-bearing * Math.PI) / 180, WHITE, true)
  for (const s of [0, 180]) {
    const b = ((bearing + s) * Math.PI) / 180
    out.signs.push({ text, at: [at[0] + Math.sin(b) * 0.026, at[1] + Math.cos(b) * 0.026, at[2]], bearing: (bearing + s) % 360, w: w * 0.86, h: 0.15, kind: 'letters', fg: '#1b1d1e' }) // prettier-ignore
  }
}
