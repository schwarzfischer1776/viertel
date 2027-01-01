// Hittorfstraße 21a, the end of the clinker row: a wing with a hipped roof over the bay, dark green shutters, the oak door with its star.
//
// MEASURED: outline and ridge from the survey; the front on two photos of 2019 whose cameras were worked out from the survey's corners, laid
// flat to scale: openings within about 5 cm, wing and dormer within 20 cm.
// ASSUMED: the back.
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
  flank,
  foot,
  house,
  lean,
  line,
  number,
  odd,
  oval,
  pipe,
  quoin,
  rect,
  roofOver,
  roofWindow,
  skin,
  soldier,
  wing,
  type Slope,
} from './fronts.ts'
import { BRICK, cellar, MIXED, field, GUTTER, hood, louvre, over, panes, PIPE, portal, ROW, SOFFIT, TINT, woven } from './klinker.ts'

const { f, L } = line([158.62, 28.95], [153.28, 37.53], 62.37),
  M = -1.28,
  BACK = -12.88,
  WALL = 9.05,
  TILE = { mat: 'roof-tile' as const, tint: '#723830' },
  GREEN = '#17302e',
  BLIND = '#a87d3e',
  SLOPE: Slope = { at: M, eave: 9.1, tan: 0.945 },
  LEAD = { mat: 'metal' as const, tint: '#5b5f60' }

export function no21a(fine: boolean) {
  const plan = body('h21a', f, box2(0, M, L, BACK), [
      ...roofOver(
        [0, L, M, BACK],
        [
          { v: 9.53, in: [0, 0, 0, 0] },
          { v: 10.33, in: [1.3, 1.3, 0, 0.85] },
        ],
        { from: 0, to: 6.7, d: -7.1, v: 14.6 },
      ),
    ]),
    w = new Face(f.at(0, 0, M), f.n, f.t),
    side = flank(f, L, BACK, M, 'right'),
    out = house(
      plan,
      {
        ...BARE,
        style: 'house-brick',
        wall: BRICK,
        roof: TILE,
        eave: 0.72,
        verge: 0,
        floors: 2,
        lift: 1.9,
        ground: 3.3,
        storey: 3.1,
        wear: 0.9,
        win: { frame: '#e9e8e2', w: 1.1, h: 1.5, sashes: 2, transom: 0.62, bars: [2, 2] },
      },
      [
        [
          [f.at(0, 0, M)[0], f.at(0, 0, M)[1]],
          [f.at(L, 0, M)[0], f.at(L, 0, M)[1]],
        ],
        [
          [f.at(L, 0, M)[0], f.at(L, 0, M)[1]],
          [f.at(L, 0, BACK)[0], f.at(L, 0, BACK)[1]],
        ],
      ],
      fine,
    ),
    m = out.m

  // the wall behind the bay
  const wide = panes(1.45, 1.55, 3, fine),
    low = panes(1.02, 1.76, 2, fine, { shutter: BLIND }),
    small = panes(0.85, 0.87, 2, fine),
    hole = portal(out, w, 8.93, 0.16, fine)
  const holes = [
    wide(2.43, 6.67),
    wide(6.58, 6.67),
    low(6.5, 3.22, 0.56),
    small(8.92, 4.13),
    cellar(0.97, 0.86, fine)(6.46, 0.9),
    field(6.05, 2.5, 6.95, 2.95),
    hole,
  ]
  skin(out, w, rect(0, -0.6, L, 9.75), BRICK, holes, fine, 0, 0.35)
  if (fine) odd(out, w, [0, 0.1, L, 6.5], holes, 0.2, MIXED)
  bump(out, w, 0, -0.6, L, WALL)
  const leafs = louvre(0.7, 1.6, GREEN, fine)
  for (const [a, b] of [
    [1.71, 3.16],
    [5.85, 7.31],
  ]) {
    out.on(w, leafs, a - 0.74, 6.66)
    out.on(w, leafs, b + 0.04, 6.66)
  }
  w.block(m, 0, 6.53, L, 6.65, 0, 0.06, clinker(ROW, true))
  if (fine) {
    for (const [a, b] of [
      [0.08, 0.68],
      [3.98, 4.56],
      [8.43, 9.06],
      [9.2, L - 0.02],
    ])
      quoin(m, w, a, b, 6.68, 8.72, 0.05, BRICK)
    soldier(m, w, 0, L, 8.75, 0.2, 0.04, ROW)
    for (const [a, b] of [
      [0.72, 3.94],
      [4.8, 8.2],
    ])
      soldier(m, w, a, b, 8.24, 0.23, 0.03, ROW)
    hood(m, w, 5.99, 7.01, 4.98, 5.25)
    hood(m, w, 8.5, 9.35, 5, 5.42)
    woven(m, w, 6.05, 2.5, 6.95, 2.95)
    over(m, w, 5.98, 6.95, 1.78)
    number(out, w, 7.68, 3.1, '21a')
    pipe(out, w, 4.7, 9.42, 6.1, 0.62, PIPE)
    foot(out, w, L, 0.5)
  }

  // the bay
  const B = 4.35,
    dark = { mat: 'paint' as const, tint: '#33322f' },
    bayWin = panes(1.48, 1.65, 3, fine, { shutter: BLIND })
  skin(
    out,
    f,
    rect(0, -0.6, B, 5.75),
    BRICK,
    [bayWin(2.3, 3.33, 0.82), cellar(1.2, 0.82, fine)(2.3, 0.98), field(1.55, 2.5, 3.05, 2.94)],
    fine,
    0,
    0.3,
  )
  const fl = flank(f, B, M, 0, 'right')
  skin(out, fl.f, rect(0, -0.6, fl.L, 5.75), BRICK, [panes(0.42, 1.65, 1, fine)(0.72, 3.33), field(0.46, 2.5, 0.98, 2.94)], fine, 0, 0.2)
  const gl = flank(f, 0, M, 0, 'left')
  skin(out, gl.f, rect(0, -0.6, gl.L, 5.75), BRICK, [], fine, 0, 0)
  for (const [g, a] of [
    [f, B],
    [fl.f, fl.L],
    [gl.f, gl.L],
  ] as const)
    bump(out, g, 0, -0.6, a, 5.75)
  lean(out, f, { u0: 0, u1: B, d: 0, at: M, low: 5.72, high: 5.98, over: 0.36, tile: LEAD, soffit: dark, th: 0.12 }, fine)
  cove(
    out,
    f,
    [
      [0, M],
      [0, 0],
      [B, 0],
      [B, M],
    ],
    5.52,
    5.66,
    0.36,
    dark,
    fine,
    undefined,
    0.17,
  )
  if (fine) {
    for (const [a, b, d] of [
      [0, 0.95, 0.06],
      [0.95, 1.08, 0.03],
      [3.52, 3.65, 0.03],
      [3.65, B, 0.06],
    ])
      f.block(m, a, 2.38, b, 5.5, 0, d, BRICK)
    soldier(m, f, 1.08, 3.52, 5.02, 0.24, 0.02, ROW)
    soldier(m, f, 1.3, 3.3, 3.2, 0.11, 0.1, ROW)
    woven(m, f, 1.55, 2.5, 3.05, 2.94)
    f.block(m, 0, 2.12, B, 2.36, 0, 0.055, clinker(TINT, true))
    over(m, f, 1.7, 2.9, 1.82)
    f.block(m, 0, -0.5, B, 0.62, 0, 0.05, BRICK)
    fl.f.block(m, 0, 2.12, fl.L, 2.36, 0, 0.055, clinker(TINT, true))
    woven(m, fl.f, 0.46, 2.5, 0.98, 2.94)
    foot(out, f, B, 0.6)
  }

  // the wing over it stands back behind the gutter
  const D = M - 0.45,
    g = new Face(f.at(0, 0, D), f.n, f.t)
  skin(out, g, rect(0.05, 9.4, 4.15, 12.5), BRICK, [panes(1.24, 1.22, 3, fine, { light: 0, bars: [2, 4] })(2.12, 10.02)], fine, 0, 0)
  const lw = louvre(0.62, 1.36, GREEN, fine)
  out.on(g, lw, 0.82, 9.98)
  out.on(g, lw, 2.79, 9.98)
  wing(
    out,
    f,
    SLOPE,
    { u0: 0.05, u1: 4.15, d: D, v: 12.52, top: 14.55, hip: 1.75, over: 0.4, wall: BRICK, tile: TILE, soffit: GUTTER, gutter: GUTTER },
    fine,
  )
  if (fine) {
    quoin(m, g, 0.05, 0.7, 9.95, 11.5, 0.05, BRICK, 0.4)
    quoin(m, g, 3.5, 4.15, 9.95, 11.5, 0.05, BRICK, 0.4)
    soldier(m, g, 0.05, 4.15, 11.55, 0.22, 0.06, ROW)
    for (const [v, d] of [
      [11.84, 0.05],
      [11.95, 0.11],
      [12.06, 0.17],
    ])
      g.block(m, 0.05 - d, v, 4.15 + d, v + 0.11, 0, d, BRICK)
  }
  // dormer in white boards, a window in the roof
  const white = { mat: 'paint' as const, tint: '#e6e4dd' }
  dormerLean(
    out,
    f,
    SLOPE,
    {
      u0: 5.42,
      u1: 6.76,
      v0: 10.28,
      v1: 11.72,
      rise: 0.05,
      front: white,
      cheek: { mat: 'roof-slate', tint: '#54433f' },
      tile: LEAD,
      soffit: white,
      over: 0.14,
      list: [panes(0.86, 1.05, 2, fine, { light: 0, bars: [2, 4], side: white, sill: white })(6.09, 10.42)],
    },
    fine,
  )
  if (fine) roofWindow(out, w, 7.15, 3.1, 9.1, 0.945, 0.6, 0.9)
  cove(
    out,
    f,
    [
      [0, M],
      [L, M],
      [L, BACK],
    ],
    WALL - 0.05,
    8.98,
    0.74,
    SOFFIT,
    fine,
    GUTTER,
    0.37,
  )
  const [cx, cy] = f.at(5.4, 0, -8)
  chimney(out, cx, cy, 62.37 + 13, 62.37 + 15.5, 0.9, 0.55, Math.atan2(f.t[1], f.t[0]), BRICK)

  // the end wall: the tall window of the stairs, an oval one
  const s = side.f,
    stair = (v0: number, h: number, n: number) => panes(0.5, h, 1, fine, { light: 0, bars: [2, n], room: 'hall' })(6.2, v0)
  skin(
    out,
    s,
    rect(0, -0.6, side.L, 9.75),
    BRICK,
    [
      stair(2.75, 1.05, 3),
      stair(3.95, 2.2, 6),
      stair(6.35, 1.6, 4),
      panes(0.5, 0.9, 1, fine)(10.2, 3.4),
      panes(0.5, 0.9, 1, fine)(10.2, 6.9),
    ],
    fine,
    0,
    0.3,
  )
  bump(out, s, 0, -0.6, side.L, WALL)
  s.block(m, 0, 6.53, side.L, 6.65, 0, 0.06, clinker(ROW, true))
  if (fine) {
    oval(out, s, 3.35, 4.45, 0, 0.5, 0.95, 0.05, { mat: 'plain', tint: '#1d1a18' })
    quoin(m, s, 0.02, 0.6, 6.68, 8.72, 0.05, BRICK)
    soldier(m, s, 0, side.L, 8.75, 0.2, 0.04, ROW)
    pipe(out, s, 0.55, 9.42, 2.7, 0.62, PIPE)
    foot(out, s, side.L, 0.4)
  }
  return out
}
