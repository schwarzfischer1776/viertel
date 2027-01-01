// What the houses along Am Stadtgraben and Schlossplatz have in common. Their fronts are drawn with `v` as the height above sea level, so
// every height in these files can be held against the official surface model as it stands.
import type { Opening } from '../../../../../kit/classical.ts'
import { holeOf } from '../../../../../kit/classical.ts'
import { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { Face, random } from '../../../../../kit/shapes.ts'
import type { SurveyBuilding } from '../../../../../kit/types.ts'
import { body, gap, grid, rect, skin, step, type Grid, type P3 } from './fronts.ts'

const WORLD = new Face([0, 0, 0], [0, -1, 0])
/** A house from its outline and its roof planes, both in the block's own metres with heights above sea level. Planes run counter-clockwise
 *  seen from above. Needed where the survey's roof is wrong: here it makes the steep roofs of the 1950s about 6° too flat. */
export const raise = (id: string, low: number, foot: readonly V2[], roofs: readonly (readonly V3[])[]): SurveyBuilding =>
  body(
    id,
    WORLD,
    foot.map(([x, y]): V2 => [x, -y]),
    roofs.map(r => r.map(([x, y, z]): P3 => [x, -y, z])),
    low,
  )

/** Sandstone that has greyed a little in the traffic. */
export const SAND: Paint = { mat: 'stone', tint: '#c3b08b' },
  JOINT: Paint = { mat: 'plain', tint: '#8d7e62' },
  WHITE = '#e7e9ea',
  LEAD: Paint = { mat: 'paint', tint: '#4a4b4c' }

/** Something that goes deep into a wall: without the mark a dark sheet would hang in front of its glass. */
export function open(o: Opening): Opening {
  ;(o.part as Part & { open?: boolean }).open = true
  return o
}
/** A grid hung into a wall with its lower left corner at u, v, deeper than a window. */
export function deep(o: Grid, fine: boolean) {
  const part = grid(o, fine)
  return (u: number, v: number): Opening => open({ u, v, part, ring: (f, u, v) => rect(u, v, u + o.w, v + o.h).map(q => f.at(q[0], q[1])) })
}

/** Brick laid as a basket weave: every other brick stands out by two centimetres, half a brick further in each course. `top` is the height
 *  at which the field ends, for the ones the verge cuts off. */
export function weaveField(
  m: Mesh,
  f: Face,
  u0: number,
  v0: number,
  u1: number,
  v1: number,
  fine: boolean,
  tints: readonly [string, string],
  top: (u: number) => number = () => v1,
) {
  const end = (u: number) => Math.min(v1, top(u)),
    ring: V2[] = [
      [u0, v0],
      [u1, v0],
      [u1, end(u1)],
      ...(end(u0) < v1 !== end(u1) < v1 ? [[u0 + ((u1 - u0) * (v1 - end(u0))) / (end(u1) - end(u0) || 1), v1] as V2] : []),
      [u0, end(u0)],
    ]
  m.face(
    ring.map(q => f.at(q[0], q[1], 0.004)),
    { mat: 'brick', tint: tints[0], uv: 1.085 },
  )
  if (!fine) return
  const H = 0.0771,
    n = Math.max(4, Math.round((u1 - u0) / 0.24)),
    W = (u1 - u0) / n,
    r = random(`${f.o[0]} ${u0} ${v0} weave field`)
  for (let i = 0, rows = Math.floor((v1 - v0) / H); i < rows; i++) {
    const a = v0 + i * H + 0.006,
      b = a + H - 0.012
    for (let k = -1; k <= n; k++) {
      if ((k + 2) % 2) continue
      const s = Math.max(u0 + 0.01, u0 + (k + (i % 2)) * W + 0.006),
        t = Math.min(u1 - 0.01, u0 + (k + 1 + (i % 2)) * W - 0.006)
      if (t - s < 0.03 || b > Math.min(top(s), top(t)) - 0.02) continue
      f.block(m, s, a, t, b, 0.004, 0.026, { mat: 'concrete', tint: tints[1], uv: 1.6, k: r.range(0.82, 1.16) })
    }
  }
}

/** Fine dark lines where blocks of stone meet. */
export function joints(m: Mesh, f: Face, list: readonly (readonly [number, number, number, number])[], d: number, p: Paint = JOINT) {
  for (const [u0, v0, u1, v1] of list)
    if (Math.abs(u1 - u0) < 0.001) f.panel(m, u0 - 0.004, v0, u0 + 0.004, v1, d + 0.002, p)
    else f.panel(m, u0, v0 - 0.004, u1, v0 + 0.004, d + 0.002, p)
}

/** A sheet of stone `d` in front of the wall with its own openings, and its four edges. The wall behind it needs `gap` over the same field. */
export function slab(
  out: Part,
  f: Face,
  [u0, v0, u1, v1]: readonly [number, number, number, number],
  d: number,
  p: Paint,
  list: readonly Opening[],
  fine: boolean,
) {
  const g = skin(out, f, rect(u0, v0, u1, v1), p, list, fine, d, 0)
  for (const [a, b] of [
    [
      [u0, v1],
      [u1, v1],
    ],
    [
      [u1, v1],
      [u1, v0],
    ],
    [
      [u0, v0],
      [u0, v1],
    ],
  ] as [V2, V2][])
    step(out, f, b, a, 0, d, p)
  return g
}
/** The part of a wall that a slab covers. Its edges lie a little inside the slab, so no light comes through. */
export const behind = (u0: number, v0: number, u1: number, v1: number) => gap(u0 + 0.03, v0 + 0.03, u1 - 0.03, v1 - 0.03)

/** A hole with an arch over it that rises by `rise` metres. */
export const arched = (part: Part, u: number, v: number, w: number, h: number, rise: number): Opening => ({
  u,
  v,
  part,
  ring: holeOf(w, h, rise),
})
/** The outline of a house pushed out by `d` on every side, for roofs whose hips are steeper than their long sides: drawn from the gutter
 *  upwards their eaves stay level all round. The outline runs counter-clockwise. */
export function outset(ring: readonly V2[], d: number): V2[] {
  const edge = ring.map((a, i) => {
    const b = ring[(i + 1) % ring.length],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      t: V2 = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]
    return { o: [a[0] + t[1] * d, a[1] - t[0] * d] as V2, t }
  })
  return ring.map((_, i) => {
    const p = edge[(i + ring.length - 1) % ring.length],
      q = edge[i],
      k = p.t[0] * q.t[1] - p.t[1] * q.t[0],
      s = ((q.o[0] - p.o[0]) * q.t[1] - (q.o[1] - p.o[1]) * q.t[0]) / k
    return [p.o[0] + p.t[0] * s, p.o[1] + p.t[1] * s]
  })
}
