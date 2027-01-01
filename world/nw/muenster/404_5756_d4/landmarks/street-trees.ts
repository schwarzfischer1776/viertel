// The planes along the lake. The kit grows their leaves; its trunks are straight and nearly white. Here each gets the trunk the photos show, dark, thick at the
// foot and flaking in patches, and the heavy limbs that leave it low and reach over the road and the water.
import { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { random, tube, type Random } from '../../../../../kit/shapes.ts'
import { PLANES } from './street-data.ts'

const BARK: Paint = { mat: 'bark-smooth', tint: '#5c5146' },
  LIMB: Paint = { mat: 'bark-smooth', tint: '#4d443a' },
  FLAKES = ['#6f6455', '#7a6f5e', '#4b4137', '#62604a', '#6a5d4d', '#463d34']
/** Size of the kit's plane before it is stretched, and its trunk. */
const H = 18,
  R = 6.6,
  TRUNK = 0.42

/** The line the kit's trunk follows, from its `growTree`: whoever covers it has to follow it. */
function axis(variant: number) {
  const r = random(`plane${variant}`),
    lean = [r.range(-0.05, 0.05) * H, r.range(-0.05, 0.05) * H]
  return (z: number): V2 => {
    const t = z / H
    return [lean[0] * t * t + Math.sin(t * 5 + variant) * 0.02 * H * t, lean[1] * t * t + Math.cos(t * 4.3 + variant) * 0.018 * H * t]
  }
}

function plane(m: Mesh, [x, y, z, h, r, variant, turn]: (typeof PLANES)[number], q: Random, fine: boolean) {
  const line = axis(variant),
    k = r / R,
    [c, s] = [Math.cos(turn), Math.sin(turn)],
    /** Middle of the trunk `v` metres over its foot. */
    mid = (v: number): V3 => {
      const [a, b] = line((v / h) * H)
      return [x + (a * c - b * s) * k, y + (a * s + b * c) * k, z + v]
    },
    top = h * 0.62,
    phase = q() * 6.28,
    /** Radius of the trunk there: wider than the kit's, with a foot that spreads into roots. */
    wide = (v: number, a: number) => {
      const s8 = (Math.max(-0.15, (v / h) * H) / (H * 0.78)) * 8,
        i8 = Math.max(0, Math.min(7, Math.floor(s8))),
        ring = (i: number) => TRUNK * k * (i ? Math.max(0, 1 - i / 8) ** 0.75 * 0.95 + 0.05 : 1.45),
        kit = ring(i8) + (ring(i8 + 1) - ring(i8)) * Math.max(0, Math.min(1, s8 - i8)),
        foot = Math.exp(-Math.max(0, v) / 0.4)
      return (
        kit * 1.05 +
        0.02 +
        foot * (0.03 + 0.05 * Math.sin(a * 5 + phase)) * k +
        (0.022 * Math.sin(a * 3 + phase + v * 0.9) + 0.014 * Math.sin(a * 5 - v * 1.7)) * k
      )
    },
    sides = fine ? 16 : 6,
    levels = fine ? [-0.2, 0.08, 0.3, 0.6, 1.1, 1.8, 2.7, 3.8, 5, 6.4, 8, 10, 12.5, 15].filter(v => v < top) : [-0.2, 1.2, 6]
  levels.push(top)
  const on = (v: number, a: number, out = 0): V3 => {
      const o = mid(v),
        w = wide(v, a) + out
      return [o[0] + Math.cos(a) * w, o[1] + Math.sin(a) * w, o[2]]
    },
    was = m.solid
  m.solid = false
  m.paint(BARK)
  m.sheet(
    levels.length,
    sides + 1,
    (i, j) => {
      const a = ((j % sides) / sides) * Math.PI * 2,
        v = levels[i]
      return { p: on(v, a), n: [Math.cos(a), Math.sin(a), 0], u: (j / sides) * Math.PI * 2 * TRUNK * k, v }
    },
    false,
  )
  if (fine) {
    /** A point of the faceted skin, so that what peels off it lies flat on it. */
    const skin = (v: number, a: number, out: number): V3 => {
      const n = (a / (Math.PI * 2)) * sides,
        f = Math.floor(n),
        g = n - f,
        i = Math.max(0, Math.min(levels.length - 2, levels.findIndex(l => l > v) - 1)),
        w = (v - levels[i]) / (levels[i + 1] - levels[i]),
        p = (l: number, e: number) => on(levels[l], (e / sides) * Math.PI * 2, out),
        mix = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
      return mix(mix(p(i, f), p(i, f + 1), g), mix(p(i + 1, f), p(i + 1, f + 1), g), w)
    }
    // flakes are small and many at eye level, larger and paler further up
    for (let i = 0; i < 130; i++) {
      const v = 0.7 + q() ** 1.3 * Math.min(top - 1, 11),
        a = q() * Math.PI * 2,
        big = 0.03 + q() ** 2 * 0.1 + v * 0.006,
        tall = big * q.range(0.7, 1.9),
        side = Math.floor((a / (Math.PI * 2)) * sides),
        ring: V3[] = []
      for (let j = 0; j < 9; j++) {
        const e = (j / 9) * Math.PI * 2,
          w = q.range(0.45, 1.2),
          // kept on one facet, or its corners would sink into the next
          b = Math.min(
            ((side + 0.98) / sides) * Math.PI * 2,
            Math.max(((side + 0.02) / sides) * Math.PI * 2, a + (Math.cos(e) * big * w) / (TRUNK * k)),
          )
        ring.push(skin(Math.max(0.1, v + Math.sin(e) * tall * w), b, 0.004 + (i % 5) * 0.0012))
      }
      const tint = FLAKES[Math.min(FLAKES.length - 1, Math.floor(q() * FLAKES.length))]
      m.face(ring, { mat: 'bark-smooth', tint, k: q.range(0.85, 1.1) }, [], undefined, [Math.cos(a), Math.sin(a), 0])
    }
  }
  // limbs: they leave the trunk low, sweep out in a long bow and fork on the way
  const n = fine ? 7 : 4
  for (let i = 0; i < n; i++) {
    const a = phase + (i / n) * Math.PI * 2 + q.range(-0.35, 0.35),
      from = h * (0.15 + 0.045 * ((i * 3) % n)) + q.range(-0.4, 0.4),
      far = r * q.range(0.78, 0.96),
      rise = h * q.range(0.14, 0.34),
      sag = q.range(0.4, 1.4),
      thick = Math.min(0.3, wide(from, a) * q.range(0.42, 0.6)),
      bend = q.range(-0.35, 0.35),
      o = mid(from),
      at = (t: number): V3 => {
        const d = far * t,
          w = a + bend * t + Math.sin(t * 7 + i) * 0.05
        return [
          o[0] + Math.cos(w) * d,
          o[1] + Math.sin(w) * d,
          o[2] + rise * (t ** 0.72 + 0.16 * Math.sin(t * Math.PI)) - sag * t ** 3 + Math.sin(t * 9 + i * 2) * 0.12,
        ]
      },
      steps = fine ? 9 : 2
    tube(m, Array.from({ length: steps + 1 }, (_, j) => at(j / steps)), j => thick * (1 - (j / steps) * 0.84) * (j ? 1 : 1.35), fine ? 9 : 3, LIMB) // prettier-ignore
    if (!fine) continue
    for (let j = 0; j < 5; j++) {
      const t = 0.3 + j * 0.14 + q.range(-0.04, 0.04),
        p = at(t),
        w = a + bend * t + (j % 2 ? 1 : -1) * q.range(0.45, 1),
        l = r * q.range(0.24, 0.42) * (1.15 - t * 0.5),
        up = q.range(0.1, 0.75) * l,
        e = (f: number): V3 => [p[0] + Math.cos(w) * l * f, p[1] + Math.sin(w) * l * f, p[2] + up * f ** 1.3 + Math.sin(f * 5 + j) * 0.06]
      tube(m, [0, 0.3, 0.65, 1].map(e), f => thick * (1 - t * 0.75) * 0.6 * (1 - f * 0.28), 6, LIMB)
      for (const f of [0.45, 0.8]) {
        const b = e(f),
          g = w + q.range(-1.1, 1.1),
          c = l * q.range(0.3, 0.55)
        tube(m, [b, [b[0] + Math.cos(g) * c, b[1] + Math.sin(g) * c, b[2] + q.range(-0.1, 0.7) * c]], f => (f ? 0.012 : 0.03), 4, LIMB)
      }
    }
  }
  m.solid = was
}

export function planes(out: Part, fine: boolean) {
  PLANES.forEach((p, i) => plane(out.m, p, random(`plane ${i} 404_5756_d4`), fine))
}
