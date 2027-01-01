// Small things the plainer houses of Hittorfstraße share: frames of stone, steps, doors in a recess, a wall beside the front.
import type { Mesh, Paint, V2 } from '../../../../../kit/mesh.ts'
import { Face } from '../../../../../kit/shapes.ts'
import type { Part } from '../../../../../kit/landmark.ts'
import { bar, flank, grid, recess, skin, type Grid, type P3 } from './fronts.ts'

/** A point of the block for u and d of a front. */
export const spot = (f: Face, u: number, d: number): V2 => [f.at(u, 0, d)[0], f.at(u, 0, d)[1]]
/** The line a house leaves open for a front made by hand. */
export const open = (f: Face, u0: number, u1: number, d: number): [V2, V2] => [spot(f, u0, d), spot(f, u1, d)]
/** The sheet `d` in front of another. */
export const shift = (f: Face, d: number) => new Face(f.at(0, 0, d), f.n, f.t)
/** A frame round an opening, `e` wide, `d` proud; the foot is `foot` high (0 leaves it out). */
export function surround(m: Mesh, f: Face, u0: number, v0: number, u1: number, v1: number, e: number, d: number, p: Paint, foot = e) {
  f.block(m, u0 - e, v0 - foot, u0, v1 + e, 0, d, p)
  f.block(m, u1, v0 - foot, u1 + e, v1 + e, 0, d)
  f.block(m, u0, v1, u1, v1 + e, 0, d)
  if (foot) f.block(m, u0, v0 - foot, u1, v0, 0, d)
}
/** Steps in front of a door: from the height v down, `n` of them, the top one `deep`. */
export function steps(out: Part, f: Face, u0: number, u1: number, v: number, n: number, deep: number, p: Paint, low = -0.25) {
  const h = v / n
  for (let i = 0; i < n; i++) {
    const d = deep + i * 0.29
    f.block(out.m, u0, i + 1 < n ? v - (i + 1) * h : low, u1, v - i * h, 0, d, p)
    f.block(out.hit, u0, low, u1, v - i * h, 0, d, 'plain')
  }
}
/** A door at the back of a recess. */
export function entrance(
  out: Part,
  f: Face,
  u0: number,
  v0: number,
  u1: number,
  v1: number,
  depth: number,
  side: Paint,
  cols: Grid['cols'],
  o: Partial<Grid> & { frame: Paint },
) {
  const back = recess(out, f, u0, v0, u1, v1, depth, side, { mat: 'stone', tint: '#8f8c84' })
  out.on(back, grid({ w: u1 - u0, h: v1 - v0, cols, side, e: 0.07, deep: -0.02, leaf: 'panels', room: 'hall', ...o }, true), 0, 0, 0)
  return back
}
/** A plastered wall beside a front, where the house stands higher or further forward than its neighbour. */
export function cheekWall(
  out: Part,
  f: Face,
  u: number,
  d0: number,
  d1: number,
  side: 'left' | 'right',
  ring: (L: number) => V2[],
  p: Paint,
  fine: boolean,
) {
  const g = flank(f, u, d0, d1, side)
  skin(out, g.f, ring(g.L), p, [], fine, 0.02, 0)
  return g
}
/** A flat roof on a box: its edge, the walls from v0 to v1 and a lid. */
export function box(
  m: Mesh,
  f: Face,
  u0: number,
  u1: number,
  d0: number,
  d1: number,
  v0: number,
  v1: number,
  wall: Paint,
  lid: Paint,
  over = 0.1,
) {
  f.block(m, u0, v0, u1, v1, d0, d1, wall)
  m.face([f.at(u1, v0, d0), f.at(u0, v0, d0), f.at(u0, v1, d0), f.at(u1, v1, d0)], wall)
  const [a, b, c, e] = [u0 - over, u1 + over, d0 - over, v1 + 0.12]
  f.block(m, a, v1, b, e, c, d1 + over, lid)
  m.face([f.at(b, v1, c), f.at(a, v1, c), f.at(a, e, c), f.at(b, e, c)], lid)
}
/** A handrail that follows a line of points (u, v), with a rod down to the steps below every 12 cm. */
export function handrail(m: Mesh, f: Face, d: number, line: readonly V2[], foot: (u: number) => number, p: Paint, e = 0.03, pitch = 0.13) {
  const g = shift(f, d)
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = [line[i], line[i + 1]]
    bar(m, g, a, b, e, -e / 2, e / 2, p)
    const n = Math.max(1, Math.round(Math.abs(b[0] - a[0]) / pitch))
    for (let k = 0; k <= n; k++) {
      const u = a[0] + ((b[0] - a[0]) * k) / n,
        v = a[1] + ((b[1] - a[1]) * k) / n
      g.block(m, u - 0.007, foot(u), u + 0.007, v, -0.007, 0.007, p)
    }
  }
}
/** A hipped roof whose ridge runs away from the street: at `u` from depth d0 back to d1, `v` high. */
export const hipBack = (
  [u0, u1, front, back]: readonly [number, number, number, number],
  eave: number,
  r: { u: number; d0: number; d1: number; v: number },
): P3[][] => {
  const a: P3 = [u0, front, eave],
    b: P3 = [u1, front, eave],
    c: P3 = [u1, back, eave],
    d: P3 = [u0, back, eave],
    p: P3 = [r.u, r.d0, r.v],
    q: P3 = [r.u, r.d1, r.v]
  return [
    [a, b, p],
    [b, c, q, p],
    [c, d, q],
    [d, a, p, q],
  ]
}
