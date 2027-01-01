// Hittorfstraße 51 and 53. 51: brick flats of the 1980s with a broad band of concrete, a dark roof and two large dormers. 53: a pink house of
// about 1905 with white frames, a round oriel and a tall gable whose foot swings outwards.
//
// MEASURED: outlines and roofs from the survey and the surface model; the fronts on two and three frames of the drive of 2026: 51 about
// 15 cm, 53 about 20 cm. The ornament of 53 is only hinted at: who carved it is not known.
import type { Paint, V2 } from '../../../../../kit/mesh.ts'
import {
  bar,
  BARE,
  body,
  bump,
  chimney,
  clinker,
  DARK,
  dormerBox,
  flank,
  foot,
  gap,
  house,
  letters,
  line,
  number,
  odd,
  pipe,
  rect,
  skin,
  windows,
} from './fronts.ts'
import { box, entrance, open, shift, spot, surround } from './plain.ts'
import { bow, facet, LEDGE, trim } from './stuck.ts'

export function no51(fine: boolean) {
  const Z = 62.3,
    { f, L } = line([73.4, 218.7], [75.6, 235.5], Z),
    BRICK = clinker('#70423b'),
    GREY: Paint = { mat: 'concrete', tint: '#b3b0a6' },
    TILE: Paint = { mat: 'roof-slate', tint: '#3b3d41' },
    BLACK: Paint = { mat: 'metal', tint: '#2d3033' },
    B = -13,
    R = -0.45,
    FRAME = '#35373a',
    out = house(
      body(
        'h51',
        f,
        [
          [0, 0],
          [L, 0],
          [L, B],
          [0, B],
        ],
        [
          [
            [0, 0, 10.9],
            [L, 0, 10.9],
            [L, -6.2, 16.9],
            [0, -6.2, 16.9],
          ],
          [
            [L, B, 11.6],
            [0, B, 11.6],
            [0, -6.2, 16.9],
            [L, -6.2, 16.9],
          ],
        ],
      ),
      {
        ...BARE,
        style: 'block-60s',
        wall: BRICK,
        roof: TILE,
        eave: 0.02,
        verge: 0,
        floors: 4,
        lift: 0.4,
        ground: 2.9,
        storey: 2.9,
        win: { frame: FRAME, w: 1.5, h: 1.5, sashes: 2, transom: 0, bars: [1, 1] },
      },
      [open(f, 0, L, 0), [spot(f, 0, 0), spot(f, 0, B)]],
      fine,
    ),
    m = out.m,
    W = { frame: FRAME, e: 0.08, deep: 0.1, side: BRICK, sill: BLACK, ledge: [0.03, 0.04, 0.02] as [number, number, number] },
    win = windows({ ...W, w: 1.15, h: 1.56, sashes: [1] }, fine),
    pair = windows({ ...W, w: 1.25, h: 1.56, sashes: [0.6, 0.4] }, fine),
    slit = windows({ ...W, w: 0.95, h: 1.56, sashes: [1] }, fine),
    cor = windows({ ...W, w: 1.95, h: 1.6, sashes: [0.45, 0.55] }, fine),
    FL = [8.38, 5.46, 2.55]
  // left part with its corner windows over the way into the yard
  skin(
    out,
    f,
    [
      [0, 3.55],
      [3.95, 3.55],
      [3.95, -0.5],
      [7.9, -0.5],
      [7.9, 10],
      [0, 10],
    ],
    BRICK,
    [cor(1.05, 8.38), cor(1.05, 5.42), ...FL.map(v => win(6.2, v))],
    fine,
    0,
    0.2,
  )
  bump(out, f, 3.95, -0.5, 7.9, 10)
  bump(out, f, 0, 3, 3.95, 10)
  f.block(m, -0.1, 3.55, 4.1, 4.2, -0.3, 0.45, GREY)
  // the way runs on into the dark under the house
  const DEEP = -5.5,
    DARK: Paint = { mat: 'plain', tint: '#0d0c0c' }
  f.panel(m, 0, -0.5, 3.95, 3.55, DEEP, DARK)
  bump(out, shift(f, DEEP), 0, -0.5, 3.95, 3.55)
  f.block(m, 0, 3.5, 3.95, 3.58, DEEP - 0.1, -0.02, { mat: 'concrete', tint: '#6d6a64' })
  f.block(m, 0.02, -0.5, 0.1, 3.5, DEEP, -0.02, BRICK)
  const fl = flank(f, 3.95, DEEP, 0, 'left')
  skin(out, fl.f, rect(0, -0.5, fl.L, 3.55), BRICK, [], fine, 0, 0)
  // the pier, then the recess with the stairs behind half-height fronts
  f.block(m, 7.0, -0.5, 8.1, 10, 0, 0.14, BRICK)
  const r = shift(f, R),
    r2 = shift(f, -1.5)
  skin(
    out,
    r2,
    rect(7.9, -0.5, 9.6, 10),
    { mat: 'metal', tint: '#232527' },
    [1, 3.9, 6.8].map(v => windows({ ...W, w: 1.56, h: 2.7, sashes: [0.5, 0.5], light: 0.9, room: 'hall' }, fine)(8.8, v)),
    fine,
    0,
    0,
  )
  for (const v of [4.15, 5.55, 6.95, 8.35]) f.block(m, 8.1, v, 9.55, v + 0.36, R - 0.1, R, GREY)
  skin(
    out,
    r,
    rect(9.5, -0.5, 12.45, 10),
    BRICK,
    [...[7.75, 5.1].map(v => slit(11.05, v)), slit(11.05, 2.35), gap(9.75, 0, 10.55, 2.6)],
    fine,
    0,
    0.2,
  )
  bump(out, r, 7.9, -0.5, 12.45, 10)
  skin(
    out,
    f,
    rect(12.4, -0.5, L, 10),
    BRICK,
    FL.map(v => pair(14.7, v)),
    fine,
    0,
    0.2,
  )
  bump(out, f, 12.4, -0.5, L, 10)
  for (const [u, s] of [
    [12.4, 'left'],
    [7.9, 'right'],
  ] as const) {
    const g = flank(f, u, -1.5, 0, s)
    skin(out, g.f, rect(0, -0.5, g.L, 10), BRICK, [], fine, 0, 0)
  }
  const jamb = flank(f, 9.5, -1.5, R, 'left')
  skin(out, jamb.f, rect(0, -0.5, jamb.L, 10), BRICK, [], fine, 0, 0)
  // the slab over the door with the number on it
  f.block(m, 8.2, 2.85, 12.1, 3.45, R, 1.3, GREY)
  if (fine) {
    letters(out, f, 11.35, 3.15, 0.42, 0.4, '51', '#4d4b46', 1.31)
    entrance(out, r, 9.75, 0, 10.55, 2.6, 0.2, BRICK, [[0, [[0, 'glass']]]], { frame: BLACK, door: BLACK })
    f.block(m, 9.4, -0.3, 11.2, 0, R, 0.9, GREY)
    odd(
      out,
      f,
      [4, 0.1, 7, 9.9],
      FL.map(v => win(6.2, v)),
      0.08,
      ['#613832', '#7d4b43'],
    )
    odd(out, f, [12.5, 0.1, L, 9.9], [pair(14.7, 8.38), pair(14.7, 5.46), pair(14.7, 2.55)], 0.1, ['#613832', '#7d4b43'])
    foot(out, f, L, 0.3)
  }
  // the broad band of concrete round the eaves
  f.block(m, -0.4, 10, L + 0.02, 10.95, -0.2, 0.75, GREY)
  for (const v of [10.02]) f.block(m, -0.38, v, L, v + 0.06, -0.2, 0.7, { mat: 'concrete', tint: '#8e8b83' })
  // the blind side above no. 49b, with the windows that turn the corner
  const s = line([spot(f, 0, B)[0], spot(f, 0, B)[1]], [73.4, 218.7], Z)
  skin(
    out,
    s.f,
    [
      [0, 10],
      [s.L, 10],
      [s.L, 10.9],
      [s.L - 6.2, 16.9],
      [0, 11.6],
    ],
    TILE,
    [],
    fine,
    0.02,
    0,
  )
  skin(
    out,
    s.f,
    [
      [0, -0.5],
      [s.L, -0.5],
      [s.L, 10],
      [0, 10],
    ],
    BRICK,
    [cor(s.L - 1.0, 8.38), cor(s.L - 1.0, 5.42)],
    fine,
    0,
    0.2,
  )
  bump(out, s.f, 0, -0.5, s.L, 10)
  bar(m, s.f, [s.L + 0.2, 10.95], [s.L - 6.25, 17.05], 0.3, -0.1, 0.1, BLACK)
  bar(m, s.f, [s.L - 6.15, 17.05], [-0.1, 11.6], 0.3, -0.1, 0.1, BLACK)
  s.f.block(m, s.L - 3.6, 10, s.L + 0.4, 10.95, -0.1, 0.35, GREY)
  const T = 6 / 6.2
  for (const [u0, u1] of [
    [2.5, 7.7],
    [9.7, 15],
  ])
    dormerBox(
      out,
      f,
      {
        u0,
        u1,
        v0: 11.15,
        v1: 13.15,
        eave: 10.9,
        tan: T,
        skin: TILE,
        cheek: TILE,
        lid: BLACK,
        over: 0.15,
        list: [(u0 * 3 + u1) / 4, (u0 + u1 * 3) / 4].map(u =>
          windows({ ...W, frame: '#d9d9d5', w: 1.7, h: 1.45, sashes: [0.5, 0.5], side: TILE, sill: null, deep: 0.05 }, fine)(u, 11.3),
        ),
      },
      fine,
    )
  box(m, f, 4.6, 5.6, -6.8, -5.8, 15.6, 18.1, { mat: 'metal', tint: '#5d6164' }, BLACK, 0.06)
  return out
}

export function no53(fine: boolean) {
  const Z = 62.36,
    { f, L } = line([75.58, 235.45], [76.68, 244.01], Z),
    PINK: Paint = { mat: 'plaster', tint: '#dabfbc' },
    TRIM: Paint = { mat: 'plaster', tint: '#dfdcd6' },
    TILE: Paint = { mat: 'roof-tile', tint: '#7d4337' },
    WHITE = '#e6e6e2',
    E = 12.15,
    K = 14.7,
    DK = -1.15,
    RV = 18.6,
    RD = -7,
    out = house(
      body(
        'h53',
        f,
        [
          [0, 0],
          [L, 0],
          [L, -16.9],
          [0, -16.9],
        ],
        [
          [
            [0, 0, E],
            [L, 0, E],
            [L, DK, K],
            [0, DK, K],
          ],
          [
            [0, DK, K],
            [L, DK, K],
            [L, RD, RV],
            [0, RD, RV],
          ],
          [
            [L, -16.9, 13.1],
            [0, -16.9, 13.1],
            [0, RD, RV],
            [L, RD, RV],
          ],
        ],
      ),
      {
        ...BARE,
        style: 'altbau-plaster',
        wall: { mat: 'plaster', tint: '#cfc6bb' },
        roof: TILE,
        eave: 0.12,
        verge: 0,
        floors: 3,
        lift: 1,
        ground: 3.6,
        storey: 3.5,
        win: { frame: WHITE, w: 1, h: 2, sashes: 2, transom: 0.7, bars: [1, 1] },
      },
      [open(f, 0, L, 0)],
      fine,
    ),
    m = out.m,
    W = { frame: WHITE, e: 0.055, deep: 0.16, side: TRIM, sill: null, light: 0.62, lights: [2, 2] as [number, number], sashes: [0.5, 0.5] },
    a = windows({ ...W, w: 0.72, h: 2.02 }, fine),
    g = windows({ ...W, w: 0.72, h: 1.95 }, fine),
    DOOR = [0.35, 0.55, 1.35, 3.85] as const,
    SIDE = [0.95, 2.4, 7.55],
    LOW = [2.95, 4.85, 6.7],
    holes = [...SIDE.flatMap(u => [a(u, 9.2), a(u, 5.62)]), ...LOW.map(u => g(u, 2.05)), gap(...DOOR)],
    // the gable with its swinging foot
    edge: V2[] = [
      [2.15, E],
      [2.5, 12.75],
      [2.75, 13.6],
      [2.85, 14.7],
      [3.2, 15.2],
      [4.95, 17.45],
      [6.7, 15.2],
      [7.05, 14.7],
      [7.15, 13.6],
      [7.4, 12.75],
      [7.75, E],
    ],
    small = windows({ ...W, w: 0.62, h: 1.45, light: 0, bars: [1, 3] }, fine)
  skin(out, f, rect(0, -0.5, L, E), PINK, holes, fine, 0, 0.15)
  bump(out, f, 0, -0.5, L, E)
  const gable = shift(f, 0.02)
  skin(
    out,
    gable,
    [...edge]
      .reverse()
      .map(([u, v]): V2 => [u, v])
      .reverse(),
    PINK,
    [small(4.3, 12.9), small(5.6, 12.9)],
    fine,
    0,
    0,
  )
  const back = (v: number) => (v < K ? ((v - E) * DK) / (K - E) : DK - ((v - K) * (DK - RD)) / (RV - K))
  for (let i = 0; i + 1 < edge.length; i++) {
    const [p, q] = [edge[i], edge[i + 1]],
      r = [f.at(p[0], p[1], 0.14), f.at(p[0], p[1], back(p[1]) - 0.15), f.at(q[0], q[1], back(q[1]) - 0.15), f.at(q[0], q[1], 0.14)]
    m.face([...r].reverse(), p[1] > 14.5 && q[1] > 14.5 ? TILE : { mat: 'roof-slate', tint: '#4b4a4c' })
    m.face(
      r.map(([x, y, z]): [number, number, number] => [x, y, z - 0.06]),
      PINK,
    )
    bar(m, f, p, q, 0.14, 0, 0.15, { mat: 'wood', tint: '#4a322b' })
  }
  // eaves left and right of the gable
  for (const [u0, u1] of [
    [0, 2.4],
    [7.5, L],
  ])
    trim(
      out,
      f,
      [
        [u0, 0],
        [u1, 0],
      ],
      E - 0.3,
      [
        [0, 0],
        [0.05, 0.02],
        [0.24, 0.24],
        [0.3, 0.28],
        [0.3, 0.34],
        [0, 0.38],
      ],
      TRIM,
      fine,
    )
  // a dormer with a hipped hood in the steep tiles
  dormerBox(
    out,
    f,
    {
      u0: 0.25,
      u1: 1.75,
      v0: E + 0.35,
      v1: 14.35,
      eave: E,
      tan: (K - E) / -DK,
      skin: TILE,
      lid: TILE,
      over: 0.2,
      list: [windows({ ...W, w: 0.85, h: 1.3, light: 0, bars: [1, 3] }, fine)(1, 12.85)],
    },
    fine,
  )

  // the oriel: a shallow bow over a stone bowl
  const C = 5.0,
    ring = bow(C - 1.62, C + 1.62, 0.72, fine ? 12 : 4),
    n = ring.length - 1
  {
    // flat windows in a round wall: three facets carry them, the curve runs between
    const pts: V2[] = [ring[0], [C - 1.05, 0.52], [C + 1.05, 0.52], ring[n]].map(
      (p, i) => (i === 1 ? [C - 0.62, 0.66] : i === 2 ? [C + 0.62, 0.66] : p) as V2,
    )
    for (let i = 0; i < 3; i++) {
      const s = facet(f, pts[i], pts[i + 1]),
        w = windows({ ...W, w: i === 1 ? 0.84 : 0.5, h: 2.1, sashes: [1], lights: [i === 1 ? 3 : 2, 2], side: TRIM }, fine)
      skin(out, s.f, rect(0, 4.95, s.L, E - 0.1), PINK, [w(s.L / 2, 9.25), w(s.L / 2, 5.65)], fine, 0, 0.1)
      bump(out, s.f, 0, 4.9, s.L, E)
      if (fine) {
        for (const v of [5.65, 9.25])
          surround(m, s.f, s.L / 2 - (i === 1 ? 0.42 : 0.25), v, s.L / 2 + (i === 1 ? 0.42 : 0.25), v + 2.1, 0.13, 0.04, TRIM, 0.1)
        s.f.block(m, s.L / 2 - (i === 1 ? 0.42 : 0.25), 8.15, s.L / 2 + (i === 1 ? 0.42 : 0.25), 8.72, 0, 0.03, TRIM)
      }
    }
    trim(
      out,
      f,
      pts,
      4.95,
      [
        [0, 0],
        [0.04, 0],
        [0.08, 0.08],
        [0.06, 0.5],
        [0.16, 0.56],
        [0.16, 0.64],
        [0, 0.66],
      ],
      TRIM,
      fine,
    )
    // the bowl below narrows in three steps
    for (const [v0, v1, k0, k1] of [
      [4.3, 4.5, 0.5, 0.74],
      [4.5, 4.72, 0.74, 0.92],
      [4.72, 4.95, 0.92, 1.03],
    ])
      for (let i = 0; i < n; i++) {
        const at = (p: V2, k: number): V2 => [C + (p[0] - C) * (0.72 + 0.28 * k), p[1] * k],
          [p0, q0, p1, q1] = [at(ring[i], k0), at(ring[i + 1], k0), at(ring[i], k1), at(ring[i + 1], k1)]
        m.face([f.at(p0[0], v0, p0[1]), f.at(q0[0], v0, q0[1]), f.at(q1[0], v1, q1[1]), f.at(p1[0], v1, p1[1])], TRIM)
      }
    // its little roof is a dark curved lip that rises towards the middle
    const lid = bow(C - 1.95, C + 1.95, 1.0, 10),
      rise = (u: number) => E + 0.05 + 0.28 * (1 - ((u - C) / 1.95) ** 2)
    for (let i = 0; i + 1 < lid.length; i++) {
      const [p, q] = [lid[i], lid[i + 1]]
      m.face(
        [
          f.at(p[0], rise(p[0]), p[1]),
          f.at(q[0], rise(q[0]), q[1]),
          f.at(q[0], rise(q[0]) + 0.25, 0.02),
          f.at(p[0], rise(p[0]) + 0.25, 0.02),
        ],
        { mat: 'metal', tint: '#4a3a35' },
      )
      m.face(
        [
          f.at(p[0], rise(p[0]) - 0.1, p[1]),
          f.at(q[0], rise(q[0]) - 0.1, q[1]),
          f.at(q[0], rise(q[0]), q[1]),
          f.at(p[0], rise(p[0]), p[1]),
        ],
        { mat: 'metal', tint: '#3a2f2c' },
      )
      m.face(
        [f.at(q[0], rise(q[0]) - 0.1, q[1]), f.at(p[0], rise(p[0]) - 0.1, p[1]), f.at(p[0], E - 0.15, 0.02), f.at(q[0], E - 0.15, 0.02)],
        TRIM,
      )
    }
  }
  if (fine) {
    for (const u of SIDE)
      for (const v of [5.62, 9.2]) {
        surround(m, f, u - 0.36, v, u + 0.36, v + 2.02, 0.17, 0.05, TRIM, 0.12)
        trim(
          out,
          f,
          [
            [u - 0.6, 0],
            [u + 0.6, 0],
          ],
          v - 0.16,
          LEDGE,
          TRIM,
          true,
        )
      }
    for (const u of SIDE) {
      surround(m, f, u - 0.42, 8.15, u + 0.42, 8.72, 0.03, 0.05, TRIM)
      f.block(m, u - 0.4, 8.17, u + 0.4, 8.7, 0, 0.03, TRIM)
    }
    for (const u of LOW) surround(m, f, u - 0.36, 2.05, u + 0.36, 4, 0.17, 0.05, TRIM, 0.05)
    for (const u of [4.3, 5.6]) surround(m, gable, u - 0.31, 12.9, u + 0.31, 14.35, 0.13, 0.04, TRIM, 0.05)
    trim(
      out,
      gable,
      [
        [3.7, 0],
        [6.25, 0],
      ],
      12.7,
      LEDGE,
      TRIM,
      true,
    )
    m.face(
      Array.from({ length: 13 }, (_, i) =>
        gable.at(4.95 + Math.cos((i / 12) * Math.PI) * 0.26, 15.9 + Math.sin((i / 12) * Math.PI) * 0.34, 0.02),
      ),
      { mat: 'plain', tint: '#3b3232' },
    )
    trim(
      out,
      gable,
      [
        [4.55, 0],
        [5.35, 0],
      ],
      15.78,
      LEDGE,
      TRIM,
      true,
    )
    // the band over the ground floor stops at the bowl
    for (const [u0, u1] of [
      [0, C - 1.6],
      [C + 1.6, L],
    ])
      trim(
        out,
        f,
        [
          [u0, 0],
          [u1, 0],
        ],
        4.5,
        LEDGE,
        TRIM,
        true,
      )
    entrance(
      out,
      f,
      ...DOOR,
      0.9,
      PINK,
      [
        [
          0,
          [
            [2.35, 'wood'],
            [0, 'glass'],
          ],
        ],
      ],
      { frame: { mat: 'wood', tint: '#4b3a30' }, door: { mat: 'wood', tint: '#5a4435' } },
    )
    surround(m, f, DOOR[0], DOOR[1], DOOR[2], DOOR[3], 0.15, 0.05, TRIM, 0)
    m.face(
      Array.from({ length: 9 }, (_, i) => f.at(0.85 + Math.cos((i / 8) * Math.PI) * 0.62, 4 + Math.sin((i / 8) * Math.PI) * 0.36, 0.06)),
      TRIM,
    )
    for (let i = 0; i < 4; i++) f.block(m, 0.25, -0.3, 1.45, 0.55 - i * 0.14, 0, 0.3 + i * 0.28, { mat: 'stone', tint: '#8c8880' })
    f.block(m, 0, -0.5, L, 0.9, 0, 0.05, { mat: 'plaster', tint: '#b59d99' })
    number(out, f, 1.85, 3.75, '53')
    pipe(out, f, 0.1, E - 0.3, 0, 0.3, DARK)
    foot(out, f, L, 0.35)
  }
  const turn = Math.atan2(f.t[1], f.t[0])
  for (const [u, d] of [
    [0.6, -6],
    [7.8, -8],
  ]) {
    const [x, y] = spot(f, u, d)
    chimney(out, x, y, Z + 16.8, Z + 19, 0.9, 0.5, turn, clinker('#7a4a3c'))
  }
  return out
}
