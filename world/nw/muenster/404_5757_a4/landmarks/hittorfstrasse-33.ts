// Hittorfstraße 33: a plain dark brick house under a slate mansard, with a three-sided bay through both floors and dormers clad in slate.
//
// MEASURED: outline, ridge and back from the survey and the surface model; the front on two frames of the drive of 2026, about 15 cm.
import type { Paint, V2 } from '../../../../../kit/mesh.ts'
import { Face } from '../../../../../kit/shapes.ts'
import {
  BARE,
  body,
  bump,
  chimney,
  clinker,
  dormerBox,
  foot,
  gap,
  grid,
  house,
  lantern,
  line,
  number,
  odd,
  pipe,
  recess,
  rect,
  skin,
  soldier,
  windows,
  ZINC,
} from './fronts.ts'
import { facet, trim } from './stuck.ts'

const Z = 62.36,
  { f, L } = line([124.86, 81.92], [120.2, 89.41], Z),
  M = -0.6,
  TINT = '#564746',
  ROW = '#463938',
  BRICK = clinker(TINT),
  SLATE: Paint = { mat: 'roof-slate', tint: '#3e4145' },
  PLATE: Paint = { mat: 'metal', tint: '#4d5256' }

export function no33(fine: boolean) {
  const p = (u: number, d: number): V2 => [f.at(u, 0, d)[0], f.at(u, 0, d)[1]],
    BACK = -13.55,
    E = 9.05,
    K = 11.45,
    plan = body(
      'h33',
      f,
      [
        [0, M],
        [L, M],
        [L, BACK],
        [0, BACK],
      ],
      [
        [
          [0, M, E],
          [L, M, E],
          [L, M - 1, K],
          [0, M - 1, K],
        ],
        [
          [0, M - 1, K],
          [L, M - 1, K],
          [L, -5.5, 16.35],
          [0, -5.5, 16.35],
        ],
        [
          [L, -12, 11.9],
          [0, -12, 11.9],
          [0, -5.5, 16.35],
          [L, -5.5, 16.35],
        ],
        [
          [L, BACK, 8.9],
          [0, BACK, 8.9],
          [0, -12, 11.9],
          [L, -12, 11.9],
        ],
      ],
    ),
    out = house(
      plan,
      {
        ...BARE,
        style: 'house-brick',
        wall: BRICK,
        roof: SLATE,
        eave: 0.02,
        verge: 0,
        floors: 2,
        lift: 1.5,
        ground: 3.5,
        storey: 3.5,
        wear: 0.9,
        win: { frame: '#e9e9e4', w: 1.05, h: 1.8, sashes: 2, transom: 0.7, bars: [1, 1] },
      },
      [[p(0, M), p(L, M)]],
      fine,
    ),
    m = out.m,
    w = new Face(f.at(0, 0, M), f.n, f.t),
    W = {
      frame: '#eceae4',
      e: 0.065,
      deep: 0.16,
      side: BRICK,
      sill: clinker(ROW, true),
      ledge: [0.05, 0.1, 0.04] as [number, number, number],
      sashes: [0.5, 0.5],
    },
    low = windows({ ...W, w: 0.95, h: 1.95, light: 0.5, bars: [1, 2] }, fine),
    high = windows({ ...W, w: 0.95, h: 2.1, light: 0.5, bars: [1, 1] }, fine),
    slim = windows({ ...W, w: 0.72, h: 2.1, light: 0.5, bars: [1, 1] }, fine),
    cell = windows({ ...W, w: 0.9, h: 0.55, room: 'dark' }, fine),
    DOOR = [7.36, 8.3, 0.5, 4.62] as const,
    holes = [low(5.5, 2.68), high(5.55, 6.18), slim(7.85, 6.18), cell(5.5, 0.9), gap(...([DOOR[0], DOOR[2], DOOR[1], DOOR[3]] as const))]
  skin(out, w, rect(0, -0.6, L, E), BRICK, holes, fine, 0, 0.35)
  bump(out, w, 0, -0.6, L, E)
  // the bay
  const ring: V2[] = [
      [1.02, M],
      [1.58, 0],
      [2.8, 0],
      [3.34, M],
    ],
    a1 = windows({ ...W, w: 0.56, h: 1.95, light: 0.5, bars: [1, 2], sashes: [1] }, fine),
    a2 = windows({ ...W, w: 0.56, h: 2.1, light: 0.5, bars: [1, 1], sashes: [1] }, fine),
    b1 = windows({ ...W, w: 0.8, h: 1.95, light: 0.5, bars: [1, 2] }, fine),
    b2 = windows({ ...W, w: 0.8, h: 2.1, light: 0.5, bars: [1, 1] }, fine)
  for (let i = 0; i < 3; i++) {
    const g = facet(f, ring[i], ring[i + 1]),
      q = i === 1 ? [b1(g.L / 2, 2.6), b2(g.L / 2, 6.1), cell(g.L / 2, 0.9)] : [a1(g.L / 2, 2.6), a2(g.L / 2, 6.1)]
    skin(out, g.f, rect(0, -0.6, g.L, 8.75), BRICK, q, fine, 0, 0.2)
    bump(out, g.f, 0, -0.6, g.L, 8.75)
    if (fine) {
      odd(out, g.f, [0, 0.1, g.L, 8.4], q, 0.18, ['#453838', '#665653'])
      for (const v of [4.55, 8.2]) soldier(m, g.f, 0.02, g.L - 0.02, v, 0.24, 0.015, ROW)
    }
  }
  // the box of the eaves follows the bay, with a fine row of slats under it
  const path: V2[] = [[0, M], ring[0], [1.62, 0.02], [2.76, 0.02], ring[3], [L, M]]
  trim(
    out,
    f,
    path,
    8.55,
    [
      [-0.1, 0],
      [0.3, 0],
      [0.3, 0.18],
      [0.44, 0.2],
      [0.44, 0.52],
      [-0.3, 0.62],
    ],
    PLATE,
    fine,
  )
  if (fine)
    trim(
      out,
      f,
      path,
      8.95,
      [
        [0.44, 0],
        [0.55, 0.02],
        [0.57, 0.1],
        [0.53, 0.1],
        [0.5, 0.05],
        [0.44, 0.05],
      ],
      ZINC,
      true,
    )
  // slate over the bay
  const r = (q: V2, d: number, v: number) => f.at(q[0], v, d)
  for (let i = 0; i < 3; i++) {
    const [a, b] = [ring[i], ring[i + 1]],
      k = (q: V2): V2 => [2.19 + (q[0] - 2.19) * 0.9, M - 0.85]
    m.face(
      [
        r([2.19 + (a[0] - 2.19) * 1.3, 0], a[1] + 0.42, 9.1),
        r([2.19 + (b[0] - 2.19) * 1.3, 0], b[1] + 0.42, 9.1),
        r(k(b), M - 0.9, 11.25),
        r(k(a), M - 0.9, 11.25),
      ],
      SLATE,
    )
  }
  // dormers
  for (const [a, b, n] of [
    [1.42, 2.96, 0.95],
    [4.75, 6.05, 0.72],
    [7.15, 8.35, 0.62],
  ])
    dormerBox(
      out,
      w,
      {
        u0: a,
        u1: b,
        v0: 9.5,
        v1: 11.35,
        eave: E,
        tan: 2.4,
        skin: SLATE,
        lid: PLATE,
        over: 0.14,
        list: [windows({ ...W, w: n, h: 1.25, side: PLATE, sill: PLATE, deep: 0.05, sashes: [1] }, fine)((a + b) / 2, 9.75)],
      },
      fine,
    )
  if (fine) {
    odd(out, w, [0, 0.1, L, 8.4], holes, 0.18, ['#453838', '#665653'])
    soldier(m, w, 4.95, 6.05, 4.64, 0.24, 0.012, ROW)
    soldier(m, w, 4.98, 6.12, 8.29, 0.24, 0.012, ROW)
    soldier(m, w, 7.4, 8.3, 8.29, 0.24, 0.012, ROW)
    const back = recess(out, w, DOOR[0], DOOR[2], DOOR[1], DOOR[3], 0.5, BRICK, { mat: 'stone', tint: '#8f8c84' })
    out.on(
      back,
      grid(
        {
          w: DOOR[1] - DOOR[0],
          h: DOOR[3] - DOOR[2],
          cols: [
            [
              0,
              [
                [3.05, 'wood'],
                [0, 'glass'],
              ],
            ],
          ],
          frame: { mat: 'wood', tint: '#4a2f25' },
          e: 0.07,
          deep: -0.02,
          side: BRICK,
          door: { mat: 'wood', tint: '#4d3026' },
          leaf: 'panels',
          room: 'hall',
          hand: -1,
        },
        true,
      ),
      0,
      0,
      0,
    )
    w.block(m, 7.2, 0.17, 8.46, 0.5, 0, 0.34, { mat: 'stone', tint: '#96928a' })
    w.block(m, 7.2, -0.2, 8.46, 0.17, 0, 0.66, { mat: 'stone', tint: '#928e86' })
    lantern(out, w, 6.9, 2.9)
    number(out, w, 6.9, 2.55, '33')
    foot(out, w, L, 0.6)
    pipe(out, w, 0.1, 8.7, 0, 0.4)
    pipe(out, w, L - 0.1, 8.7, 0, 0.4)
  }
  const [x, y] = f.at(3.6, 0, -6.2)
  chimney(out, x, y, Z + 15.4, Z + 17.2, 0.9, 0.55, Math.atan2(f.t[1], f.t[0]), BRICK)
  return out
}
