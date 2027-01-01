// What the four clinker houses nos. 17 to 21a share (about 1925): many-paned white windows under upright bricks, grooved corner strips,
// label moulds, and doors under an arch that is filled with bricks laid askew.
import type { Opening } from '../../../../../kit/classical.ts'
import type { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2 } from '../../../../../kit/mesh.ts'
import type { Face } from '../../../../../kit/shapes.ts'
import { arch, clinker, fan, gap, grid, leaf, recess, rect, sunk, teeth, weave, windows, type Win } from './fronts.ts'

export const TINT = '#594a47',
  BRICK = clinker(TINT),
  ROW = '#3d3534', // the darkest stones went into the rows that stand upright
  FRAME = '#e9e8e2',
  SOFFIT: Paint = { mat: 'plaster', tint: '#8f8672' },
  GUTTER: Paint = { mat: 'plain', tint: '#24282b' },
  PIPE: Paint = { mat: 'paint', tint: '#39423f' },
  OAK: Paint = { mat: 'wood', tint: '#a8662f' },
  FLOOR: Paint = { mat: 'paving', tint: '#8d877c' }
/** Windows of this row: `n` sashes, small panes, the upper lights two panes high. */
export const panes = (w: number, h: number, n: number, fine: boolean, more: Partial<Win> = {}) =>
  windows(
    {
      w,
      h,
      sashes: Array.from({ length: n }, () => 1 / n),
      light: h > 1.2 ? h * 0.38 : 0,
      bars: [2, h > 1.2 ? 3 : 2],
      lights: [2, 2],
      frame: FRAME,
      e: 0.045,
      deep: 0.1,
      side: BRICK,
      sill: clinker(ROW, true),
      ledge: [0.05, 0.1, 0.06],
      ...more,
    },
    fine,
  )
/** Stones that came out of the kiln darker or redder than the rest. */
export const MIXED = ['#452f2b', '#3c2c2a', '#7d564c', '#70493f'] as const
/** Cellar windows behind leaded diamonds. */
export const cellar = (w: number, h: number, fine: boolean) =>
  windows(
    {
      w,
      h,
      sashes: [0.5, 0.5],
      lattice: [0.2, 0.3],
      frame: '#a9aba6',
      e: 0.05,
      deep: 0.16,
      side: BRICK,
      sill: clinker(ROW, true),
      ledge: [0.03, 0.08, 0],
      room: 'dark',
    },
    fine,
  )
/** A mould over a window that turns down at both ends, and the upright bricks under it. */
export function hood(m: Mesh, f: Face, u0: number, u1: number, top: number, v: number) {
  const ROWS = clinker(ROW, true)
  f.block(m, u0 - 0.27, v, u1 + 0.27, v + 0.1, 0, 0.075, ROWS)
  for (const u of [u0 - 0.27, u1 + 0.19]) f.block(m, u, top - 0.22, u + 0.08, v, 0, 0.055, ROWS)
  f.block(m, u0 - 0.12, top, u1 + 0.12, top + 0.23, 0, 0.012, ROWS)
}
/** The sunk field under a window, filled with a weave of bricks. `sunkAt` is its hole. */
export const field = (u0: number, v0: number, u1: number, v1: number) => gap(u0, v0, u1, v1)
export function woven(m: Mesh, f: Face, u0: number, v0: number, u1: number, v1: number) {
  sunk(m, f, u0, v0, u1, v1, 0.05, BRICK)
  weave(m, f, rect(u0, v0, u1, v1), -0.05, ROW)
}
/** The front door: a deep square opening, teeth over it, and a round arch whose field is woven. `c` is its middle, `v` its threshold. */
export function portal(out: Part, f: Face, c: number, v: number, fine: boolean, door: Paint = OAK): Opening {
  const m = out.m,
    [u0, u1, top] = [c - 0.55, c + 0.55, 2.63],
    SPRING = 3.06
  if (!fine) {
    f.panel(m, u0, v, u1, top, 0.02, { mat: 'plain', tint: '#2a211d' })
    return gap(u0, v, u1, top)
  }
  const back = recess(out, f, u0, v, u1, top, 0.62, BRICK, FLOOR)
  out.on(
    back,
    grid(
      {
        w: 1.1,
        h: top - v,
        cols: [
          [
            0,
            [
              [2.08, 'wood'],
              [0, 'glass'],
            ],
          ],
        ],
        frame: { mat: 'wood', tint: '#6d4526' },
        e: 0.07,
        deep: 0,
        side: BRICK,
        door,
        leaf: 'flat',
        room: 'hall',
        hand: 1,
      },
      true,
    ),
    0,
    0,
    0,
  )
  // the star in the door, cut out of boards that run towards it from all sides
  const [x, y] = [0.55, 1.32],
    star: V2[] = Array.from({ length: 8 }, (_, i) => {
      const a = (i * Math.PI) / 4,
        r = i % 2 ? 0.065 : 0.19
      return [x + Math.cos(a) * r, y + Math.sin(a) * r]
    })
  m.face(
    star.map(q => back.at(q[0], q[1], 0.004)),
    { mat: 'plain', tint: '#17130f' },
  )
  const LINE: Paint = { mat: 'plain', tint: '#5a3617' }
  for (let k = 1; k < 5; k++)
    for (const [sx, sy] of [
      [1, 1],
      [-1, 1],
      [1, -1],
      [-1, -1],
    ]) {
      const a: V2 = [x + sx * 0.1 * k, y + sy * 0.03],
        b: V2 = [x + sx * 0.03, y + sy * 0.17 * k]
      const n = 0.008
      m.face(
        (sx * sy > 0 ? [a, [a[0] + n, a[1] + n], [b[0] + n, b[1] + n], b] : [b, [b[0] + n, b[1] + n], [a[0] + n, a[1] + n], a]).map(q =>
          back.at(q[0], q[1], 0.003),
        ),
        LINE,
      )
    }
  // threshold
  f.block(m, u0 - 0.05, v - 0.16, u1 + 0.05, v, -0.3, 0.3, { mat: 'concrete', tint: '#8f8a80' })
  // arch
  const R = 0.56,
    half: V2[] = [
      [c - R, SPRING - 0.05],
      [c + R, SPRING - 0.05],
      ...Array.from({ length: 13 }, (_, i): V2 => [c + Math.cos((i * Math.PI) / 12) * R, SPRING + Math.sin((i * Math.PI) / 12) * R]),
    ]
  weave(m, f, half, 0.004, TINT, 0.09)
  arch(m, f, c, SPRING, R, R + 0.13, 0.03, TINT)
  arch(m, f, c, SPRING, R + 0.13, R + 0.23, 0.075, ROW)
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [c - R - 0.23, c - R - 0.13] : [c + R + 0.13, c + R + 0.23]
    f.block(m, a, 2.3, b, SPRING, 0, 0.075, clinker(ROW, true))
  }
  f.block(m, u0 - 0.1, 2.86, u1 + 0.1, 2.98, 0, 0.05, clinker(TINT, true))
  teeth(m, f, u0 - 0.08, u1 + 0.08, 2.67, 0.19, 0.05, clinker(ROW, true), 0.15)
  return gap(u0, v, u1, top)
}
/** The fan of bricks over a cellar window. */
export const over = (m: Mesh, f: Face, u0: number, u1: number, v: number) => fan(m, f, u0 - 0.06, u1 + 0.06, v, v + 0.42, 0.2, 0.004, TINT)
/** Dark louvred shutters. */
export const louvre = (w: number, h: number, tint: string, fine: boolean) => leaf(w, h, { mat: 'paint', tint }, fine)
