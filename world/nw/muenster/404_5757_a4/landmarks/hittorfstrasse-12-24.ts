// Hittorfstraße 12, 14, 16 and 24. 24 is new: black brick, seven tall windows in pale frames, a curved gable, round dormers like portholes in
// a slate roof that swings out. 16 is a house of about 1965 with brick balconies and a roof terrace behind green glass; 12 and 14 are older.
//
// MEASURED: outlines and roofs from the survey and the surface model. 24 on three frames of the drive of 2026: the seven axes come out
// symmetric within 15 cm. 12, 14 and 16 on one frame each, seen from the side: about 30 cm.
import type { Paint, V2 } from '../../../../../kit/mesh.ts'
import type { Face } from '../../../../../kit/shapes.ts'
import type { Part } from '../../../../../kit/landmark.ts'
import {
  bar,
  BARE,
  body,
  box2,
  bump,
  chimney,
  clinker,
  dormerBox,
  flank,
  flush,
  foot,
  gap,
  house,
  line,
  number,
  odd,
  overhang,
  pipe,
  rect,
  roofOver,
  skin,
  windows,
} from './fronts.ts'
import { box, entrance, open, shift, spot, steps, surround } from './plain.ts'
import { facet, trim } from './stuck.ts'

const WHITE = '#e6e6e2',
  PAINT: Paint = { mat: 'paint', tint: '#dededa' },
  SLAB: Paint = { mat: 'concrete', tint: '#a5a095' }

/** An oval window in a short tube that comes out of the steep slate. */
function porthole(out: Part, f: Face, u: number, v: number, p: Paint, back: (v: number) => number, fine: boolean) {
  const m = out.m,
    n = fine ? 24 : 10,
    d = back(v - 0.9) + 0.12,
    at = (i: number, k: number, z: number) => {
      const y = v + Math.sin((i / n) * 2 * Math.PI) * 0.86 * k
      return f.at(u + Math.cos((i / n) * 2 * Math.PI) * 0.7 * k, y, z)
    },
    y = (i: number) => back(v + Math.sin((i / n) * 2 * Math.PI) * 0.86) - 0.1
  for (let i = 0; i < n; i++) {
    m.face([at(i, 1, d), at(i, 1, y(i)), at(i + 1, 1, y(i + 1)), at(i + 1, 1, d)], p)
    m.face([at(i, 0.82, d), at(i, 1, d), at(i + 1, 1, d), at(i + 1, 0.82, d)], p)
    m.face([at(i, 0.82, d - 0.3), at(i, 0.82, d), at(i + 1, 0.82, d), at(i + 1, 0.82, d - 0.3)], p)
  }
  m.face(
    Array.from({ length: n }, (_, i) => at(i, 0.82, d - 0.28)),
    { mat: 'metal', tint: '#3b4c51' },
  )
  if (!fine) return
  f.block(m, u - 0.025, v - 0.7, u + 0.025, v + 0.7, d - 0.28, d - 0.24, { mat: 'paint', tint: '#4a4641' })
}

export function no24(fine: boolean) {
  const Z = 62.4,
    { f, L } = line([163.63, 53.76], [171.55, 41.02], Z),
    M = -1.1,
    B = -13.4,
    BRICK = flush('#35322f'),
    CREAM: Paint = { mat: 'stone', tint: '#cfc8bb' },
    SLATE: Paint = { mat: 'roof-slate', tint: '#6c7176' },
    FRAME = '#4a4641',
    E = 8.65,
    K = 12.4,
    IN = 1.5,
    c = L / 2,
    US = [1.8, 3.8, 5.75, c, 9.25, 11.2, 13.2],
    out = house(
      body(
        'h24',
        f,
        box2(0, M, L, B),
        roofOver(
          [0, L, M, B],
          [
            { v: E, in: [0, 0, 0, 0] },
            { v: E + 0.75, in: [0.62, 0.62, 0.62, 0.62] },
            { v: K, in: [IN, IN, IN, IN] },
          ],
          { from: 5, to: L - 5, d: (M + B) / 2, v: 14.75 },
        ),
      ),
      {
        ...BARE,
        style: 'house-plaster',
        wall: BRICK,
        roof: SLATE,
        eave: 0.02,
        verge: 0,
        floors: 2,
        lift: 0.9,
        ground: 3.8,
        storey: 3.6,
        win: { frame: FRAME, w: 0.95, h: 2.2, sashes: 2, transom: 0, bars: [1, 1] },
      },
      [open(f, 0, L, M), [spot(f, L, M), spot(f, L, B)]],
      fine,
    ),
    m = out.m,
    w = shift(f, M),
    s = flank(f, L, B, M, 'right'),
    W = { frame: FRAME, e: 0.05, deep: 0.3, side: CREAM, sill: null },
    up = windows({ ...W, w: 0.98, h: 2.2, sashes: [0.34, 0.66] }, fine),
    low = windows({ ...W, w: 0.98, h: 2.95, sashes: [0.5, 0.5] }, fine),
    DOOR = [c - 0.5, 0.75, c + 0.5, 3.95] as const,
    holes = [...US.map(u => up(u, 4.95, [5.75, c].includes(u) ? 0.16 : 0)), ...US.filter(u => u !== c).map(u => low(u, 1.0)), gap(...DOOR)],
    SU = [2.3, 6.1, 9.9],
    side = [
      ...SU.map(u => up(u, 4.95)),
      windows({ ...W, w: 3, h: 2.7, sashes: [0.34, 0.33, 0.33] }, fine)(3.6, 0.9),
      windows({ ...W, w: 3, h: 2.7, sashes: [0.34, 0.33, 0.33] }, fine)(8.6, 0.9),
    ]
  skin(out, w, rect(0, -0.5, L, E), BRICK, holes, fine, 0, 0)
  bump(out, w, 0, -0.5, L, E)
  skin(out, s.f, rect(0, -0.5, s.L, E), BRICK, side, fine, 0, 0)
  bump(out, s.f, 0, -0.5, s.L, E)
  for (const u of US) {
    surround(m, w, u - 0.49, 4.95, u + 0.49, 7.15, 0.11, 0.05, CREAM)
    surround(m, w, u - 0.49, u === c ? 0.75 : 1.0, u + 0.49, 3.95, 0.11, 0.05, CREAM, u === c ? 0 : 0.11)
    if (fine) w.block(m, u - 0.47, 4.98, u + 0.47, 5.75, -0.1, -0.08, { mat: 'paint', tint: '#9fb5b3' })
  }
  for (const u of SU) surround(m, s.f, u - 0.49, 4.95, u + 0.49, 7.15, 0.11, 0.05, CREAM)
  if (fine) {
    // thin frames of stone between the floors in the middle
    for (const u of [5.75, c, 9.25]) surround(m, w, u - 0.5, 4.26, u + 0.5, 4.66, 0.03, 0.02, CREAM)
    entrance(
      out,
      w,
      ...DOOR,
      0.45,
      CREAM,
      [
        [
          0,
          [
            [2.35, 'wood'],
            [0, 'glass'],
          ],
        ],
      ],
      { frame: { mat: 'paint', tint: '#2d2b29' }, door: { mat: 'paint', tint: '#2a2826' }, leaf: 'flat' },
    )
    steps(out, w, c - 1.5, c + 1.5, 0.75, 5, 1.3, { mat: 'stone', tint: '#b6b0a4' })
    for (const u of [c - 1.45, c + 1.45]) bar(m, w, [u, 1.7], [u, 0.2], 0.03, 1.2, 1.24, { mat: 'paint', tint: '#d9d7d1' })
    foot(out, w, L, 0.15)
  }
  // the coved eaves, painted in the colour of stone, left and right of the gable and round the south side
  const COVE: readonly V2[] = [
    [0, 0],
    [0.05, 0],
    [0.09, 0.14],
    [0.22, 0.34],
    [0.5, 0.52],
    [0.62, 0.56],
    [0.62, 0.72],
    [0, 0.78],
  ]
  trim(
    out,
    f,
    [
      [0, M],
      [c - 2.55, M],
    ],
    E - 0.72,
    COVE,
    CREAM,
    fine,
  )
  trim(
    out,
    f,
    [
      [c + 2.55, M],
      [L, M],
      [L, B],
    ],
    E - 0.72,
    COVE,
    CREAM,
    fine,
  )
  // the slate reaches out over them
  const lip = (a: V2, b: V2, ia: V2, ib: V2) =>
    m.face([f.at(a[0], E + 0.06, a[1]), f.at(b[0], E + 0.06, b[1]), f.at(ib[0], E + 0.5, ib[1]), f.at(ia[0], E + 0.5, ia[1])], SLATE)
  lip([0, M + 0.66], [c - 2.6, M + 0.66], [0, M - 0.35], [c - 2.6, M - 0.35])
  lip([c + 2.6, M + 0.66], [L + 0.66, M + 0.66], [c + 2.6, M - 0.35], [L - 0.35, M - 0.35])
  lip([L + 0.66, M + 0.66], [L + 0.66, B], [L - 0.35, M - 0.35], [L - 0.35, B])

  // the curved gable
  const half: V2[] = [
      [2.62, E - 0.4],
      [2.78, E - 0.1],
      [2.8, E + 0.35],
      [2.62, E + 0.8],
      [2.7, E + 1.15],
      [2.45, E + 1.32],
      [2.0, E + 1.45],
      [1.6, E + 1.72],
      [1.4, E + 2.1],
      [1.34, E + 2.5],
      [1.12, E + 2.66],
      [1.0, E + 2.95],
      [0.72, E + 3.3],
      [0.38, E + 3.52],
      [0, E + 3.6],
    ],
    ring: V2[] = [
      ...half.map(([x, v]): V2 => [c + x, v]),
      ...[...half]
        .reverse()
        .slice(1)
        .map(([x, v]): V2 => [c - x, v]),
    ],
    g = shift(w, 0.04),
    back = (v: number) => -Math.max(0.05, v < E + 0.75 ? (v - E) * 0.83 : 0.62 + ((v - E - 0.75) * (IN - 0.62)) / (K - E - 0.75))
  skin(out, g, ring, BRICK, [up(c, 8.6, 0.25)], fine, 0, 0)
  surround(m, g, c - 0.49, 8.6, c + 0.49, 10.8, 0.11, 0.05, CREAM)
  for (let i = 0; i + 1 < ring.length; i++) {
    const [p, q] = [ring[i], ring[i + 1]]
    m.face(
      [w.at(p[0], p[1], 0.16), w.at(p[0], p[1], back(p[1]) - 0.3), w.at(q[0], q[1], back(q[1]) - 0.3), w.at(q[0], q[1], 0.16)].reverse(),
      CREAM,
    )
    bar(m, g, p, q, 0.12, -0.02, 0.12, CREAM)
  }
  // portholes
  for (const u of [2.6, L - 2.6]) porthole(out, w, u, 10.35, CREAM, back, fine)
  for (const u of SU) porthole(out, s.f, u, 10.35, CREAM, back, fine)
  // the terrace on the south side under its awning
  box(m, s.f, 2, 10.6, 0, 3.4, 3.55, 3.85, { mat: 'metal', tint: '#2c2b2a' }, { mat: 'metal', tint: '#3c3b39' }, 0.02)
  for (const u of [2.1, 10.4]) s.f.block(m, u, 0, u + 0.16, 3.55, 3.15, 3.31, { mat: 'metal', tint: '#2c2b2a' })
  s.f.block(m, 1.8, 0, 10.8, 0.25, 0, 3.6, { mat: 'paving', tint: '#a9a499' })
  box(m, f, 9.9, 10.6, -8.6, -7.9, 14, 15.6, { mat: 'paint', tint: '#2c2b2a' }, { mat: 'metal', tint: '#2c2b2a' }, 0.05)
  return out
}

export function no16(fine: boolean) {
  const Z = 62.72,
    { f, L } = line([179.84, 29.35], [187.33, 17.26], Z),
    M = -1.4,
    B = -14.5,
    TINT = '#514643',
    BRICK = clinker(TINT),
    SLATE: Paint = { mat: 'roof-slate', tint: '#474a4f' },
    WOOD: Paint = { mat: 'wood', tint: '#5d4438' },
    GLASS: Paint = { mat: 'paint', tint: '#7fa893' },
    E = 6.3,
    out = house(
      body(
        'h16',
        f,
        box2(0, M, L, B),
        roofOver(
          [0, L, M, B],
          [
            { v: E, in: [0, 0, 0, 0] },
            { v: 9.45, in: [1.1, 2.2, 1.2, 1.2] },
          ],
          { from: 4.6, to: L - 3.6, d: -7.6, v: 13.1 },
        ),
      ),
      {
        ...BARE,
        style: 'house-brick',
        wall: BRICK,
        roof: SLATE,
        eave: 0.02,
        verge: 0,
        floors: 2,
        lift: 0.5,
        ground: 3,
        storey: 3,
        win: { frame: WHITE, w: 1.6, h: 1.4, sashes: 2, transom: 0, bars: [1, 1] },
      },
      [open(f, 0, L, M)],
      fine,
    ),
    m = out.m,
    w = shift(f, M),
    W = { frame: WHITE, e: 0.08, deep: 0.1, side: BRICK, sill: PAINT, ledge: [0.06, 0.05, 0.04] as [number, number, number] },
    wide = windows({ ...W, w: 2.6, h: 1.65, sashes: [0.25, 0.5, 0.25] }, fine),
    doors = windows({ ...W, w: 2.9, h: 2.1, sashes: [0.25, 0.25, 0.25, 0.25], frame: '#5b4636', sill: null }, fine),
    DOOR = [6.6, 0.3, 7.6, 2.45] as const
  skin(
    out,
    w,
    rect(0, -0.5, L, E),
    BRICK,
    [
      doors(2.4, 3.3),
      doors(11.2, 3.3),
      windows({ ...W, w: 1.6, h: 1.3, sashes: [0.5, 0.5] }, fine)(6.9, 3.95),
      gap(...DOOR),
      windows({ ...W, w: 0.7, h: 1.8, sashes: [1], room: 'hall' }, fine)(8.5, 0.7),
    ],
    fine,
    0,
    0.3,
  )
  bump(out, w, 0, -0.5, L, E)
  // two bays of one floor, balconies of brick on top
  for (const [a, b] of [
    [0, 4.69],
    [9.64, 13.57],
  ]) {
    const ring: V2[] = [
      [a, M],
      [a, 0],
      [b, 0],
      [b, M],
    ]
    for (let i = 0; i < 3; i++) {
      const q = facet(f, ring[i], ring[i + 1])
      skin(
        out,
        q.f,
        rect(0, -0.5, q.L, 3.1),
        BRICK,
        i === 1 ? [wide(q.L / 2, 1.15)] : a || i < 2 ? [] : [windows({ ...W, w: 1.0, h: 1.9, sashes: [1] }, fine)(q.L / 2, 1.0)],
        fine,
        0,
        0.3,
      )
      bump(out, q.f, 0, -0.5, q.L, 4.2)
      q.f.block(m, -0.15, 3.1, q.L + 0.15, 3.24, -0.2, 0.18, SLAB)
      skin(out, q.f, rect(0, 3.24, q.L, 4.15), BRICK, [], fine, 0, 0.2)
      m.face([q.f.at(0, 4.15, -0.15), q.f.at(q.L, 4.15, -0.15), q.f.at(q.L, 3.24, -0.15), q.f.at(0, 3.24, -0.15)], BRICK)
      q.f.block(m, -0.05, 4.15, q.L + 0.05, 4.22, -0.2, 0.05, clinker(TINT, true))
    }
    m.face(
      ring.map(([u, d]) => f.at(u, 3.26, d)),
      { mat: 'paving', tint: '#9a958b' },
    )
  }
  // the broad board of wood under the terrace, white posts, the rail of green glass
  m.face([f.at(-0.3, 5.75, M - 0.05), f.at(L + 0.2, 5.75, M - 0.05), f.at(L + 0.2, 5.75, 0.35), f.at(-0.3, 5.75, 0.35)].reverse(), WOOD)
  f.block(m, -0.3, 5.75, L + 0.2, 6.5, 0.25, 0.35, WOOD)
  for (const u of [-0.3, L + 0.1]) f.block(m, u, 5.75, u + 0.1, 6.5, M, 0.35, WOOD)
  f.block(m, -0.36, 6.48, L + 0.26, 6.58, 0.2, 0.42, { mat: 'metal', tint: '#3d4043' })
  m.face([f.at(-0.3, 6.5, 0.35), f.at(L + 0.2, 6.5, 0.35), f.at(L + 0.2, 6.5, M - 0.1), f.at(-0.3, 6.5, M - 0.1)], {
    mat: 'paving',
    tint: '#8c877e',
  })
  for (const u of [4.45, 9.8]) f.block(m, u, 4.2, u + 0.1, 5.75, -0.16, -0.06, PAINT)
  for (let u = -0.25, n = 0; n < 8; n++, u += L / 8 + 0.05) {
    f.block(m, u, 6.66, u + L / 8, 7.5, 0.28, 0.3, GLASS)
    if (fine) f.block(m, u - 0.03, 6.5, u + 0.02, 7.58, 0.26, 0.32, { mat: 'metal', tint: '#c3c6c6' })
  }
  f.block(m, -0.3, 7.54, L + 0.2, 7.58, 0.26, 0.32, { mat: 'metal', tint: '#c3c6c6' })
  // the slate front of the top floor behind it
  dormerBox(
    out,
    f,
    {
      u0: 2.2,
      u1: 11.8,
      v0: 6.5,
      v1: 9.3,
      eave: E - 1.4 * 2.86,
      tan: 2.86,
      skin: SLATE,
      lid: { mat: 'metal', tint: '#4a4d50' },
      over: 0.25,
      list: [3.8, 7, 10.2].map(u => windows({ ...W, w: 2.2, h: 2.05, sashes: [0.5, 0.5], side: SLATE, sill: null }, fine)(u, 6.6)),
    },
    fine,
  )
  if (fine) {
    odd(
      out,
      w,
      [0, 0.1, L, 5.6],
      [gap(0, 0, 4.7, 5.8), gap(9.6, 0, 13.6, 5.8), gap(...DOOR), gap(8.1, 0.7, 8.9, 2.5), gap(6.1, 3.9, 7.7, 5.3)],
      0.15,
      ['#423936', '#605552'],
    )
    entrance(out, w, ...DOOR, 0.2, BRICK, [[0, [[0, 'wood']]]], { frame: PAINT, door: { mat: 'wood', tint: '#6b4a33' } })
    steps(out, w, 6, 8.2, 0.3, 2, 1.2, SLAB)
    number(out, w, 7.95, 1.9, '16')
  }
  const [x, y] = spot(f, 9.6, -7)
  chimney(out, x, y, Z + 11.9, Z + 13.9, 0.9, 0.6, Math.atan2(f.t[1], f.t[0]), BRICK)
  return out
}

/** Two sashes side by side in a brick wall, white. */
const sashes = (fine: boolean, side: Paint, w: number, h: number, n = 2) =>
  windows(
    {
      frame: WHITE,
      e: 0.075,
      deep: 0.1,
      side,
      sill: { mat: 'concrete', tint: '#8f8a80' },
      ledge: [0.05, 0.05, 0.04],
      w,
      h,
      sashes: Array.from({ length: n }, () => 1 / n),
    },
    fine,
  )

export function no14(fine: boolean) {
  const Z = 62.25,
    { f, L } = line([190.5, 12.28], [196.33, 2.62], Z),
    M = -0.45,
    TINT = '#54413f',
    BRICK = clinker(TINT),
    E = 7.55,
    T = 0.82,
    TILE: Paint = { mat: 'roof-tile', tint: '#54463f' },
    out = house(
      body(
        'h14',
        f,
        box2(0, M, L, -13),
        roofOver(
          [0, L, M, -13],
          [
            { v: E, in: [0, 0, 0, 0] },
            { v: E + 0.82, in: [1, 1, 1, 0] },
          ],
          { from: 6, to: L, d: -6.7, v: 12.6 },
        ),
      ),
      {
        ...BARE,
        style: 'house-brick',
        wall: BRICK,
        roof: TILE,
        eave: 0.02,
        verge: 0,
        floors: 2,
        lift: 0.9,
        ground: 3,
        storey: 3,
        win: { frame: WHITE, w: 1.3, h: 1.4, sashes: 2, transom: 0, bars: [1, 1] },
      },
      [open(f, 0, L, M)],
      fine,
    ),
    m = out.m,
    w = shift(f, M),
    DOOR = [4.35, 0.5, 5.35, 2.5] as const,
    p = sashes(fine, BRICK, 1.5, 1.25),
    q = sashes(fine, BRICK, 2, 1.25, 3),
    side = [p(1.55, 5.3), q(8.8, 5.3), q(1.6, 1.85), q(8.8, 1.85)]
  skin(out, w, rect(0, -0.5, L, E), BRICK, side, fine, 0, 0.3)
  bump(out, w, 0, -0.5, L, E)
  // the middle part with the stairs: a round trellis of brick lights them
  skin(out, f, rect(3.3, -0.5, 6.6, E), BRICK, [sashes(fine, BRICK, 1.15, 1.4)(4.95, 5.25), gap(...DOOR)], fine, 0, 0.3)
  for (const [u, s] of [
    [3.3, 'left'],
    [6.6, 'right'],
  ] as const) {
    const g = flank(f, u, M, 0, s)
    skin(out, g.f, rect(0, -0.5, g.L, E), BRICK, [], fine, 0, 0)
  }
  overhang(
    out,
    [spot(f, 0, 0), spot(f, L, 0)],
    Z + E,
    0.45,
    T,
    { mat: 'wood', tint: '#4b3a32' },
    fine,
    { mat: 'wood', tint: '#3c2f29' },
    { mat: 'metal', tint: '#4a4d4f' },
  )
  f.block(m, 2.6, 2.72, 6.7, 2.86, 0, 0.95, { mat: 'concrete', tint: '#8f8b82' })
  if (fine) {
    const C = [4.95, 3.95],
      R = 0.48
    m.face(
      Array.from({ length: 20 }, (_, i) =>
        f.at(C[0] + Math.cos((i / 20) * 2 * Math.PI) * R, C[1] + Math.sin((i / 20) * 2 * Math.PI) * R, 0.005),
      ),
      { mat: 'plain', tint: '#1d1c1c' },
    )
    for (let k = -2; k <= 2; k++)
      for (const s of [-1, 1]) {
        const o = k * 0.2,
          h = Math.sqrt(R * R - (o * o) / 1) * 0.72
        bar(m, f, [C[0] + o * 0.7 - h, C[1] - s * (o * 0.7 + h)], [C[0] + o * 0.7 + h, C[1] - s * (o * 0.7 - h)], 0.05, 0.005, 0.05, {
          mat: 'concrete',
          tint: '#9b958a',
        })
      }
    odd(out, w, [0, 0.1, L, 7], [...side, gap(3.2, 0, 6.7, 7.5)], 0.14, ['#463532', '#624f4b'])
    entrance(out, f, ...DOOR, 0.35, BRICK, [[0, [[0, 'wood']]]], { frame: PAINT, door: PAINT })
    steps(out, f, 4, 5.7, 0.5, 3, 0.9, SLAB)
    number(out, f, 5.75, 1.9, '14')
    pipe(out, w, 0.15, E, 0, 0.45)
    foot(out, w, L, 0.4)
  }
  for (const u of [2.2, 8.2])
    dormerBox(
      out,
      w,
      {
        u0: u - 0.85,
        u1: u + 0.85,
        v0: E + 0.75,
        v1: E + 2.1,
        eave: E,
        tan: T,
        skin: { mat: 'metal', tint: '#6f767a' },
        lid: { mat: 'metal', tint: '#5c6367' },
        over: 0.1,
        list: [sashes(fine, PAINT, 1.3, 0.95)(u, E + 0.95)],
      },
      fine,
    )
  const [x, y] = spot(f, 5.4, -6.9)
  chimney(out, x, y, Z + 11.9, Z + 14, 1.1, 0.55, Math.atan2(f.t[1], f.t[0]), BRICK)
  return out
}

export function no12(fine: boolean) {
  const Z = 62.15,
    { f, L } = line([195.81, 2.49], [200.45, -5.2], Z),
    M = -0.84,
    BRICK = clinker('#574642'),
    STONE: Paint = { mat: 'stone', tint: '#bfa681' },
    TILE: Paint = { mat: 'roof-tile', tint: '#5a4a43' },
    E = 7.75,
    T = 0.82,
    out = house(
      body(
        'h12',
        f,
        box2(0, M, L, -13.5),
        roofOver(
          [0, L, M, -13.5],
          [
            { v: E, in: [0, 0, 0, 0] },
            { v: E + 0.82, in: [1, 1, 0, 1] },
          ],
          { from: 0, to: L - 5, d: -7.2, v: 12.7 },
        ),
      ),
      {
        ...BARE,
        style: 'house-brick',
        wall: BRICK,
        roof: TILE,
        eave: 0.02,
        verge: 0,
        floors: 2,
        lift: 0.9,
        ground: 3,
        storey: 3,
        win: { frame: WHITE, w: 1.3, h: 1.4, sashes: 2, transom: 0, bars: [1, 1] },
      },
      [open(f, 0, L, M)],
      fine,
    ),
    m = out.m,
    w = shift(f, M),
    p = sashes(fine, BRICK, 1.9, 1.3, 3),
    side = [p(2.2, 5.3), p(2.2, 1.9), sashes(fine, BRICK, 2.2, 1.3, 3)(6.5, 5.3)]
  skin(out, w, rect(0, -0.5, L, E), BRICK, side, fine, 0, 0.3)
  bump(out, w, 0, -0.5, L, E)
  overhang(
    out,
    [spot(f, 0, M), spot(f, L, M)],
    Z + E,
    0.45,
    T,
    { mat: 'wood', tint: '#4b3a32' },
    fine,
    { mat: 'wood', tint: '#3c2f29' },
    { mat: 'metal', tint: '#4a4d4f' },
  )
  // the bay of sandstone with its slab
  const ring: V2[] = [
    [4.4, M],
    [4.4, 0.15],
    [8.5, 0.15],
    [8.5, M],
  ]
  for (let i = 0; i < 3; i++) {
    const q = facet(f, ring[i], ring[i + 1])
    skin(
      out,
      q.f,
      rect(0, -0.5, q.L, 4.3),
      STONE,
      i === 1 ? [sashes(fine, STONE, 2.7, 1.9, 3)(q.L / 2, 1.75), sashes(fine, STONE, 1, 0.5, 1)(q.L / 2, 0.2)] : [],
      fine,
      0,
      0.3,
    )
    bump(out, q.f, 0, -0.5, q.L, 4.3)
  }
  trim(
    out,
    f,
    ring,
    4.15,
    [
      [0, 0],
      [0.05, 0],
      [0.12, 0.12],
      [0.12, 0.25],
      [0, 0.28],
    ],
    STONE,
    fine,
  )
  m.face(
    ring.map(([u, d]) => f.at(u, 4.42, d)),
    { mat: 'metal', tint: '#5c6367' },
  )
  if (fine) {
    odd(out, w, [0, 0.1, 4.3, 7.2], side, 0.14, ['#473837', '#655451'])
    pipe(out, w, 0.15, E, 0, 0.45)
    foot(out, w, L, 0.4)
  }
  return out
}
