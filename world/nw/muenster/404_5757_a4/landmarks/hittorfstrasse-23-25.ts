// Hittorfstraße 23 and 25: a pair of red brick houses (about 1910) whose windows sit in broad frames of stone. No. 23 has a hipped wing and
// slate-blue shutters, no. 25 a gable with a half-round window; both have a bay with a roof of its own, a small porch roof on stone corbels
// and a dormer hung with orange tiles.
//
// MEASURED: outlines and ridge from the survey and the surface model; openings on a photo of 2019 and on the drive of 2026, laid flat to
// scale, about 10 cm. Trees hide the ground floor of no. 23 and the gable of no. 25 in the photo; there the drive alone speaks, 20 cm.
// The plaque on no. 23 is left without its text.
import { Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2 } from '../../../../../kit/mesh.ts'
import { Face } from '../../../../../kit/shapes.ts'
import {
  BARE,
  body,
  box2,
  bump,
  chimney,
  clinker,
  cove,
  dormerLean,
  fan,
  flank,
  foot,
  gap,
  grid,
  house,
  leaf,
  lean,
  line,
  number,
  odd,
  pipe,
  recess,
  rect,
  roofOver,
  skin,
  soldier,
  teeth,
  windows,
  wing,
  type Slope,
  type Win,
} from './fronts.ts'
import { GUTTER } from './klinker.ts'

const TINT = '#755249',
  ROW = '#70443d',
  BRICK = clinker(TINT),
  MIXED = ['#6a3f3a', '#925d54', '#77463f', '#9c6a5f'] as const,
  GREY: Paint = { mat: 'stone', tint: '#a29d90' },
  CREAM: Paint = { mat: 'stone', tint: '#c9bd98' },
  TILE: Paint = { mat: 'roof-tile', tint: '#7f3b30' },
  ORANGE: Paint = { mat: 'roof-slate', tint: '#b8603c' },
  SOFFIT: Paint = { mat: 'plaster', tint: '#8b8470' },
  COPPER: Paint = { mat: 'copper', tint: '#7fa890' },
  LEAD: Paint = { mat: 'metal', tint: '#55595a' },
  OAK: Paint = { mat: 'wood', tint: '#7d4f2b' },
  SLATE = '#232e35',
  LEVELS = [
    { v: 9.55, in: [0, 0, 0, 0] },
    { v: 10.35, in: [1.25, 1.25, 1.1, 0] },
  ] as const,
  slopeAt = (at: number): Slope => ({ at, eave: 9.15, tan: 0.93 })

const sash = (w: number, h: number, n: number, fine: boolean, stone: Paint | null, more: Partial<Win> = {}) =>
    windows(
      {
        w,
        h,
        sashes: Array.from({ length: n }, () => 1 / n),
        light: h > 1.3 ? h * 0.34 : 0,
        bars: [2, h > 1.3 ? 3 : 2],
        lights: [2, 2],
        frame: '#e9e9e4',
        e: 0.045,
        deep: 0.14,
        side: stone ?? BRICK,
        sill: stone ? null : clinker(ROW, true),
        ...(stone ? { stone: { e: 0.18, foot: 0.2, d: 0.03, p: stone } } : {}),
        ...more,
      },
      fine,
    ),
  cell = (w: number, h: number, fine: boolean) =>
    windows(
      {
        w,
        h,
        sashes: [0.5, 0.5],
        lattice: [0.19, 0.28],
        frame: '#b9bab4',
        e: 0.045,
        deep: 0.16,
        side: BRICK,
        sill: clinker(ROW, true),
        ledge: [0.03, 0.08, 0],
        room: 'dark',
      },
      fine,
    )
/** The door lies deep in the wall under a small roof on corbels. u0, u1: the opening. */
function porch(
  out: Part,
  w: Face,
  u0: number,
  u1: number,
  fine: boolean,
  stone: Paint,
  tile: Paint,
  corbels: readonly number[],
  roof: readonly [number, number],
) {
  const m = out.m,
    V = 0.32,
    TOP = 2.86
  lean(
    out,
    w,
    { u0: roof[0], u1: roof[1], d: 0.42, at: 0, low: 3.24, high: 3.98, over: 0.14, tile, soffit: stone, edge: stone, th: 0.07 },
    fine,
  )
  w.block(m, roof[0], 2.94, roof[1], 3.22, 0, 0.44, stone)
  for (const u of corbels)
    for (const [v0, v1, d] of [
      [2.68, 2.94, 0.36],
      [2.44, 2.68, 0.24],
      [2.2, 2.44, 0.12],
    ])
      w.block(m, u, v0, u + 0.34, v1, 0, d, stone)
  if (!fine) {
    w.panel(m, u0, V, u1, TOP, 0.02, { mat: 'plain', tint: '#2b1f17' })
    return gap(u0, V, u1, TOP)
  }
  const back = recess(out, w, u0, V, u1, TOP, 0.75, BRICK, { mat: 'paving', tint: '#8d877c' })
  out.on(
    back,
    grid(
      {
        w: u1 - u0,
        h: TOP - V,
        cols: [
          [
            0,
            [
              [2, 'wood'],
              [0, 'glass'],
            ],
          ],
        ],
        frame: OAK,
        e: 0.08,
        deep: 0,
        side: BRICK,
        door: OAK,
        leaf: 'boards',
        room: 'hall',
        hand: 1,
      },
      true,
    ),
    0,
    0,
    0,
  )
  const LINE: Paint = { mat: 'plain', tint: '#4b2c15' },
    c = (u1 - u0) / 2
  // diamonds in the light over the door, a star below
  for (const s of [-1, 1])
    for (const k of [-0.3, 0, 0.3]) {
      const a: V2 = [c + k - s * 0.15, 2.06],
        b: V2 = [c + k + s * 0.15, 2.48]
      m.face(
        [a, [a[0] + 0.02, a[1]], [b[0] + 0.02, b[1]], b].map(q => back.at(q[0], q[1], 0.01)),
        LINE,
      )
    }
  for (let k = 1; k < 6; k++)
    for (const [sx, sy] of [
      [1, 1],
      [-1, 1],
      [1, -1],
      [-1, -1],
    ]) {
      const a: V2 = [c + sx * 0.085 * k, 1.1],
        b: V2 = [c, 1.1 + sy * 0.15 * k],
        q: V2[] = sx * sy > 0 ? [a, [a[0], a[1] + 0.02], [b[0], b[1] + 0.02], b] : [b, [b[0], b[1] + 0.02], [a[0], a[1] + 0.02], a]
      m.face(
        q.map(p => back.at(p[0], p[1], 0.02)),
        LINE,
      )
    }
  w.block(m, u0, V - 0.16, u1, V, -0.3, 0.32, { mat: 'concrete', tint: '#8f8a80' })
  w.block(m, u0, V - 0.34, u1, V - 0.16, 0, 0.62, { mat: 'concrete', tint: '#8a857b' })
  return gap(u0, V, u1, TOP)
}
/** The bay: its front at d = 0, its window in the middle, its flanks with a narrow one. */
function bay(
  out: Part,
  f: Face,
  u0: number,
  u1: number,
  M: number,
  fine: boolean,
  stone: Paint,
  tile: Paint,
  shut: readonly [number, number],
  far: boolean,
) {
  const m = out.m,
    c = (u0 + u1) / 2,
    TOP = 5.62,
    big = sash(1.45, 1.66, 3, fine, stone, { shutter: '#d9dad5' }),
    slim = sash(0.54, 1.66, 1, fine, stone, { shutter: '#d9dad5' }),
    low = [big(c, 3.44, shut[0]), cell(1.3, 0.62, fine)(c, 1.56)]
  skin(out, f, rect(u0, -0.6, u1, TOP), BRICK, low, fine, 0, 0.3)
  bump(out, f, u0, -0.6, u1, TOP)
  if (fine) {
    odd(out, f, [u0, 0.1, u1, 5.3], low, 0.2, MIXED)
    fan(m, f, c - 0.72, c + 0.72, 2.2, 2.5, 0.16, 0.004, ROW)
  }
  for (const side of ['left', 'right'] as const) {
    const g = flank(f, side === 'left' ? u0 : u1, M, 0, side),
      q = [slim(g.L / 2, 3.44, shut[1]), cell(0.4, 0.62, fine)(g.L / 2, 1.56)]
    skin(out, g.f, rect(0, -0.6, g.L, TOP), BRICK, side === 'left' || far ? q : [], fine, 0, 0.2)
    bump(out, g.f, 0, -0.6, g.L, TOP)
    if (fine) {
      soldier(m, g.f, 0, g.L, 2.46, 0.12, 0.05, ROW)
      if (side === 'left' || far) fan(m, g.f, g.L / 2 - 0.26, g.L / 2 + 0.26, 2.2, 2.46, 0.1, 0.004, ROW)
    }
  }
  lean(out, f, { u0, u1, d: 0, at: M, low: 5.6, high: 6.6, over: 0.42, tile, soffit: SOFFIT, edge: GUTTER, th: 0.08 }, fine)
  cove(
    out,
    f,
    [
      [u0, M],
      [u0, 0],
      [u1, 0],
      [u1, M],
    ],
    5.42,
    5.5,
    0.42,
    SOFFIT,
    fine,
    GUTTER,
    0.16,
  )
  if (fine) {
    soldier(m, f, u0, u1, 2.5, 0.12, 0.05, ROW)
    foot(out, f, u1, 0.6)
  }
}
const raise = (
  id: string,
  f: Face,
  L: number,
  M: number,
  back: number,
  ridge: readonly [number, number],
  left: boolean,
  cut: readonly [number, number],
  fine: boolean,
) => {
  const p = (u: number, d: number): V2 => [f.at(u, 0, d)[0], f.at(u, 0, d)[1]],
    levels = left ? LEVELS : LEVELS.map(l => ({ ...l, in: [l.in[0], l.in[1], 0, 0] as const }))
  return house(
    body(id, f, box2(0, M, L, back), roofOver([0, L, M, back], levels, { from: ridge[0], to: L, d: -6.95, v: ridge[1] }, cut)),
    {
      ...BARE,
      style: 'house-brick',
      wall: BRICK,
      roof: TILE,
      eave: 0.7,
      verge: 0,
      floors: 2,
      lift: 1.9,
      ground: 3.3,
      storey: 3.2,
      wear: 0.9,
      win: { frame: '#e9e9e4', w: 1.05, h: 1.6, sashes: 2, transom: 0.64, bars: [2, 2] },
    },
    // no. 23 stands free on its left: that side is built below
    left
      ? [
          [p(0, M), p(L, M)],
          [p(0, M), p(0, back)],
        ]
      : [[p(0, M), p(L, M)]],
    fine,
  )
}
/** A dormer hung with orange tiles on the front slope, its sides flat and wide. */
const orange = (out: Part, f: Face, s: Slope, u0: number, u1: number, v0: number, v1: number, fine: boolean) => {
  dormerLean(
    out,
    f,
    s,
    {
      u0,
      u1,
      v0,
      v1,
      rise: 0.12,
      front: ORANGE,
      cheek: ORANGE,
      tile: LEAD,
      soffit: GUTTER,
      over: 0.14,
      list: [
        sash(u1 - u0 - 0.52, v1 - v0 - 0.42, 2, fine, null, {
          light: 0,
          bars: [2, 3],
          deep: 0.06,
          side: { mat: 'paint', tint: '#e5e4de' },
          sill: LEAD,
        })((u0 + u1) / 2, v0 + 0.14),
      ],
    },
    fine,
  )
}

export function no23(fine: boolean) {
  const { f, L } = line([150.31, 42.52], [145.1, 50.64], 62.42),
    M = -1.25,
    S = slopeAt(M),
    w = new Face(f.at(0, 0, M), f.n, f.t),
    out = raise('h23', f, L, M, -12.73, [4.2, 14.4], true, [4.85, 8.72], fine),
    m = out.m,
    door = porch(out, w, 0.72, 2.05, fine, { mat: 'stone', tint: '#8b8573' }, TILE, [0.24, 2.05], [0.18, 2.5])
  const holes = [
    sash(1.7, 1.72, 3, fine, GREY)(2.45, 6.72),
    sash(1.55, 1.72, 3, fine, GREY)(6.98, 6.72),
    sash(0.53, 0.72, 2, fine, GREY, { light: 0, bars: [1, 1] })(1.24, 4.2),
    sash(1.1, 1.66, 2, fine, GREY)(3.1, 3.35),
    cell(0.8, 0.9, fine)(3.38, 1.05),
    door,
  ]
  skin(out, w, rect(0, -0.6, L, 9.6), BRICK, holes, fine, 0, 0.35)
  bump(out, w, 0, -0.6, L, 9)
  const blue = leaf(0.86, 1.84, { mat: 'paint', tint: SLATE }, fine, 0.7)
  for (const u of [0.63, 3.45, 5.24, 7.96]) out.on(w, blue, u, 6.68)
  if (fine) {
    odd(out, w, [0, 0.1, 4.6, 8.8], holes, 0.2, MIXED)
    odd(out, w, [4.7, 6.7, L, 8.8], holes, 0.2, MIXED)
    fan(m, w, 2.9, 3.86, 1.96, 2.36, 0.16, 0.004, ROW)
    soldier(m, w, 2.5, 4.67, 2.46, 0.12, 0.04, ROW)
    // the plaque
    w.block(m, 0.8, 5.66, 1.68, 6.3, 0, 0.03, { mat: 'stone', tint: '#d8d8d4' })
    number(out, w, 0.5, 2, '23')
    pipe(out, w, 4.44, 9.4, 5.7, 0.62, ZINCISH)
    foot(out, w, 4.6, 0.5)
  }
  bay(out, f, 4.67, 8.84, M, fine, GREY, TILE, [0, 0], false)

  // the wing
  const D = M - 0.02,
    g = new Face(f.at(0, 0, D + 0.02), f.n, f.t),
    U0 = 4.85,
    U1 = 8.72,
    up = sash(0.86, 1.0, 2, fine, GREY, { bars: [2, 2] }),
    pair = [up(6.05, 10.12), up(7.58, 10.12)]
  skin(out, g, rect(U0, 9.2, U1, 12.25), BRICK, pair, fine, 0.02, 0)
  wing(
    out,
    f,
    S,
    { u0: U0, u1: U1, d: D + 0.02, v: 12.3, top: 14.35, hip: 1.85, over: 0.46, wall: BRICK, tile: TILE, soffit: SOFFIT, gutter: GUTTER },
    fine,
  )
  const dark = leaf(0.5, 1.12, { mat: 'paint', tint: SLATE }, fine)
  for (const u of [5.08, 6.56, 8.05]) out.on(g, dark, u, 10.06, 0.05)
  if (fine) {
    soldier(m, g, U0, U1, 11.66, 0.2, 0.06, ROW)
    odd(out, g, [U0, 9.4, U1, 11.5], pair, 0.18, MIXED)
  }
  orange(out, f, S, 2.2, 3.72, 10.02, 11.62, fine)
  // the side over the garage: a stair window in three parts and two small ones further back, all set deep
  {
    const g = flank(f, 0, -12.73, M, 'left'),
      deep = { light: 0, deep: 0.28, sill: clinker(ROW) },
      small = sash(0.9, 1.62, 1, fine, null, { ...deep, bars: [2, 4] }),
      low = sash(0.9, 1.7, 1, fine, null, { ...deep, bars: [2, 4] }),
      stair = (h: number, sill: boolean) => sash(1.04, h, 2, fine, null, { ...deep, bars: [1, 3], ...(sill ? {} : { sill: null }) }),
      wall = [
        small(2.35, 6.48),
        low(2.48, 3.08),
        stair(1.7, true)(5.65, 3.08),
        stair(1.7, false)(5.65, 4.78),
        stair(1.8, false)(5.65, 6.48),
      ]
    skin(out, g.f, rect(0, -0.6, g.L, 9.6), BRICK, wall, fine, 0, 0.35)
    bump(out, g.f, 0, -0.6, g.L, 9)
    if (fine) odd(out, g.f, [0, 0.1, g.L, 8.8], wall, 0.2, MIXED)
  }
  // the eaves end beside the wing and begin again behind it
  cove(
    out,
    f,
    [
      [0, -12.73],
      [0, M],
      [U0, M],
    ],
    9.02,
    9.04,
    0.7,
    SOFFIT,
    fine,
    GUTTER,
    0.34,
  )
  cove(
    out,
    f,
    [
      [U1, M],
      [L, M],
    ],
    9.02,
    9.04,
    0.7,
    SOFFIT,
    fine,
    GUTTER,
    0.34,
  )
  const [x, y] = f.at(8.3, 0, -7.4)
  chimney(out, x, y, 62.4 + 13, 62.4 + 15.5, 0.95, 0.55, Math.atan2(f.t[1], f.t[0]), BRICK)
  return out
}
const ZINCISH: Paint = { mat: 'paint', tint: '#848c8f' }

/** The lean-to behind no. 23: the survey lets its roof rise through the eaves of the house; here it ends below them. */
export function back23(fine: boolean) {
  const { f, L } = line([132.88, 42.83], [135.67, 38.32], 62.42),
    D = -1.9
  return house(
    body('h23b', f, box2(0, 0, L, D), [
      [
        [0, 0, 6.42],
        [L, 0, 6.42],
        [L, D, 8.5],
        [0, D, 8.5],
      ],
    ]),
    {
      ...BARE,
      style: 'house-brick',
      wall: BRICK,
      roof: TILE,
      eave: 0.3,
      verge: 0.1,
      floors: 2,
      lift: 0.4,
      ground: 2.9,
      storey: 2.9,
      win: { frame: '#e9e9e4', w: 1, h: 1.4, sashes: 2, transom: 0, bars: [1, 2] },
    },
    [],
    fine,
  )
}

export function no25(fine: boolean) {
  const { f, L } = line([145.15, 50.56], [140.83, 57.57], 62.38),
    M = -1.31,
    S = slopeAt(M),
    w = new Face(f.at(0, 0, M), f.n, f.t),
    out = raise('h25', f, L, M, -12.75, [0, 14.4], false, [4.12, L], fine),
    m = out.m,
    door = porch(out, w, 0.12, 1.12, fine, CREAM, COPPER, [1.3], [-0.1, 1.72]),
    U0 = 4.12,
    U1 = 8.22,
    C = (U0 + U1) / 2
  const holes = [
    sash(1.3, 1.62, 3, fine, CREAM)(1.57, 6.82),
    sash(1.42, 1.62, 3, fine, CREAM)(C - 0.1, 6.82),
    sash(0.42, 0.72, 1, fine, CREAM, { light: 0, bars: [2, 2] })(0.55, 4.28),
    sash(0.82, 1.66, 2, fine, CREAM, { shutter: '#d9dad5' })(2.42, 3.48, 0.56),
    cell(0.72, 0.62, fine)(2.5, 1.56),
    door,
  ]
  skin(out, w, rect(0, -0.6, L, 9.6), BRICK, holes, fine, 0, 0.35)
  bump(out, w, 0, -0.6, L, 9)
  if (fine) {
    odd(out, w, [0, 0.1, 3.8, 8.8], holes, 0.2, MIXED)
    odd(out, w, [3.9, 6.7, L, 9.6], holes, 0.2, MIXED)
    fan(m, w, 2.14, 2.86, 2.2, 2.46, 0.14, 0.004, ROW)
    soldier(m, w, 1.66, 3.88, 2.46, 0.12, 0.04, ROW)
    number(out, w, 1.5, 2.1, '25')
    pipe(out, w, 3.5, 9.4, 0, 0.62, { mat: 'paint', tint: '#3d3a37' })
    foot(out, w, 3.9, 0.5)
  }
  bay(out, f, 3.88, 7.63, M, fine, CREAM, COPPER, [0, 0.42], true)

  // the gable
  const BASE = 12.3,
    TOP = 14.45,
    R = 0.42,
    up = sash(0.68, 1.16, 2, fine, CREAM, { light: 0, bars: [1, 3] }),
    half = windows({ w: 2 * R, h: 0.62, sashes: [1], bars: [3, 2], frame: '#e9e9e4', e: 0.04, deep: 0.12, side: CREAM, sill: null }, fine)(
      C,
      12.78,
    ),
    pair = [up(C - 0.76, 10.14), up(C + 0.76, 10.14)]
  skin(
    out,
    w,
    [
      [U0, 9.2],
      [U1, 9.2],
      [U1, BASE],
      [C, TOP],
      [U0, BASE],
    ],
    BRICK,
    [...pair, half],
    fine,
    0.02,
    0,
  )
  wing(
    out,
    f,
    S,
    {
      u0: U0,
      u1: U1,
      d: M + 0.02,
      v: BASE,
      top: TOP,
      over: 0.2,
      fore: 0.42,
      wall: BRICK,
      tile: TILE,
      soffit: { mat: 'wood', tint: '#5d4a3c' },
    },
    fine,
  )
  if (fine) {
    const g = new Face(f.at(0, 0, M + 0.02), f.n, f.t)
    odd(out, g, [U0, 9.4, U1, 11.6], pair, 0.18, MIXED)
    // the half-round window in its frame of stone: the corners of the square opening are closed, an arch lies on top
    for (const s of [-1, 1])
      for (let i = 0; i < 5; i++) {
        const [a, b] = [(i * Math.PI) / 10, ((i + 1) * Math.PI) / 10],
          q = (t: number): V2 => [C + s * Math.cos(t) * R, 12.98 + Math.sin(t) * R],
          ring: V2[] = [q(a), [C + s * R, 13.4], q(b)]
        m.face(
          (s > 0 ? ring : [...ring].reverse()).map(p => g.at(p[0], p[1], 0.012)),
          CREAM,
        )
      }
    ringOf(m, g, C, 12.98, R, R + 0.18, 0.04)
    g.block(m, C - R - 0.18, 12.58, C + R + 0.18, 12.78, 0, 0.04, CREAM)
    for (const s of [-1, 1])
      g.block(m, Math.min(C + s * R, C + s * (R + 0.18)), 12.78, Math.max(C + s * R, C + s * (R + 0.18)), 12.98, 0, 0.04, CREAM)
    // the cornice under it with its row of teeth
    g.block(m, U0, 11.86, U1, 11.95, 0, 0.05, clinker(ROW))
    teeth(m, g, U0, U1, 11.95, 0.14, 0.07, BRICK, 0.19)
    g.block(m, U0 - 0.06, 12.09, U1 + 0.06, 12.18, 0, 0.13, clinker(ROW))
    g.block(m, U0 - 0.1, 12.18, U1 + 0.1, 12.28, 0, 0.18, clinker(ROW))
  }
  orange(out, f, S, 0.12, 1.42, 9.98, 11.46, fine)
  cove(
    out,
    f,
    [
      [0, M],
      [U0, M],
    ],
    9.02,
    9.04,
    0.7,
    SOFFIT,
    fine,
    GUTTER,
    0.34,
  )
  const [x, y] = f.at(2.5, 0, -7.6)
  chimney(out, x, y, 62.4 + 13, 62.4 + 15.4, 1.05, 0.55, Math.atan2(f.t[1], f.t[0]), BRICK)
  return out
}
/** A ring of stone over an arch, in one piece. */
function ringOf(m: Part['m'], f: Face, u: number, v: number, r0: number, r1: number, d: number) {
  const n = 12,
    at = (i: number, r: number, e: number) => f.at(u + Math.cos((i * Math.PI) / n) * r, v + Math.sin((i * Math.PI) / n) * r, e)
  for (let i = 0; i < n; i++) {
    m.face([at(i, r0, d), at(i, r1, d), at(i + 1, r1, d), at(i + 1, r0, d)], CREAM)
    m.face([at(i, r1, d), at(i, r1, 0), at(i + 1, r1, 0), at(i + 1, r1, d)], CREAM)
    m.face([at(i, r0, 0), at(i, r0, d), at(i + 1, r0, d), at(i + 1, r0, 0)], CREAM)
  }
}
