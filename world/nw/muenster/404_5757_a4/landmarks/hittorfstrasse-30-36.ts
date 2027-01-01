// Hittorfstraße 30 to 36. 30: a flat brick front under a dark attic of slate. 32: a long low house with dark green shutters and three pointed
// dormers. 34: brick and sandstone with a round bay that carries a loggia. 36: bands of brick and washed gravel of the 1960s.
//
// MEASURED: outlines and roofs from the survey and the surface model; the fronts on two frames each of the drive of 2026, laid flat to scale and
// corrected for how far the wall stands behind the plane of the survey: about 15 cm, 25 cm in the upper third.
import type { Paint, V2 } from '../../../../../kit/mesh.ts'
import {
  bar,
  BARE,
  body,
  box2,
  bump,
  chimney,
  clinker,
  cove,
  DARK,
  dormerBox,
  foot,
  gap,
  house,
  leaf,
  line,
  number,
  odd,
  overhang,
  pipe,
  plate,
  rect,
  roofWindow,
  shutters,
  skin,
  soldier,
  windows,
  ZINC,
} from './fronts.ts'
import { box, cheekWall, entrance, handrail, open, shift, spot, steps, surround } from './plain.ts'
import { bow, facet, trim } from './stuck.ts'

const WHITE = '#e6e6e1',
  SLAB: Paint = { mat: 'stone', tint: '#8c8880' },
  SLATE: Paint = { mat: 'roof-slate', tint: '#3a3d41' },
  WIN = { frame: '#e6e6e1', w: 1.1, h: 1.4, sashes: 2, transom: 0.7, bars: [2, 3] as [number, number] }

export function no30(fine: boolean) {
  const { f, L } = line([146.82, 83.54], [152.25, 74.92], 62.47),
    M = -0.13,
    TINT = '#564e4b',
    ROW = '#453e3b',
    BRICK = clinker(TINT),
    TILE: Paint = { mat: 'roof-tile', tint: '#5d5552' },
    E = 7.85,
    T = 0.58,
    out = house(
      body(
        'h30',
        f,
        [
          [0, M],
          [L, M],
          [L, -11.8],
          [3.67, -11.8],
          [3.67, -15.3],
          [0, -15.3],
        ],
        [
          [
            [0, M, E],
            [L, M, E],
            [L, -7, 11.85],
            [0, -7, 11.85],
          ],
          [
            [L, -11.8, 8.9],
            [0, -11.8, 8.9],
            [0, -7, 11.85],
            [L, -7, 11.85],
          ],
          [
            [0, -11.8, 7.1],
            [3.67, -11.8, 7.1],
            [3.67, -15.3, 7],
            [0, -15.3, 7],
          ],
        ],
      ),
      {
        ...BARE,
        style: 'house-brick',
        wall: BRICK,
        roof: TILE,
        eave: 0.25,
        verge: 0,
        floors: 2,
        lift: 1,
        ground: 3.3,
        storey: 3.2,
        win: WIN,
      },
      [open(f, 0, L, M)],
      fine,
    ),
    m = out.m,
    w = shift(f, M),
    W = {
      frame: WHITE,
      e: 0.06,
      deep: 0.12,
      side: BRICK,
      sill: clinker(ROW, true),
      ledge: [0.04, 0.08, 0.04] as [number, number, number],
      sashes: [0.5, 0.5],
    },
    up = windows({ ...W, w: 1.24, h: 1.38, bars: [2, 4] }, fine),
    low = windows({ ...W, w: 1.24, h: 1.55, light: 0.42, bars: [2, 3], lights: [2, 1] }, fine),
    slit = windows({ ...W, w: 0.42, h: 0.66, sashes: [1], room: 'hall' }, fine),
    cell = windows({ ...W, w: 0.9, h: 0.45, room: 'dark' }, fine),
    DOOR = [4.55, 0.55, 6.15, 3.3] as const,
    holes = [
      up(1.97, 5.08),
      up(4.95, 5.08),
      up(8.08, 5.08),
      low(1.97, 1.8),
      low(8.03, 1.8),
      slit(4.06, 2.66),
      cell(1.97, 0.35),
      cell(8.03, 0.35),
      gap(...DOOR),
    ]
  skin(out, w, rect(0, -0.6, L, E), BRICK, holes, fine, 0, 0.3)
  bump(out, w, 0, -0.6, L, E)
  // the attic
  const t = shift(f, -1.15),
    ev = E + T * (1.15 + M),
    top = windows({ ...W, w: 1.1, h: 0.85, sashes: [0.34, 0.66], side: SLATE, sill: DARK, deep: 0.22 }, fine)
  dormerBox(
    out,
    t,
    {
      u0: 0.3,
      u1: L - 0.28,
      v0: ev - 0.05,
      v1: 10.62,
      eave: ev - 0.05,
      tan: T,
      skin: SLATE,
      lid: { mat: 'metal', tint: '#4b4f52' },
      over: 0.08,
      list: [1.85, 4.95, 8.05].map(u => top(u, 9.02)),
    },
    fine,
  )
  box(m, f, 0.4, L - 0.4, -11.2, -8.2, 8.6, 10.85, SLATE, ZINC)
  // rows of brick step out under the gutter
  for (const [v, d] of [
    [7.12, 0.04],
    [7.3, 0.075],
    [7.48, 0.11],
    [7.64, 0.15],
  ])
    w.block(m, 0, v, L, v + 0.14, 0, d, clinker(ROW))
  cove(
    out,
    f,
    [
      [0, M],
      [L, M],
    ],
    7.72,
    7.76,
    0.3,
    DARK,
    fine,
    { mat: 'metal', tint: '#3b3d3e' },
    0.16,
  )
  if (fine) {
    odd(out, w, [0, 0.1, L, 7], holes, 0.15, ['#46403d', '#625955'])
    for (const u of [1.97, 4.95, 8.08]) soldier(m, w, u - 0.68, u + 0.68, 6.47, 0.24, 0.012, ROW)
    for (const u of [1.97, 8.03]) soldier(m, w, u - 0.68, u + 0.68, 3.36, 0.24, 0.012, ROW)
    entrance(
      out,
      w,
      ...DOOR,
      1.1,
      BRICK,
      [
        [0.55, [[0, 'glass']]],
        [
          0,
          [
            [2.15, 'wood'],
            [0, 'glass'],
          ],
        ],
      ],
      { frame: { mat: 'wood', tint: '#4a3527' }, door: { mat: 'wood', tint: '#553a29' } },
    )
    steps(out, w, DOOR[0] - 0.05, DOOR[2] + 0.05, 0.55, 3, 0.35, SLAB)
    handrail(
      m,
      w,
      0.5,
      [
        [DOOR[0] - 0.02, 1.5],
        [DOOR[0] - 0.02, 1.49],
      ],
      () => 0,
      DARK,
    )
    w.block(m, 3.3, 2.94, 3.56, 3.1, 0, 0.04, { mat: 'paint', tint: '#b9b8b2' })
    number(out, w, 6.45, 2.1, '30')
    pipe(out, w, 0.12, 7.7, 0, 0.3)
    foot(out, w, L, 0.5)
  }
  const [x, y] = spot(f, 6.4, -7.1)
  chimney(out, x, y, 62.47 + 11.2, 62.47 + 12.8, 0.7, 0.5, Math.atan2(f.t[1], f.t[0]), BRICK)
  return out
}

export function no32(fine: boolean) {
  const { f, L } = line([141.07, 93.33], [146.95, 83.62], 62.46),
    M = -0.1,
    TINT = '#544745',
    ROW = '#433837',
    BRICK = clinker(TINT),
    TILE: Paint = { mat: 'roof-tile', tint: '#595150' },
    GREEN: Paint = { mat: 'paint', tint: '#183a31' },
    E = 8.28,
    T = 0.62,
    RV = E + T * 6.9,
    out = house(
      body(
        'h32',
        f,
        [
          [0, M],
          [L, M],
          [L, -11.9],
          [3.52, -11.9],
          [3.52, -15.2],
          [0, -15.2],
        ],
        [
          [
            [0, M, E],
            [L, M, E],
            [L, M - 6.9, RV],
            [0, M - 6.9, RV],
          ],
          [
            [L, -11.9, 7.9],
            [0, -11.9, 7.9],
            [0, M - 6.9, RV],
            [L, M - 6.9, RV],
          ],
          [
            [0, -11.9, 7.5],
            [3.52, -11.9, 7.5],
            [3.52, -15.2, 7.2],
            [0, -15.2, 7.2],
          ],
        ],
      ),
      {
        ...BARE,
        style: 'house-brick',
        wall: BRICK,
        roof: TILE,
        eave: 0.45,
        verge: 0,
        floors: 2,
        lift: 1.2,
        ground: 3.4,
        storey: 3.2,
        win: WIN,
      },
      [open(f, 0, L, M)],
      fine,
    ),
    m = out.m,
    w = shift(f, M),
    W = {
      frame: WHITE,
      e: 0.055,
      deep: 0.1,
      side: BRICK,
      sill: { mat: 'paint', tint: '#d9d8d2' } as Paint,
      ledge: [0.05, 0.05, 0.03] as [number, number, number],
      sashes: [0.5, 0.5],
    },
    low = windows({ ...W, w: 1.3, h: 2.34, light: 0.0, bars: [2, 6] }, fine),
    up = windows({ ...W, w: 1.3, h: 1.1, bars: [2, 3] }, fine),
    DOOR = [9.9, 0.75, 10.85, 3.98] as const,
    US = [1.68, 4.38, 7.14],
    holes = [...US.map(u => low(u, 1.78)), ...US.map(u => up(u, 5.52)), up(9.76, 5.52), gap(...DOOR)]
  skin(out, w, rect(0, -0.6, L, E), BRICK, holes, fine, 0, 0.3)
  bump(out, w, 0, -0.6, L, E)
  const big = leaf(0.62, 2.42, GREEN, fine, 0),
    small = leaf(0.62, 1.18, GREEN, fine, 0)
  for (const u of US) shutters(out, w, u - 0.65, u + 0.65, 1.74, big, 0.62, 0.02, 0.02, 0.02)
  for (const u of [...US, 9.76]) shutters(out, w, u - 0.65, u + 0.65, 5.48, small, 0.62, 0.02, 0.02, 0.02)
  // plain boards under the eaves
  w.block(m, 0, 7.4, L, 7.9, 0, 0.05, { mat: 'paint', tint: '#6d615a' })
  overhang(
    out,
    [spot(f, 0, M), spot(f, L, M)],
    62.46 + E,
    0.45,
    T,
    { mat: 'paint', tint: '#6d615a' },
    fine,
    { mat: 'paint', tint: '#3b3835' },
    { mat: 'metal', tint: '#414446' },
  )
  // three pointed dormers
  for (const u of [2.3, 5.6, 9]) {
    const d = -2.1,
      v = E + T * (-d + M) - 0.05,
      h = 0.95,
      r = 0.72,
      g = shift(f, d),
      back = (y: number) => M - (y - E) / T,
      metal: Paint = { mat: 'metal', tint: '#777c80' }
    skin(
      out,
      g,
      [
        [u - r, v],
        [u + r, v],
        [u + r, v + h],
        [u, v + h + 1.15],
        [u - r, v + h],
      ],
      metal,
      [windows({ ...W, w: 0.85, h: 0.8, side: metal, sill: metal, deep: 0.05 }, fine)(u, v + 0.12)],
      fine,
      0,
      0,
    )
    for (const s of [-1, 1]) {
      const e = u + s * r,
        o = u + s * (r + 0.12),
        y = v + h - 0.19
      m.face(
        s < 0
          ? [f.at(e, v, d), f.at(e, v + h, d), f.at(e, v + h, back(v + h))]
          : [f.at(e, v, d), f.at(e, v + h, back(v + h)), f.at(e, v + h, d)],
        metal,
      )
      const q = [
        [o, d + 0.14, y],
        [u, d + 0.14, v + h + 1.18],
        [u, back(v + h + 1.18) - 0.1, v + h + 1.18],
        [o, back(y) - 0.1, y],
      ] as [number, number, number][]
      plate(m, f, s > 0 ? [...q].reverse() : q, metal, metal, fine, 0.06)
    }
  }
  if (fine) {
    odd(out, w, [0, 0.1, L, 7.3], holes, 0.15, ['#453a39', '#5f5250'])
    for (const u of US) soldier(m, w, u - 0.7, u + 0.7, 4.13, 0.24, 0.01, ROW)
    const back = entrance(
      out,
      w,
      ...DOOR,
      0.3,
      BRICK,
      [
        [
          0,
          [
            [2.45, 'wood'],
            [0, 'glass'],
          ],
        ],
      ],
      { frame: { mat: 'paint', tint: '#dfdfda' }, door: { mat: 'paint', tint: '#e2e2dd' }, leaf: 'flat' },
    )
    // bars like rays in the light over the door, narrow panes in the leaf
    const P: Paint = { mat: 'paint', tint: '#dfdfda' }
    for (const k of [-0.28, 0.28]) bar(m, back, [0.475, 2.62], [0.475 + k, 3.1], 0.025, 0, 0.03, P)
    bar(m, back, [0.18, 2.84], [0.77, 2.84], 0.025, 0, 0.03, P)
    for (const [a, b] of [
      [0.2, 0.44],
      [0.51, 0.75],
    ]) {
      back.panel(m, a, 1.0, b, 2.15, 0.05, { mat: 'plain', tint: '#262b2e' })
      back.block(m, a, 1.56, b, 1.59, 0.05, 0.06, P)
    }
    steps(out, w, 9.0, L - 0.1, 0.75, 4, 0.9, SLAB)
    handrail(
      m,
      w,
      0.86,
      [
        [8.0, 0.95],
        [8.95, 1.62],
        [L - 0.3, 1.62],
      ],
      u => (u < 8.9 ? 0 : 0.75),
      DARK,
    )
    w.block(m, 9.42, 2.98, 9.56, 3.12, 0, 0.05, { mat: 'paint', tint: '#c9c8c2' })
    number(out, w, 9.48, 2.6, '32')
    pipe(out, w, L - 0.1, 8, 0, 0.45)
    foot(out, w, L, 0.5)
  }
  return out
}

export function no34(fine: boolean) {
  const { f, L } = line([135.58, 101.23], [141.06, 92.77], 62.4),
    M = -0.42,
    TINT = '#674e48',
    BRICK = clinker(TINT),
    TILE: Paint = { mat: 'roof-tile', tint: '#944332' },
    CREAM: Paint = { mat: 'plaster', tint: '#c9b49c' },
    SAND: Paint = { mat: 'stone', tint: '#a2957d' },
    LEAD: Paint = { mat: 'metal', tint: '#55504d' },
    BASE: Paint = { mat: 'plaster', tint: '#8d8279' },
    E = 9.1,
    K = 11.9,
    TOP = 14.85,
    out = house(
      body('h34', f, box2(0, M, L, -15.6), [
        [
          [0, M, E],
          [L, M, E],
          [L, M - 0.75, K],
          [0, M - 0.75, K],
        ],
        [
          [0, M - 0.75, K],
          [L, M - 0.75, K],
          [L, -4.1, TOP],
          [0, -4.1, TOP],
        ],
        [
          [0, -4.1, TOP],
          [L, -4.1, TOP],
          [L, -5, 14.45],
          [0, -5, 14.45],
        ],
        [
          [0, -5, 14.45],
          [L, -5, 14.45],
          [L, -15.6, 14.35],
          [0, -15.6, 14.35],
        ],
      ]),
      {
        ...BARE,
        style: 'altbau-brick',
        wall: CREAM,
        roof: TILE,
        eave: 0.3,
        verge: 0,
        floors: 4,
        lift: 1.3,
        ground: 3.6,
        storey: 3.5,
        win: { frame: WHITE, w: 1.1, h: 1.9, sashes: 2, transom: 0.72, bars: [1, 1] },
      },
      [open(f, 0, L, M)],
      fine,
    ),
    m = out.m,
    w = shift(f, M),
    W = { frame: WHITE, e: 0.06, deep: 0.2, side: SAND, sill: null, sashes: [0.5, 0.5], light: 0.52 },
    one = windows({ ...W, w: 0.72, h: 1.72 }, fine),
    door = windows({ ...W, w: 0.72, h: 2.2, light: 0.5 }, fine),
    low = windows({ ...W, w: 0.72, h: 1.92 }, fine),
    cell = windows({ ...W, w: 0.72, h: 0.8, light: 0, room: 'dark' }, fine),
    over = windows({ ...W, w: 0.9, h: 0.5, light: 0, sashes: [0.34, 0.33, 0.33], room: 'hall' }, fine),
    DOOR = [8.16, 0.55, 9.14, 2.95] as const,
    holes = [
      door(5.86, 5.42),
      door(7.22, 5.42),
      one(8.72, 5.98),
      low(5.9, 2.15),
      low(7.2, 2.15),
      over(8.65, 3.35),
      cell(5.9, 0.4),
      cell(7.2, 0.4),
      gap(...DOOR),
    ]
  skin(out, w, rect(0, -0.6, L, E), BRICK, holes, fine, 0, 0.3)
  bump(out, w, 0, -0.6, L, E)
  if (fine) {
    for (const [u, v, h, r] of [
      [5.86, 5.42, 2.2, 0.36],
      [7.22, 5.42, 2.2, 0.36],
      [8.72, 5.98, 1.72, 0.36],
      [5.9, 2.15, 1.92, 0.36],
      [7.2, 2.15, 1.92, 0.36],
      [8.65, 3.35, 0.5, 0.45],
    ])
      surround(m, w, u - r, v, u + r, v + h, 0.15, 0.05, SAND, 0.14)
    odd(out, w, [0, 1, L, 8.3], holes, 0.2, ['#543e39', '#755a53'])
    for (const [a, b, c, d] of [
      [3.72, 0, 5.53, 1.5],
      [6.27, 0, 6.83, 1.5],
      [7.57, 0, 7.95, 1.5],
      [5.53, 0, 6.27, 0.38],
      [5.53, 1.2, 6.27, 1.5],
      [6.83, 0, 7.57, 0.38],
      [6.83, 1.2, 7.57, 1.5],
    ])
      w.block(m, a, b, c, d, 0, 0.04, BASE)
    entrance(out, w, ...DOOR, 0.45, SAND, [[0, [[0, 'wood']]]], {
      frame: { mat: 'wood', tint: '#3d2b20' },
      door: { mat: 'wood', tint: '#4a3324' },
    })
    trim(
      out,
      w,
      [
        [7.95, 0],
        [9.35, 0],
      ],
      3.02,
      [
        [0, 0],
        [0.18, 0.03],
        [0.3, 0.14],
        [0.3, 0.2],
        [0, 0.26],
      ],
      SAND,
      true,
    )
    for (const u of [8.05, 9.25]) w.block(m, u - 0.08, 2.5, u + 0.08, 3.03, 0, 0.16, SAND)
    steps(out, w, 7.95, 9.35, 0.55, 3, 0.35, SLAB)
    number(out, w, 9.6, 2.3, '34')
    pipe(out, w, 4.62, 8.3, 0, 0.2, LEAD)
    foot(out, w, L, 0.5)
  }
  // the round bay with two windows on each floor
  const ring = bow(1.27, 3.72, 0.47, 6).map(([u, d]): V2 => [u, d + M]),
    B = (v0: number, v1: number, p: Paint) => {
      for (let i = 0; i + 1 < ring.length; i++) {
        const g = facet(f, ring[i], ring[i + 1])
        g.f.panel(m, 0, v0, g.L, v1, 0, p)
        g.f.panel(out.hit, 0, v0, g.L, v1, 0, 'plain')
      }
    }
  // brick below, between and above the windows; the windows lie in two flat fields that follow the curve
  for (const [a, b] of [
    [1.5, 2.12],
    [4.28, 5.9],
    [7.95, 8.5],
  ])
    B(a, b, BRICK)
  B(-0.6, 1.5, BASE)
  const a = ring[0],
    z = ring[ring.length - 1],
    mid: V2 = [(a[0] + z[0]) / 2, M + 0.45]
  for (const [v, h] of [
    [2.12, 2.16],
    [5.9, 2.05],
  ])
    for (const [p, q] of [
      [a, mid],
      [mid, z],
    ]) {
      const g = facet(f, p, q),
        win = windows({ ...W, w: 0.78, h: h - 0.2, deep: 0.12 }, fine)
      skin(out, g.f, rect(0, v, g.L, v + h), SAND, [win(g.L / 2, v + 0.02)], fine, 0.02, 0)
    }
  const curve = (d: number): V2[] => bow(1.27 - d * 0.4, 3.72 + d * 0.4, 0.47 + d, fine ? 12 : 5).map(([u, e]): V2 => [u, e + M])
  for (const v of [1.98, 5.72])
    trim(
      out,
      f,
      curve(0.02),
      v,
      [
        [-0.3, 0],
        [0.04, 0],
        [0.12, 0.06],
        [0.12, 0.14],
        [-0.3, 0.2],
      ],
      SAND,
      fine,
    )
  // cornice round the bay, a loggia over it with a flat curved roof
  const way: V2[] = [[0, M], ...curve(0.03), [L, M]]
  trim(
    out,
    f,
    way,
    8.42,
    [
      [-0.3, 0],
      [0.05, 0],
      [0.1, 0.12],
      [0.25, 0.2],
      [0.3, 0.3],
      [0.3, 0.38],
      [-0.3, 0.42],
    ],
    BRICK,
    fine,
  )
  trim(
    out,
    f,
    [
      [4.7, M],
      [L, M],
    ],
    8.84,
    [
      [0.28, 0],
      [0.34, 0.02],
      [0.34, 0.16],
      [0, 0.26],
    ],
    LEAD,
    fine,
  )
  for (let i = 0; i + 1 < ring.length; i++) {
    const g = facet(f, ring[i], ring[i + 1])
    g.f.block(m, 0, 8.8, g.L, 9.45, -0.14, 0, BRICK)
    g.f.block(m, 0, 9.45, g.L, 9.55, -0.2, 0.05, SAND)
  }
  const ZV = 11.15,
    U0 = 0.42,
    U1 = 4.62
  m.face([f.at(U0, 8.9, M), f.at(U1, 8.9, M), f.at(U1, 8.9, -2.4), f.at(U0, 8.9, -2.4)], LEAD)
  f.block(m, U0, 8.8, U0 + 0.6, ZV, -2.6, M, BRICK)
  f.block(m, U1 - 0.6, 8.8, U1, ZV, -2.6, M, BRICK)
  const inner = shift(f, -2.2)
  skin(
    out,
    inner,
    rect(U0 + 0.5, 8.9, U1 - 0.5, ZV),
    CREAM,
    [windows({ ...W, w: 1.5, h: 2, side: CREAM, light: 0 }, fine)(2.5, 8.98)],
    fine,
    0,
    0,
  )
  {
    const lid = [
      [U0 - 0.25, M + 0.25],
      ...bow(1.2, 3.8, 0.45, fine ? 10 : 4).map(([u, d]): V2 => [u, d + M + 0.25]),
      [U1 + 0.25, M + 0.25],
    ] as V2[]
    m.face([...lid.map(([u, d]) => f.at(u, ZV + 0.42, d)), f.at(U1 + 0.25, ZV + 0.42, -3.2), f.at(U0 - 0.25, ZV + 0.42, -3.2)], LEAD)
    m.face([...lid.map(([u, d]) => f.at(u, ZV, d)), f.at(U1 + 0.25, ZV, -3.2), f.at(U0 - 0.25, ZV, -3.2)].reverse(), {
      mat: 'paint',
      tint: '#8d8078',
    })
    for (let i = 0; i + 1 < lid.length; i++) {
      const g = facet(f, lid[i], lid[i + 1])
      g.f.panel(m, 0, ZV, g.L, ZV + 0.42, 0, { mat: 'roof-slate', tint: '#4a4543' })
    }
    for (const [u, s] of [
      [U0 - 0.25, 'left'],
      [U1 + 0.25, 'right'],
    ] as const) {
      const q = [f.at(u, ZV, M + 0.25), f.at(u, ZV, -3.2), f.at(u, ZV + 0.42, -3.2), f.at(u, ZV + 0.42, M + 0.25)]
      m.face(s === 'right' ? q : q.reverse(), LEAD)
    }
  }
  // the white balcony
  const P: Paint = { mat: 'paint', tint: '#dcdcd6' },
    g = shift(f, M + 0.95)
  f.block(m, 5.05, 5.02, 8.1, 5.22, M, M + 0.95, { mat: 'concrete', tint: '#9b958b' })
  for (const u of [5.3, 7.85]) f.block(m, u - 0.08, 4.7, u + 0.08, 5.02, M, M + 0.6, SAND)
  f.block(out.hit, 5.05, 5.02, 8.1, 6.2, M, M + 0.95, 'plain')
  if (fine) {
    const rod = (q: typeof f, u: number, v0: number, v1: number) => q.block(m, u - 0.012, v0, u + 0.012, v1, -0.012, 0.012, P)
    for (const v of [5.3, 6.15]) g.block(m, 5.08, v, 8.07, v + 0.045, -0.03, 0.015, P)
    for (let u = 5.1; u < 8.1; u += 0.11) rod(g, u, 5.24, 6.17)
    for (const u of [5.9, 7.3])
      for (const r of [0.1, 0.17]) {
        for (let k = 0; k < 10; k++) {
          const t = (i: number): V2 => [u + Math.cos((i / 10) * 6.283) * r, 5.75 + Math.sin((i / 10) * 6.283) * r * 1.3]
          bar(m, g, t(k), t(k + 1), 0.02, 0, 0.02, P)
        }
      }
    for (const u of [5.08, 8.07])
      for (let d = 0; d < 0.95; d += 0.12) {
        f.block(m, u - 0.012, 5.24, u + 0.012, 6.17, M + d, M + d + 0.024, P)
      }
    for (const u of [5.08, 8.07]) f.block(m, u - 0.02, 6.15, u + 0.02, 6.195, M, M + 0.95, P)
  } else g.panel(m, 5.05, 5.22, 8.1, 6.2, 0, P)
  // windows in the steep tiles; the board where the roof bends
  for (const [u, n] of [
    [5.95, 0.8],
    [8.1, 0.8],
  ])
    roofWindow(out, w, u, 0.14, E, 2.8 / 0.75, n, 1.2)
  w.block(m, 4.85, K - 0.1, L, K + 0.1, -0.85, -0.55, LEAD)
  cheekWall(
    out,
    f,
    L,
    -15.5,
    M,
    'right',
    l => [
      [0, 7],
      [l, 7],
      [l, E - 0.1],
      [l - 0.75, K - 0.15],
      [l - 3.68, TOP - 0.15],
      [l - 4.6, 14.3],
      [0, 14.25],
    ],
    CREAM,
    fine,
  )
  f.block(m, L - 0.1, 8, L + 0.3, 14.9, -6.4, -5.2, CREAM)
  const [x, y] = spot(f, L - 0.5, -5.8)
  chimney(out, x, y, 62.4 + 14, 62.4 + 16, 0.55, 1.1, Math.atan2(f.t[1], f.t[0]), CREAM, 2)
  return out
}

export function no36(fine: boolean) {
  const { f, L } = line([130.82, 108.97], [135.78, 101.34], 62.34),
    M = -0.2,
    TINT = '#4b4442',
    BRICK = clinker(TINT),
    TILE: Paint = { mat: 'roof-tile', tint: '#5a514d' },
    WASH: Paint = { mat: 'concrete', tint: '#aaa69c' },
    E = 8.32,
    T = 0.85,
    out = house(
      body('h36', f, box2(0, M, L, -12), [
        [
          [0, M, E],
          [L, M, E],
          [L, -6.1, 13.85],
          [0, -6.1, 13.85],
        ],
        [
          [L, -12, 9.1],
          [0, -12, 9.1],
          [0, -6.1, 13.85],
          [L, -6.1, 13.85],
        ],
      ]),
      {
        ...BARE,
        style: 'block-60s',
        wall: BRICK,
        roof: TILE,
        eave: 0.2,
        verge: 0.05,
        floors: 3,
        lift: 0.8,
        ground: 2.9,
        storey: 2.8,
        win: { frame: WHITE, w: 1.5, h: 1.3, sashes: 2, transom: 0, bars: [1, 1] },
      },
      [open(f, 0, L, M)],
      fine,
    ),
    m = out.m,
    w = shift(f, M),
    W = {
      frame: '#e8e8e4',
      e: 0.07,
      deep: 0.1,
      side: { mat: 'paint', tint: '#deded9' } as Paint,
      sill: { mat: 'paint', tint: '#deded9' } as Paint,
      ledge: [0.06, 0.05, 0.02] as [number, number, number],
      sashes: [0.5, 0.5],
      shutter: '#a9aaa8',
    },
    stair = windows({ ...W, w: 2, h: 1.4, sashes: [0.55, 0.45] }, fine),
    side = windows({ ...W, w: 1.4, h: 1.2 }, fine),
    holes = [
      stair(4.4, 6.42),
      stair(4.4, 3.62),
      side(2.2, 5.12),
      side(6.5, 5.12, 0.95),
      side(2.2, 2.24),
      side(6.5, 2.24),
      gap(3.7, 0.15, 5.2, 2.35),
    ]
  skin(out, w, rect(0, -0.6, L, E), BRICK, holes, fine, 0, 0.25)
  bump(out, w, 0, -0.6, L, E)
  // bands of washed gravel, with the windows cut out
  for (const [v0, v1] of [
    [2.18, 3.5],
    [5.06, 6.34],
  ])
    for (const [a, b] of [
      [0, 1.5],
      [2.9, 5.8],
      [7.2, L],
    ])
      w.block(m, a, v0, b, v1, 0, 0.03, WASH)
  f.block(m, -0.05, E - 0.12, L + 0.05, E + 0.06, M - 0.3, M + 0.28, DARK)
  // a long attic of zinc
  const t = shift(f, -1.05),
    ev = E + T * (1.05 + M) + 0.1,
    WALL: Paint = { mat: 'metal', tint: '#7b7e7f' },
    top = windows({ ...W, w: 1.25, h: 0.95, side: WALL, sill: null, deep: 0.05 }, fine)
  dormerBox(
    out,
    t,
    {
      u0: 0.35,
      u1: 7.25,
      v0: ev,
      v1: 10.1,
      eave: ev,
      tan: T,
      skin: WALL,
      lid: { mat: 'metal', tint: '#4d5052' },
      over: 0.24,
      list: [top(1.45, ev + 0.05), top(6, ev + 0.05)],
    },
    fine,
  )
  if (fine) {
    odd(out, w, [0, 0.1, L, 8.2], [...holes, gap(0, 2.15, L, 3.52), gap(0, 5, L, 6.36)], 0.12, ['#3e3633', '#58504d'])
    t.panel(m, 2.45, ev + 0.05, 4.95, 9.85, 0.012, { mat: 'metal', tint: '#5d6164' })
    entrance(
      out,
      w,
      3.7,
      0.15,
      5.2,
      2.35,
      0.8,
      BRICK,
      [
        [0.5, [[0, 'glass']]],
        [0, [[0, 'leaf']]],
      ],
      { frame: { mat: 'paint', tint: '#4a4b4a' }, door: { mat: 'paint', tint: '#4a4b4a' } },
    )
    w.block(m, 3.4, 2.35, 5.5, 2.45, 0, 0.9, { mat: 'concrete', tint: '#98948a' })
    number(out, w, 5.5, 1.7, '36')
    pipe(out, w, L - 0.3, 8.2, 0, 0.2)
    foot(out, w, L, 0.4)
  }
  const [x, y] = spot(f, 2, -6.4)
  chimney(out, x, y, 62.34 + 12.6, 62.34 + 14.5, 0.7, 0.5, Math.atan2(f.t[1], f.t[0]), BRICK)
  return out
}
