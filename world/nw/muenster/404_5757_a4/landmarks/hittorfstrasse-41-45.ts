// Hittorfstraße 41 to 45, three brick houses of the years between 1925 and 1955. 41: white louvred shutters, a long row of windows in the roof.
// 43: even small windows, a low wing with a garage under it. 45: red brick with black shutters and a new attic of zinc.
//
// MEASURED: outlines and roofs from the survey and the surface model; the fronts on two frames each of the drive of 2026, laid flat to scale:
// about 25 cm. Cars and hedges hide the lowest two metres, and there the windows follow the floor above.
import type { Paint, V2 } from '../../../../../kit/mesh.ts'
import {
  BARE,
  body,
  box2,
  bump,
  chimney,
  clinker,
  DARK,
  dormerBox,
  dormerLean,
  flank,
  foot,
  gap,
  house,
  leaf,
  line,
  number,
  odd,
  overhang,
  pipe,
  rect,
  roofWindow,
  shutters,
  skin,
  soldier,
  windows,
  ZINC,
} from './fronts.ts'
import { entrance, open, shift, spot, steps } from './plain.ts'

const WHITE = '#e6e6e1',
  PAINT: Paint = { mat: 'paint', tint: '#dcdcd7' },
  SLAB: Paint = { mat: 'stone', tint: '#8c8880' },
  saddle = (L: number, M: number, back: number, e0: number, e1: number, d: number, v: number): [number, number, number][][] => [
    [
      [0, M, e0],
      [L, M, e0],
      [L, d, v],
      [0, d, v],
    ],
    [
      [L, back, e1],
      [0, back, e1],
      [0, d, v],
      [L, d, v],
    ],
  ]

export function no41(fine: boolean) {
  const { f, L } = line([99.08, 120.15], [92.5, 130.26], 62.28),
    TINT = '#503a35',
    ROW = '#412e2a',
    BRICK = clinker(TINT),
    TILE: Paint = { mat: 'roof-tile', tint: '#5a4339' },
    E = 7.35,
    T = 1.2,
    out = house(
      body('h41', f, box2(0, 0, L, -9.95), saddle(L, 0, -9.95, E, 7.4, -4.6, 12.9)),
      {
        ...BARE,
        style: 'house-brick',
        wall: BRICK,
        roof: TILE,
        eave: 0.45,
        verge: 0.05,
        floors: 2,
        lift: 0.9,
        ground: 2.9,
        storey: 3,
        win: { frame: WHITE, w: 1.1, h: 1.3, sashes: 2, transom: 0, bars: [2, 3] },
      },
      [open(f, 0, L, 0)],
      fine,
    ),
    m = out.m,
    W = { frame: WHITE, e: 0.055, deep: 0.1, side: BRICK, sill: PAINT, ledge: [0.06, 0.06, 0.06] as [number, number, number] },
    big = windows({ ...W, w: 1.66, h: 1.32, sashes: [0.25, 0.25, 0.25, 0.25], bars: [1, 3] }, fine),
    mid = windows({ ...W, w: 1.1, h: 1.32, sashes: [0.5, 0.5], bars: [2, 3] }, fine),
    cell = windows({ ...W, w: 0.9, h: 0.45, room: 'dark' }, fine),
    at: readonly V2[] = [
      [2.25, 1.66],
      [5.82, 1.1],
      [9.2, 1.1],
    ],
    holes = at.flatMap(([u, n]) => [4.95, 1.95].map(v => (n > 1.5 ? big : mid)(u, v)))
  skin(out, f, rect(0, -0.6, L, E), BRICK, [...holes, cell(2.25, 0.3), cell(5.82, 0.3)], fine, 0, 0.3)
  bump(out, f, 0, -0.6, L, E)
  overhang(
    out,
    [spot(f, 0, 0), spot(f, L, 0)],
    62.28 + E,
    0.45,
    T,
    { mat: 'wood', tint: '#3b2d27' },
    fine,
    { mat: 'wood', tint: '#33271f' },
    { mat: 'metal', tint: '#3a3532' },
  )
  // shutters: white frames, pale louvres
  const s = leaf(0.82, 1.42, { mat: 'paint', tint: '#cfd0ca' }, fine, 0),
    n = leaf(0.6, 1.42, { mat: 'paint', tint: '#cfd0ca' }, fine, 0)
  for (const [u, w] of at)
    for (const v of [4.9, 1.9]) shutters(out, f, u - w / 2, u + w / 2, v, w > 1.5 ? s : n, w > 1.5 ? 0.82 : 0.6, 0.02, 0.06, 0.12)
  dormerLean(
    out,
    f,
    { at: 0, eave: E, tan: T },
    {
      u0: 3.3,
      u1: 9.1,
      v0: 8.3,
      v1: 9.75,
      rise: 0.42,
      front: TILE,
      cheek: TILE,
      tile: TILE,
      soffit: { mat: 'wood', tint: '#3b2d27' },
      over: 0.3,
      list: [4.2, 5.55, 6.9, 8.25].map(u =>
        windows({ ...W, w: 1.1, h: 1.02, sashes: [0.5, 0.5], bars: [1, 3], side: PAINT, deep: 0.04 }, fine)(u, 8.48),
      ),
    },
    fine,
  )
  if (fine) {
    odd(out, f, [0, 0.1, L, 7], holes, 0.15, ['#412e2a', '#5e4640'])
    f.block(m, 0, 0.9, L, 1.0, 0, 0.03, clinker(ROW, true))
    pipe(out, f, 0.12, 7, 0, 0.45, DARK)
    pipe(out, f, L - 0.12, 7, 0, 0.45, DARK)
    foot(out, f, L, 0.4)
    // the door lies on the side
    const g = flank(f, 0, -9.95, 0, 'left')
    g.f.block(m, g.L - 3.2, 0, g.L - 2.1, 2.3, 0, 0.05, { mat: 'wood', tint: '#4b3426' })
  }
  const turn = Math.atan2(f.t[1], f.t[0])
  for (const [u, d] of [
    [11.1, -4.3],
    [1, -5],
  ]) {
    const [x, y] = spot(f, u, d)
    chimney(out, x, y, 62.28 + 11.8, 62.28 + 14.1, 0.9, 0.55, turn, clinker('#7a4a38'))
  }
  return out
}

export function no43(fine: boolean) {
  const { f } = line([89.6, 135.65], [82.78, 145.74], 62.08),
    L = 11.95,
    M = -0.52,
    U = 6.96,
    TINT = '#584541',
    ROW = '#473734',
    BRICK = clinker(TINT),
    TILE: Paint = { mat: 'roof-tile', tint: '#454345' },
    SLATE: Paint = { mat: 'roof-slate', tint: '#3f4246' },
    E = 9.4,
    T = 0.98,
    out = house(
      body('h43', f, box2(0, M, L, -11.35), saddle(L, M, -11.35, E, 9.1, -5.75, 14.5)),
      {
        ...BARE,
        style: 'house-brick',
        wall: BRICK,
        roof: TILE,
        eave: 0.3,
        verge: 0,
        floors: 3,
        lift: 1,
        ground: 2.9,
        storey: 2.9,
        win: { frame: WHITE, w: 1.2, h: 1.1, sashes: 2, transom: 0, bars: [1, 1] },
      },
      [open(f, 0, L, M)],
      fine,
    ),
    m = out.m,
    w = shift(f, M),
    W = {
      frame: WHITE,
      e: 0.075,
      deep: 0.1,
      side: BRICK,
      sill: { mat: 'stone', tint: '#9a968c' } as Paint,
      ledge: [0.05, 0.06, 0.05] as [number, number, number],
    },
    small = windows({ ...W, w: 1.24, h: 1.0, sashes: [0.5, 0.5] }, fine),
    triple = windows({ ...W, w: 2, h: 1.5, sashes: [0.34, 0.33, 0.33] }, fine),
    cell = windows({ ...W, w: 0.9, h: 0.5, room: 'dark' }, fine),
    DOOR = [4.1, 1.1, 5.2, 3.3] as const,
    US = [1.0, 3.3, 5.6, 7.95, 10.3],
    holes = [...US.map(u => small(u, 7.15)), triple(1.5, 3.72), cell(1.5, 0.9), gap(...DOOR)]
  skin(out, w, rect(0, -0.6, L, E), BRICK, holes, fine, 0, 0.3)
  bump(out, w, 0, -0.6, L, E)
  w.block(m, 0, 9.0, L, 9.3, 0, 0.14, { mat: 'paint', tint: '#cfcdc4' })
  w.block(m, 0, 9.28, L + 0.05, 9.42, 0, 0.34, { mat: 'metal', tint: '#4a4c4e' })
  // the wing: a window over the garage
  const list = [
    windows({ ...W, w: 2.9, h: 1.48, sashes: [0.34, 0.33, 0.33], light: 0.46, bars: [1, 1] }, fine)(9.4, 3.72),
    gap(8.5, -0.2, 11, 2.05),
  ]
  skin(out, f, rect(U, -0.6, L - 0.1, 5.6), BRICK, list, fine, 0, 0.3)
  bump(out, f, U, -0.6, L - 0.1, 5.6)
  for (const [u, side] of [
    [U, 'left'],
    [L - 0.1, 'right'],
  ] as const) {
    const g = flank(f, u, M, 0, side)
    skin(out, g.f, rect(0, -0.6, g.L, 5.6), BRICK, [], fine, 0, 0)
  }
  f.block(m, U - 0.3, 5.6, L + 0.1, 5.8, M, 0.3, { mat: 'concrete', tint: '#a39f95' })
  f.block(m, 8.5, -0.2, 11, 2.05, -0.3, -0.2, { mat: 'paint', tint: '#d5d5d0' })
  if (fine) for (let v = 0.1; v < 2; v += 0.3) f.block(m, 8.5, v, 11, v + 0.02, -0.2, -0.19, { mat: 'paint', tint: '#a9a9a4' })
  for (const u of [2.35, 9.15])
    dormerBox(
      out,
      w,
      {
        u0: u - 1.25,
        u1: u + 1.25,
        v0: E + 0.55,
        v1: 11.95,
        eave: E,
        tan: T,
        skin: SLATE,
        lid: { mat: 'metal', tint: '#4a4d50' },
        over: 0.12,
        list: [-0.76, 0, 0.76].map(x =>
          windows({ ...W, w: 0.58, h: 1.12, sashes: [1], side: PAINT, sill: null, deep: 0.04, e: 0.1 }, fine)(u + x, E + 0.75),
        ),
      },
      fine,
    )
  roofWindow(out, w, 5.1, 0.8, E, T, 1.1, 0.95)
  roofWindow(out, w, 11.2, 0.9, E, T, 0.9, 1)
  if (fine) {
    odd(out, w, [0, 0.1, L, 9], [...holes, gap(U - 0.1, -0.6, L, 5.9)], 0.15, ['#473734', '#65524d'])
    entrance(out, w, ...DOOR, 0.4, BRICK, [[0, [[0, 'leaf']]]], {
      frame: { mat: 'wood', tint: '#4b3426' },
      door: { mat: 'wood', tint: '#553b2a' },
    })
    w.block(m, 3.8, 3.36, 5.5, 3.48, 0, 0.8, { mat: 'concrete', tint: '#a39f95' })
    steps(out, w, 3.9, 5.4, 1.1, 6, 0.9, SLAB)
    soldier(m, w, 0.45, 2.55, 5.24, 0.24, 0.01, ROW)
    number(out, w, 5.5, 2.9, '43')
    pipe(out, w, L - 0.15, 9.2, 5.8, 0.3, ZINC)
    foot(out, w, U, 0.4)
  }
  const [x, y] = spot(f, 4.5, -6.2)
  chimney(out, x, y, 62.08 + 13.4, 62.08 + 15.3, 1.2, 0.55, Math.atan2(f.t[1], f.t[0]), BRICK)
  return out
}

export function no45(fine: boolean) {
  const { f, L } = line([82.72, 145.09], [76.85, 154.66], 62.03),
    TINT = '#694544',
    ROW = '#583a38',
    BRICK = clinker(TINT),
    TILE: Paint = { mat: 'roof-tile', tint: '#47444a' },
    TIN: Paint = { mat: 'metal', tint: '#757c82' },
    BLACK: Paint = { mat: 'paint', tint: '#22282a' },
    E = 8.95,
    K = 10.4,
    out = house(
      body('h45', f, box2(0, 0, L, -12.08), [
        [
          [0, 0, E],
          [L, 0, E],
          [L, -0.75, K],
          [0, -0.75, K],
        ],
        [
          [0, -0.75, K],
          [L, -0.75, K],
          [L, -5.8, 14.75],
          [0, -5.8, 14.75],
        ],
        [
          [L, -12.08, 8.2],
          [0, -12.08, 8.2],
          [0, -5.8, 14.75],
          [L, -5.8, 14.75],
        ],
      ]),
      {
        ...BARE,
        style: 'house-brick',
        wall: BRICK,
        roof: TILE,
        eave: 0.1,
        verge: 0,
        floors: 2,
        lift: 1.6,
        ground: 3.6,
        storey: 3.5,
        win: { frame: WHITE, w: 1.3, h: 1.9, sashes: 2, transom: 0.7, bars: [1, 1] },
      },
      [open(f, 0, L, 0)],
      fine,
    ),
    m = out.m,
    W = { frame: WHITE, e: 0.075, deep: 0.12, side: BRICK, sill: PAINT, ledge: [0.06, 0.06, 0.05] as [number, number, number] },
    win = windows({ ...W, w: 1.42, h: 2.0, sashes: [0.5, 0.5], light: 0.55 }, fine),
    cell = windows({ ...W, w: 0.9, h: 0.5, room: 'dark' }, fine),
    US = [2.65, 6.5, 9.4],
    holes = US.flatMap(u => [win(u, 5.72), win(u, 2.12)])
  skin(out, f, rect(0, -0.6, L, E), BRICK, [...holes, ...US.map(u => cell(u, 0.5))], fine, 0, 0.3)
  bump(out, f, 0, -0.6, L, E)
  const s = leaf(0.66, 2.06, BLACK, fine, 1)
  for (const u of US) for (const v of [5.7, 2.1]) shutters(out, f, u - 0.71, u + 0.71, v, s, 0.66, 0.02, 0.03, 0.03)
  for (const [v, d] of [
    [8.3, 0.05],
    [8.5, 0.1],
    [8.7, 0.16],
  ])
    f.block(m, 0, v, L, v + 0.17, 0, d, clinker(ROW))
  // the skirt of zinc with its seams, and the box that stands on it
  const q = (u: number, t: number, o = 0) => f.at(u, E + (K - E) * t, -0.75 * t + 0.06 + o)
  m.face([q(0, -0.05), q(L, -0.05), q(L, 1), q(0, 1)], TIN)
  if (fine)
    for (const t of [0.3, 0.62])
      m.face([q(0, t, 0.012), q(L, t, 0.012), q(L, t + 0.018, 0.012), q(0, t + 0.018, 0.012)], { mat: 'metal', tint: '#4d5358' })
  f.block(m, 0, E - 0.08, L + 0.04, E + 0.04, 0, 0.28, { mat: 'metal', tint: '#5d6468' })
  const g = shift(f, -0.1),
    a = [
      windows({ ...W, w: 1.7, h: 1.72, sashes: [0.34, 0.33, 0.33], side: PAINT, sill: PAINT, deep: 0.08 }, fine)(4.45, 9.5),
      windows({ ...W, w: 1.25, h: 1.72, sashes: [0.5, 0.5], side: PAINT, sill: PAINT, deep: 0.08 }, fine)(6.75, 9.5),
      windows({ ...W, w: 0.75, h: 1.72, sashes: [1], side: PAINT, sill: PAINT, deep: 0.08 }, fine)(8.55, 9.5),
    ]
  skin(out, g, rect(3.1, E, 9.35, 11.45), TIN, a, fine, 0, 0)
  for (const u of [3.1, 9.35]) {
    const r = [f.at(u, E, -0.1), f.at(u, 11.45, -0.1), f.at(u, 11.45, -2.2), f.at(u, E, -0.4)]
    m.face(u < 5 ? r : r.reverse(), TIN)
  }
  f.block(m, 2.95, 11.45, 9.5, 11.62, -2.4, 0.08, { mat: 'metal', tint: '#5d6468' })
  if (fine) {
    for (const v of [9.9, 10.5, 11.05])
      for (const [x0, x1] of [
        [3.1, 3.55],
        [5.35, 6.08],
        [7.42, 8.13],
        [8.97, 9.35],
      ])
        g.block(m, x0, v, x1, v + 0.02, 0, 0.014, { mat: 'metal', tint: '#4d5358' })
    odd(out, f, [0, 0.1, L, 8.2], holes, 0.2, ['#583a38', '#765350'])
    f.block(m, 0, 1.25, L, 1.36, 0, 0.03, clinker(ROW, true))
    pipe(out, f, 0.1, 8.8, 0, 0.25, ZINC)
    number(out, f, 4.6, 3.1, '45')
    foot(out, f, L, 0.4)
  }
  roofWindow(out, f, 1.5, 2.4, E + 0.9, 0.86, 0.9, 1.1)
  return out
}
