// Walls, flat roofs and standing seams that the houses on Richard-Schirrmann-Weg share. These houses have many corners and flat roofs, so
// here a house is not a front with the kit's house behind it: every wall of its outline is a sheet of its own.
//
// MEASURED: nothing in here; the numbers come from the files of the houses.
import type { Opening } from '../../../../../kit/classical.ts'
import type { Part } from '../../../../../kit/landmark.ts'
import { add, cross, dot, type Mesh, type Paint, unit, type V2, type V3 } from '../../../../../kit/mesh.ts'
import { Face, sweep } from '../../../../../kit/shapes.ts'
import { bump, foot, gridAt, line, rect, skin, soldier, type Grid, type Ring } from './fronts.ts'
import { local } from './haus.ts'

/** What one wall of an outline is like. */
export type Wand = {
  /** What hangs in it. */ list?: (f: Face, L: number) => Opening[]
  /** Everything else on it. */ more?: (f: Face, L: number) => void
  paint?: Paint
  /** Its upper edge, if it is not the one of the house, or its whole shape. */ top?: number
  low?: number
  ring?: (L: number) => Ring
  /** There is no wall here: a neighbour stands against it. */ off?: boolean
}
/** How much of a wall's end must stay without the dark sheet that `skin` sets 42 cm behind it: where two walls meet at a sharp corner that
 *  sheet would stick out through the other one. `p` is the corner, `a` and `b` the ones before and after it. */
export function sharp(a: V2, p: V2, b: V2): number {
  const [x, y, u, v] = [a[0] - p[0], a[1] - p[1], b[0] - p[0], b[1] - p[1]],
    turn = Math.atan2(Math.abs(x * v - y * u), x * u + y * v)
  return turn < 1.54 ? Math.min(1, 0.42 / Math.tan(turn) + 0.03) : 0
}
/** The walls round an outline that runs clockwise, as the survey draws it. Side `i` goes from corner i to the next; its sheet has its left
 *  end, seen from outside, at the later one. `z` is the zero of all sheets, the rest is measured from there. */
export function walls(
  out: Part,
  ring: readonly V2[],
  z: number,
  low: number,
  top: number,
  paint: Paint,
  fine: boolean,
  sides: Readonly<Record<number, Wand>> = {},
) {
  const n = ring.length
  ring.forEach((b, i) => {
    const w = sides[i] ?? {}
    if (w.off) return
    const a = ring[(i + 1) % n],
      { f, L } = line(a, b, z),
      [v0, v1] = [w.low ?? low, w.top ?? top],
      // short pieces at sharp corners are plain panels
      [l, r] = fine && L > 1.5 ? [sharp(b, a, ring[(i + 2) % n]), sharp(ring[(i + n - 1) % n], b, a)] : [0, 0],
      p = w.paint ?? paint
    if (l) f.panel(out.m, 0, v0, l, v1, 0, p)
    if (r) f.panel(out.m, L - r, v0, L, v1, 0, p)
    skin(out, f, w.ring?.(L) ?? rect(l, v0, L - r, v1), p, w.list?.(f, L) ?? [], fine, 0, 0.16)
    bump(out, f, 0, v0, L, v1)
    if (fine && L > 1.5 && v0 < 1) foot(out, f, L, 0.5)
    w.more?.(f, L)
  })
}
/** A flat roof with its edge: a low band all round, `w` wide and `h` high, standing `over` the wall. */
export function flat(
  out: Part,
  ring: readonly V2[],
  z: number,
  o: { deck: Paint; rim: Paint; h: number; w: number; over?: number; drop?: number },
  fine: boolean,
) {
  const up = [...ring].reverse(),
    { h, w, over = 0.06, drop = 0.08 } = o
  out.m.face(
    up.map(([x, y]) => [x, y, z] as V3),
    o.deck,
  )
  sweep(out.m, up, [[0, -drop], [over, -drop], [over, h], [-w, h], [-w, fine ? -0.02 : h - 0.02]], z, o.rim, true) // prettier-ignore
}
/** The ribs of a metal roof: thin upright seams across a flat, convex polygon, every `step` metres along its lower edge `a` to `b`. */
export function seams(m: Mesh, poly: readonly V3[], a: V3, b: V3, step: number, p: Paint) {
  const e = unit(add(b, a, -1)),
    n0 = unit(cross(add(poly[1], poly[0], -1), add(poly[2], poly[0], -1))),
    n: V3 = n0[2] < 0 ? [-n0[0], -n0[1], -n0[2]] : n0,
    s = cross(n, e),
    q = poly.map((c): V2 => [dot(add(c, a, -1), e), dot(add(c, a, -1), s)]),
    [lo, hi] = [Math.min(...q.map(c => c[0])), Math.max(...q.map(c => c[0]))],
    f = new Face(a, n, e)
  m.paint(p)
  for (let x = lo + step * 0.5; x < hi - 0.05; x += step) {
    const cuts: number[] = []
    q.forEach(([x0, y0], i) => {
      const [x1, y1] = q[(i + 1) % q.length]
      if (x0 > x !== x1 > x) cuts.push(y0 + ((y1 - y0) * (x - x0)) / (x1 - x0))
    })
    if (cuts.length < 2) continue
    const [v0, v1] = [Math.min(...cuts), Math.max(...cuts)]
    if (v1 - v0 < 0.2) continue
    m.face([f.at(x - 0.014, v0, 0), f.at(x - 0.014, v0, 0.035), f.at(x - 0.014, v1, 0.035), f.at(x - 0.014, v1, 0)])
    m.face([f.at(x + 0.014, v0, 0.035), f.at(x + 0.014, v0, 0), f.at(x + 0.014, v1, 0), f.at(x + 0.014, v1, 0.035)])
    m.face([f.at(x - 0.014, v0, 0.035), f.at(x + 0.014, v0, 0.035), f.at(x + 0.014, v1, 0.035), f.at(x - 0.014, v1, 0.035)])
  }
}
/** A sheet lying in the roof behind a front, its zero over the point (u, s) of the slope, `s` metres behind the wall. */
export const lying = (f: Face, u: number, s: number, eave: number, tan: number) => {
  const c = 1 / Math.hypot(1, tan)
  return new Face(f.at(u, eave + s * tan, -s), [f.n[0] * tan * c, f.n[1] * tan * c, c], f.t)
}
/** Solar panels on a slope, from u0 to u1 and from s0 up to s1 behind the wall, in `n` columns along the slope. */
export function solar(
  m: Mesh,
  f: Face,
  u0: number,
  u1: number,
  s0: number,
  s1: number,
  eave: number,
  tan: number,
  rows: number,
  fine: boolean,
) {
  const g = lying(f, u0, s0, eave, tan),
    h = (s1 - s0) * Math.hypot(1, tan),
    p: Paint = { mat: 'lacquer', tint: '#232a35' }
  for (let i = 0; i < rows; i++) g.block(m, 0, (h * i) / rows + 0.03, u1 - u0, (h * (i + 1)) / rows - 0.03, 0.06, 0.24, p)
  if (!fine) return
  m.paint({ mat: 'metal', tint: '#59616a' })
  for (let u = 1.05; u < u1 - u0 - 0.5; u += 1.05) g.panel(m, u - 0.012, 0.03, u + 0.012, h - 0.03, 0.244)
}
/** The point of the block [x, y] as u along a front and s behind it. */
export const behind = (f: Face, p: V2): V2 => {
  const [u, d] = local(f, p)
  return [u, -d]
}
/** Windows of one kind in rows: their middles along the wall, the lower edges of the rows. */
export const hang = (o: Grid, fine: boolean) => {
  const at = gridAt(o, fine)
  return (us: readonly number[], vs: readonly number[]): Opening[] => vs.flatMap(v => us.map(u => at(u - o.w / 2, v)))
}
/** Bricks standing upright over openings. */
export function lintels(out: Part, f: Face, w: number, us: readonly number[], tops: readonly number[], tint: string, h = 0.24) {
  for (const v of tops) for (const u of us) soldier(out.m, f, u - w / 2 - 0.05, u + w / 2 + 0.05, v, h, 0.006, tint)
}
