// Ivy on a wall: leaves of many sizes that hang like tiles over a dark ground, thicker in the middle than at the edge.
import type { Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { random, type Face } from '../../../../../kit/shapes.ts'

const inside = (q: readonly V2[], u: number, v: number) => {
  let c = false
  for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
    const [a, b] = [q[i], q[j]]
    if (a[1] > v !== b[1] > v && u < ((b[0] - a[0]) * (v - a[1])) / (b[1] - a[1]) + a[0]) c = !c
  }
  return c
}
/** How far a point lies inside the outline, in metres. */
const depth = (q: readonly V2[], u: number, v: number) => {
  let d = 9
  q.forEach((a, i) => {
    const b = q[(i + 1) % q.length],
      [x, y] = [b[0] - a[0], b[1] - a[1]],
      t = Math.max(0, Math.min(1, ((u - a[0]) * x + (v - a[1]) * y) / (x * x + y * y || 1)))
    d = Math.min(d, Math.hypot(u - a[0] - x * t, v - a[1] - y * t))
  })
  return d
}
const GREENS = ['#1d2f13', '#243b18', '#2c441d', '#1a2a13', '#364c22', '#22351a']
/** Fills an outline on a front with leaves. `thick`: how far it stands out in the middle; `size`: of a leaf. */
export function ivy(
  out: Part,
  f: Face,
  outline: readonly V2[],
  fine: boolean,
  o: { thick?: number; size?: number; dense?: number; seed?: string } = {},
) {
  const { thick = 0.28, size = 0.17, dense = 62 } = o,
    r = random(`ivy ${o.seed ?? ''} ${outline[0]} ${f.o[0]}`),
    [us, vs] = [outline.map(q => q[0]), outline.map(q => q[1])],
    [u0, u1, v0, v1] = [Math.min(...us), Math.max(...us), Math.min(...vs), Math.max(...vs)],
    m = out.m,
    leaf = (u: number, v: number, d: number, s: number, p: Paint) => {
      // the tip hangs down and away from the wall, the leaf leans to one side
      const tilt = r.range(0.12, 0.75),
        turn = r.range(-0.9, 0.9),
        c = Math.cos(turn),
        n = Math.sin(turn),
        at = (a: number, b: number): V3 => f.at(u + (a * c - b * n) * s, v + (a * n + b * c) * s, d - b * s * tilt)
      m.face([at(0, 0.5), at(-0.46, 0.16), at(-0.26, -0.3), at(0, -0.56), at(0.26, -0.3), at(0.46, 0.16)], p)
    }
  if (!fine) {
    m.face(
      outline.map(q => f.at(q[0], q[1], thick * 0.6)),
      { mat: 'plain', tint: '#213113' },
    )
    return
  }
  m.face(
    outline.map(q => f.at(q[0], q[1], 0.03)),
    { mat: 'plain', tint: '#10180b' },
  )
  const n = Math.round((u1 - u0) * (v1 - v0) * dense)
  for (let i = 0; i < n; i++) {
    const u = r.range(u0 - 0.1, u1 + 0.1),
      v = r.range(v0, v1 + 0.1),
      deep = inside(outline, u, v) ? depth(outline, u, v) : -depth(outline, u, v)
    if (deep < -0.12 || (deep < 0.06 && r() < 0.45)) continue
    const bulge = thick * Math.min(1, Math.max(0.1, deep / 0.45)) * (0.75 + 0.25 * Math.sin(u * 5.1 + v * 3.3))
    leaf(u, v, 0.04 + bulge * r.range(0.45, 1), size * r.range(0.65, 1.25), { mat: 'plain', tint: r.pick(GREENS), k: r.range(0.8, 1.15) })
  }
}
