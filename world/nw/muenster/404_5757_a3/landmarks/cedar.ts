// The blue cedar before no. 8. The kit grows spruces but no cedar, and this one reaches over the pavement: limbs that run out level, one shelf above the
// other, with flat cushions of needles on them. Height and spread are from the surface model and the aerial picture, the habit from the drive of 2026.
import { Part } from '../../../../../kit/landmark.ts'
import { normalOf, type Paint, type V3 } from '../../../../../kit/mesh.ts'
import { box, random, tube, type Random } from '../../../../../kit/shapes.ts'

const BARK: Paint = { mat: 'bark', tint: '#5a5248' },
  NEEDLES = ['#5f776e', '#6a8279', '#557064', '#71897c']
/** How far the limbs reach at a share of the height: broad from 3 m up, a loose flat top. */
const reach = (k: number) => (k < 0.2 ? 0.8 + k : k < 0.5 ? 1 : 1 - (k - 0.5) * 1.42)
const unit = ([x, y, z]: V3): V3 => {
  const l = Math.hypot(x, y, z)
  return [x / l, y / l, z / l]
}

/** The direction `o` from which a tuft takes its light, tilted towards its own face as far as needed: a face lit from right behind would go black. */
const lit = (ring: readonly V3[], o: V3): V3 => {
  const n = normalOf(ring),
    d = o[0] * n[0] + o[1] * n[1] + o[2] * n[2]
  if (d > -0.2) return o
  const side: V3 = [o[0] - n[0] * d, o[1] - n[1] * d, o[2] - n[2] * d],
    l = Math.hypot(...side)
  if (l < 0.05) return n
  const at = (i: 0 | 1 | 2) => (side[i] / l) * 0.98 - n[i] * 0.2
  return [at(0), at(1), at(2)]
}

/** A cushion of needles on the end of a twig that runs along x: tufts that stick out on all sides of a small core. Light falls through needles, so both
 *  sides take it as if they faced outwards and up, as the kit does with its leaves. */
function cushion(q: Random, r: number, tint: string, fine: boolean): Part {
  const p = new Part(),
    n = fine ? 6 : 5,
    at = (a: number, w: number, up: number): V3 => [Math.cos(a) * w, Math.sin(a) * w, up * r - Math.cos(a) * w * 0.16],
    two = (a: V3, b: V3, c: V3, k: number) => {
      const o = unit([a[0] + b[0] + c[0] + 0.8 * r, a[1] + b[1] + c[1], 2.2 * r])
      p.m.face([a, b, c], { mat: 'foliage', tint, k }, [], undefined, lit([a, b, c], o))
      p.m.face([c, b, a], { mat: 'foliage', tint, k: k * 0.72 }, [], undefined, lit([c, b, a], unit([o[0], o[1], o[2] * 0.4])))
    },
    core = Array.from({ length: n }, (_, i) => at((i * 6.283) / n, r * (fine ? 0.34 + q() * 0.2 : 0.75 + q() * 0.3), -0.04))
  for (let i = 0; i < n; i++) two(at(0, 0, 0.13), core[i], core[(i + 1) % n], 0.95)
  if (fine)
    for (let i = 0; i < 17; i++) {
      const a = ((i + q() * 0.8) * 6.283) / 17,
        w = r * (0.68 + q() * 0.5) * (1 + 0.15 * Math.cos(a)),
        s = 0.17 + q() * 0.13,
        h = (q() - 0.4) * 0.34
      two(at(a - s, r * 0.36, 0.03 + h * 0.3), at(a, w, h), at(a + s, r * 0.4, h * 0.4), 0.82 + q() * 0.36)
    }
  return p
}

/** Origin at the foot of the trunk. */
export function cedar(H: number, R: number, fine: boolean): Part {
  const p = new Part(),
    m = p.m,
    q = random('cedar'),
    axis = (z: number): V3 => [Math.sin(z * 0.23) * 0.22, Math.cos(z * 0.19) * 0.2 - 0.2, z],
    size = [0.42, 0.55, 0.7, 0.88],
    sorts = fine ? size.map((r, i) => [0, 1, 2].map(j => cushion(q, r, NEEDLES[(i + j) % 4], true))) : []
  tube(m, Array.from({ length: fine ? 9 : 3 }, (_, i, n = fine ? 8 : 2): V3 => axis(-0.2 + ((H - 0.4) * i) / n)), i => 0.05 + 0.4 * Math.max(0, 1 - i / (fine ? 8 : 2)) ** 0.8, fine ? 10 : 4, BARK) // prettier-ignore
  const N = fine ? 52 : 13
  for (let i = 0; i < N; i++) {
    const k = 0.13 + (0.84 * (i + q() * 0.6)) / N,
      a = i * 2.39996 + q() * 0.5,
      far = R * reach(k) * (0.78 + q() * 0.3),
      z = H * k,
      c = axis(z),
      d = [Math.cos(a), Math.sin(a)],
      // the limb rises a little, runs out level and hangs at its end
      at = (s: number, side = 0, up = 0): V3 => [c[0] + d[0] * far * s - d[1] * side, c[1] + d[1] * far * s + d[0] * side, z + far * (0.16 * Math.sin(s * 2.1) - 0.1 * s * s) + up] // prettier-ignore
    if (far < 0.5) continue
    const steps = fine ? [0, 0.2, 0.45, 0.7, 0.95] : [0, 0.9]
    tube(m, steps.map(s => at(s)), j => 0.02 + 0.13 * (1 - steps[j]) * (1 - k * 0.6), fine ? 5 : 3, BARK) // prettier-ignore
    if (!fine) {
      p.put(cushion(q, far * 0.5, NEEDLES[i % 4], false), at(0.5), a)
      p.put(cushion(q, far * 0.36, NEEDLES[(i + 1) % 4], false), at(0.85), a)
      continue
    }
    const pads = Math.round(8 + far * 3.4)
    for (let j = 0; j < pads; j++) {
      const s = 0.22 + (0.82 * (j + q() * 0.7)) / pads,
        wide = far * 0.36 * Math.sin(Math.min(1, s) * 2.6),
        side = (q() * 2 - 1) * wide,
        big = Math.min(3, Math.floor(q() * 2.4 + far * 0.22 * (1.1 - s)))
      if (Math.abs(side) > 0.5) tube(m, [at(s * 0.82), at(s, side, 0.02)], e => (e ? 0.009 : 0.022), 3, BARK)
      p.put(sorts[big][Math.floor(q() * 3)], at(s, side, q() * 0.18 - 0.03), a + (side / far) * 1.6 + (q() - 0.5) * 0.7)
    }
  }
  box(p.hit, [0, 0, -0.2], 0.75, 0.75, 4)
  return p
}
