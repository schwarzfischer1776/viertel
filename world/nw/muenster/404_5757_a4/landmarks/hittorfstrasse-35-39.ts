// Hittorfstraße 35 to 39. 35: cream plaster under a gable hung with red tiles, its foot swinging out over the wall, an oriel on the right.
// 37: a plain brick front of our time. 39: a white town house with a tower and a roof terrace, built new in the old manner.
//
// MEASURED: outlines and roofs from the survey and the surface model; the fronts on two frames each of the drive of 2026, laid flat to scale:
// about 15 cm, 25 cm above the eaves.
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
  flank,
  foot,
  gap,
  house,
  line,
  number,
  odd,
  pipe,
  plate,
  railing,
  rect,
  roofOver,
  roofWindow,
  skin,
  windows,
  ZINC,
} from './fronts.ts'
import { box, entrance, open, shift, spot, steps, surround } from './plain.ts'
import { facet, LEDGE, trim } from './stuck.ts'

const WHITE = '#e8e8e4',
  TRIM: Paint = { mat: 'plaster', tint: '#e2e1da' },
  PAINT: Paint = { mat: 'paint', tint: '#dcdcd7' },
  SLAB: Paint = { mat: 'stone', tint: '#8c8880' },
  SLATE: Paint = { mat: 'roof-slate', tint: '#3a3d41' },
  IRON: Paint = { mat: 'paint', tint: '#22262a' }

export function no35(fine: boolean) {
  const { f, L } = line([119.69, 89.07], [114.61, 96.92], 62.45),
    M = -0.35,
    CREAM: Paint = { mat: 'plaster', tint: '#d6cda9' },
    TILE: Paint = { mat: 'roof-tile', tint: '#813b2e' },
    BASE = clinker('#674843'),
    W0 = 5.62, // where the tiles begin
    K = 8.5,
    D1 = M - 0.55,
    roof: [number, number, number][][] = [
      [
        [0, M, W0],
        [L, M, W0],
        [L, D1, K],
        [0, D1, K],
      ],
      [
        [0, D1, K],
        [L, D1, K],
        [L, -6, 12],
        [0, -6, 12],
      ],
      [
        [L, -12.7, 9.7],
        [0, -12.7, 9.7],
        [0, -6, 12],
        [L, -6, 12],
      ],
    ],
    out = house(
      body('h35', f, box2(0, M, L, -12.7), roof),
      {
        ...BARE,
        style: 'house-plaster',
        wall: CREAM,
        roof: TILE,
        eave: 0.12,
        verge: 0,
        floors: 3,
        lift: 1.2,
        ground: 3.3,
        storey: 3.2,
        win: { frame: WHITE, w: 1.1, h: 1.6, sashes: 2, transom: 0.7, bars: [1, 1] },
      },
      [open(f, 0, L, M)],
      fine,
    ),
    m = out.m,
    w = shift(f, M),
    W = { frame: WHITE, e: 0.06, deep: 0.18, side: TRIM, sill: null, sashes: [0.5, 0.5], light: 0.6 },
    one = windows({ ...W, w: 0.9, h: 1.85 }, fine),
    two = windows({ ...W, w: 1.5, h: 1.85, sashes: [0.36, 0.64] }, fine),
    tiny = windows({ ...W, w: 0.46, h: 0.52, sashes: [1], light: 0, room: 'hall' }, fine),
    cell = windows({ ...W, w: 0.7, h: 0.5, light: 0, room: 'dark' }, fine),
    DOOR = [0.55, 0.95, 1.6, 3.1] as const,
    holes = [one(3.42, 2.18), two(6.7, 2.14), tiny(0.78, 3.62), tiny(1.38, 3.62), cell(6.3, 0.4), gap(...DOOR)]
  skin(out, w, rect(0, -0.6, L, W0 + 0.1), CREAM, holes, fine, 0, 0.3)
  bump(out, w, 0, -0.6, L, W0)
  // plinth of red brick, white frames
  for (const [a, b] of [
    [0, 0.5],
    [1.65, 5.95],
    [6.65, L],
  ])
    w.block(m, a, -0.6, b, 1.32, 0, 0.04, BASE)
  if (fine) {
    surround(m, w, 2.97, 2.18, 3.87, 4.03, 0.12, 0.04, TRIM)
    surround(m, w, 5.95, 2.14, 7.45, 3.99, 0.13, 0.04, TRIM)
    surround(m, w, 0.55, 3.62, 1.01, 4.14, 0.09, 0.03, TRIM)
    surround(m, w, 1.15, 3.62, 1.61, 4.14, 0.09, 0.03, TRIM)
    for (const [a, b] of [
      [2.8, 4.04],
      [5.76, 7.64],
    ])
      trim(
        out,
        w,
        [
          [a, 0],
          [b, 0],
        ],
        1.94,
        LEDGE,
        TRIM,
        true,
      )
    w.block(m, 6.0, 2.14, 7.4, 2.3, 0.02, 0.2, { mat: 'paint', tint: '#5b3527' })
    entrance(out, w, ...DOOR, 0.35, TRIM, [[0, [[0, 'wood']]]], {
      frame: { mat: 'wood', tint: '#2f2420' },
      door: { mat: 'wood', tint: '#33261f' },
    })
    steps(out, w, 0.35, 1.9, 0.95, 5, 0.6, SLAB)
    // glass canopy on white scrolls
    const G: Paint = { mat: 'paint', tint: '#b9c3c1' }
    m.face([w.at(0.2, 3.5, 0.02), w.at(0.2, 3.3, 1.05), w.at(2.25, 3.3, 1.05), w.at(2.25, 3.5, 0.02)], G)
    m.face([w.at(2.25, 3.49, 0.02), w.at(2.25, 3.29, 1.05), w.at(0.2, 3.29, 1.05), w.at(0.2, 3.49, 0.02)], G)
    for (const u of [0.3, 1.2, 2.12]) {
      const g = flank(w, u, 0, 1, 'left').f
      bar(m, g, [0.02, 3.44], [1, 3.26], 0.03, -0.01, 0.015, PAINT)
      for (let k = 0; k < 9; k++) {
        const t = (i: number): V2 => [0.05 + 0.62 * Math.sin((i / 9) * 1.45), 2.72 + 0.55 * (1 - Math.cos((i / 9) * 1.45))]
        bar(m, g, t(k), t(k + 1), 0.025, -0.01, 0.015, PAINT)
        const s = (i: number): V2 => [0.3 + Math.cos(i * 0.75) * 0.13 * (1 - i / 14), 3.2 + Math.sin(i * 0.75) * 0.1 * (1 - i / 14)]
        bar(m, g, s(k), s(k + 1), 0.02, -0.01, 0.015, PAINT)
      }
    }
    number(out, w, 4.75, 3.4, '35')
    pipe(out, w, 5.45, W0, 0, 0.16, DARK)
    foot(out, w, L, 0.4)
    w.block(m, L - 0.14, 0, L + 0.06, 8.2, -0.1, 0.03, SLATE)
  }
  w.block(m, 0, W0 - 0.16, 5.55, W0 - 0.02, 0, 0.16, TRIM)
  cove(
    out,
    w,
    [
      [0, 0],
      [5.5, 0],
    ],
    W0 - 0.05,
    W0 - 0.02,
    0.2,
    DARK,
    fine,
    DARK,
    0.12,
  )

  // two dormers in the steep tiles, slate at their sides, a little hood over them
  for (const [u, n, k] of [
    [1.05, 0.72, 1],
    [3.35, 1.2, 2],
  ]) {
    const g = shift(w, -0.06)
    skin(
      out,
      g,
      rect(u - n / 2 - 0.1, W0 + 0.04, u + n / 2 + 0.1, 7.85),
      PAINT,
      [windows({ ...W, w: n, h: 1.95, side: PAINT, deep: 0.03, sashes: k > 1 ? [0.5, 0.5] : [1], light: 0.62 }, fine)(u, W0 + 0.1)],
      fine,
      0,
      0,
    )
    for (const s of [-1, 1]) {
      const e = u + s * (n / 2 + 0.1),
        o = e + s * 0.17
      for (const [x, d] of [
        [e, 0],
        [o, -0.05],
      ]) {
        const q = [w.at(x, W0, d - 0.06), w.at(x, 7.95, d - 0.06), w.at(x, 7.95, -0.6), w.at(x, W0, -0.2)]
        m.face(s > 0 ? q.reverse() : q, SLATE)
      }
      const q = [w.at(e, W0, -0.02), w.at(o, W0, -0.06), w.at(o, 7.95, -0.06), w.at(e, 7.95, -0.02)]
      m.face(s > 0 ? q : q.reverse(), SLATE)
    }
    const a = u - n / 2 - 0.34,
      b = u + n / 2 + 0.34
    plate(
      m,
      w,
      [
        [a, 0.2, 7.86],
        [b, 0.2, 7.86],
        [b, -0.62, 8.32],
        [a, -0.62, 8.32],
      ],
      TILE,
      { mat: 'wood', tint: '#4c332a' },
      fine,
      0.06,
    )
  }

  // the gable: hung with tiles, white boards along its bent edge
  const c = 4.8,
    A = 2.2,
    B = 7.25,
    K0 = 3.0,
    K1 = 6.65,
    KV = 11,
    TOP = 12.75,
    P = -0.36,
    V0 = 8.15,
    g = shift(w, P),
    back = (v: number) => -((v - K) / 0.67) - 1.2
  skin(
    out,
    g,
    [
      [A, V0],
      [B, V0],
      [K1, KV],
      [c, TOP],
      [K0, KV],
    ],
    TILE,
    [windows({ ...W, w: 1.18, h: 1.5, side: PAINT, deep: 0.08, light: 0.5, bars: [1, 1] }, fine)(4.55, 9.02)],
    fine,
    0,
    0,
  )
  for (const [a, b] of [
    [
      [A, V0],
      [K0, KV],
    ],
    [
      [K0, KV],
      [c, TOP],
    ],
    [
      [c, TOP],
      [K1, KV],
    ],
    [
      [K1, KV],
      [B, V0],
    ],
  ] as [V2, V2][]) {
    const q = [
      f.at(a[0], a[1], M + P + 0.22),
      f.at(b[0], b[1], M + P + 0.22),
      f.at(b[0], b[1], back(b[1])),
      f.at(a[0], a[1], Math.min(-0.9, back(a[1]))),
    ]
    m.face(q, TILE)
    m.face(
      [...q].reverse().map(([x, y, z]): [number, number, number] => [x, y, z - 0.05]),
      PAINT,
    )
    bar(m, shift(g, 0.2), a, b, 0.24, -0.03, 0.05, PAINT)
  }
  if (fine) {
    surround(m, g, 3.96, 9.02, 5.14, 10.52, 0.1, 0.04, PAINT, 0.06)
    // a small eye under the ridge
    const n = 10
    m.face(
      [
        ...Array.from({ length: n + 1 }, (_, i) =>
          g.at(4.55 + Math.cos((i / n) * Math.PI) * 0.24, 11.2 + Math.sin((i / n) * Math.PI) * 0.2, 0.03),
        ),
      ],
      { mat: 'plain', tint: '#241f1d' },
    )
    g.block(m, 4.28, 11.12, 4.82, 11.2, 0, 0.08, SLATE)
  }

  // the oriel
  const ring: V2[] = [
      [5.62, M],
      [6.55, 0.18],
      [8.2, 0.18],
      [8.62, M],
    ],
    low = 5.02,
    high = 8.25
  for (let i = 0; i < 3; i++) {
    const q = facet(f, ring[i], ring[i + 1]),
      win = i < 2 ? [windows({ ...W, w: i ? 1.02 : 0.68, h: 1.88, sashes: i ? [0.5, 0.5] : [1] }, fine)(q.L / 2, 5.92)] : []
    skin(out, q.f, rect(0, low, q.L, high), CREAM, win, fine, 0, 0.2)
    bump(out, q.f, 0, low, q.L, high)
    if (fine && win.length) surround(m, q.f, q.L / 2 - (i ? 0.51 : 0.34), 5.92, q.L / 2 + (i ? 0.51 : 0.34), 7.8, 0.1, 0.04, TRIM, 0)
    if (fine && i === 1) q.f.block(m, 0.22, 5.18, q.L - 0.22, 5.6, 0, 0.03, TRIM)
    // over the oriel: a low roof of slate
    const [p, r] = [ring[i], ring[i + 1]],
      h = (x: V2, k: number): V2 => [7.1 + (x[0] - 7.1) * k, M + (x[1] - M) * k]
    m.face(
      [
        f.at(h(p, 1.18)[0], high + 0.28, h(p, 1.3)[1] + (p[1] > 0 ? 0.1 : 0)),
        f.at(h(r, 1.18)[0], high + 0.28, h(r, 1.3)[1] + (r[1] > 0 ? 0.1 : 0)),
        f.at(h(r, 0.6)[0], high + 0.75, M - 0.5),
        f.at(h(p, 0.6)[0], high + 0.75, M - 0.5),
      ],
      SLATE,
    )
  }
  m.face(ring.map(([u, d]) => f.at(u, low, d)).reverse(), TRIM)
  trim(
    out,
    f,
    ring,
    low - 0.5,
    [
      [-0.5, 0],
      [-0.1, 0.02],
      [0.02, 0.28],
      [0.12, 0.34],
      [0.12, 0.46],
      [-0.1, 0.52],
    ],
    TRIM,
    fine,
  )
  trim(out, f, ring, 5.66, LEDGE, TRIM, fine)
  trim(
    out,
    f,
    [...ring, [L, M]],
    high - 0.02,
    [
      [-0.1, 0],
      [0.05, 0],
      [0.1, 0.12],
      [0.28, 0.16],
      [0.28, 0.26],
      [-0.1, 0.3],
    ],
    TRIM,
    fine,
  )
  trim(
    out,
    f,
    [...ring, [L, M]],
    high + 0.2,
    [
      [0.26, 0],
      [0.38, 0],
      [0.38, 0.1],
      [0.26, 0.12],
    ],
    DARK,
    fine,
  )
  // behind it the wall goes up to the same cornice
  skin(out, w, rect(5.5, W0, L, high), CREAM, [], fine, 0.005, 0)
  m.face(
    [f.at(5.5, high + 0.24, M + 0.05), f.at(L, high + 0.24, M + 0.05), f.at(L, K + 0.1, D1 - 0.1), f.at(5.5, K + 0.1, D1 - 0.1)],
    SLATE,
  )
  {
    const q = [w.at(5.5, W0, 0), w.at(5.5, high + 0.2, 0), w.at(5.5, high + 0.2, -0.7), w.at(5.5, W0, -0.1)]
    m.face(q, SLATE)
  }
  const [x, y] = spot(f, 0.5, -5.4)
  chimney(out, x, y, 62.45 + 11.2, 62.45 + 13.4, 0.6, 0.5, Math.atan2(f.t[1], f.t[0]), BASE)
  return out
}

export function no37(fine: boolean) {
  const { f, L } = line([114.76, 96.7], [109.18, 105.32], 62.33),
    TINT = '#745450',
    BRICK = clinker(TINT),
    TILE: Paint = { mat: 'roof-tile', tint: '#4b4745' },
    FRAME = '#54504c',
    EDGE: Paint = { mat: 'metal', tint: '#3b3e42' },
    E = 9.4,
    out = house(
      body('h37', f, box2(0, 0, L, -12.7), [
        [
          [0, 0, E],
          [L, 0, E],
          [L, -6.2, 13.45],
          [0, -6.2, 13.45],
        ],
        [
          [L, -12.7, 9.35],
          [0, -12.7, 9.35],
          [0, -6.2, 13.45],
          [L, -6.2, 13.45],
        ],
      ]),
      {
        ...BARE,
        style: 'house-brick',
        wall: BRICK,
        roof: TILE,
        eave: 0.2,
        verge: 0,
        floors: 3,
        lift: 0.6,
        ground: 3,
        storey: 2.9,
        win: { frame: FRAME, w: 1.2, h: 1.5, sashes: 2, transom: 0, bars: [1, 1] },
      },
      [open(f, 0, L, 0)],
      fine,
    ),
    m = out.m,
    W = {
      frame: FRAME,
      e: 0.06,
      deep: 0.26,
      side: BRICK,
      sill: EDGE,
      ledge: [0.03, 0.05, 0.02] as [number, number, number],
      sashes: [0.55, 0.45],
    },
    a = windows({ ...W, w: 1.2, h: 1.46 }, fine),
    b = windows({ ...W, w: 1.86, h: 1.78, sashes: [0.33, 0.34, 0.33] }, fine),
    c = windows({ ...W, w: 1.2, h: 1.7 }, fine),
    DOOR = [7, 0.15, 8.9, 3.25] as const,
    holes = [a(2.4, 7.5), a(5, 7.5), b(7.95, 7.2), a(2.35, 4.63), a(4.95, 4.63), b(7.85, 4.33), c(2.3, 1.6), c(4.85, 1.6), gap(...DOOR)]
  skin(out, f, rect(0, -0.6, L, E), BRICK, holes, fine, 0, 0.2)
  bump(out, f, 0, -0.6, L, E)
  f.block(m, 0, 0, 0.36, 9.45, 0, 0.1, { mat: 'metal', tint: '#3e4246' })
  f.block(m, 0, 9.42, L + 0.05, 9.66, -0.1, 0.24, EDGE)
  if (fine) {
    odd(out, f, [0.4, 0.1, L, 9], holes, 0.2, ['#634642', '#82635f'])
    // rows of brick that stand out a little between the floors
    for (const v of [3.36, 3.52, 3.68, 6.2, 6.36, 6.52, 9.1, 9.24]) f.block(m, 0.36, v, L, v + 0.075, 0, 0.018, BRICK)
    entrance(
      out,
      f,
      ...DOOR,
      0.9,
      BRICK,
      [
        [0.6, [[0, 'glass']]],
        [
          0,
          [
            [2.3, 'wood'],
            [0, 'glass'],
          ],
        ],
      ],
      { frame: { mat: 'paint', tint: '#45433f' }, door: { mat: 'paint', tint: '#4a4742' }, leaf: 'flat' },
    )
    f.block(m, 6.8, 0, 9.1, 0.15, 0, 0.8, SLAB)
    number(out, f, 6.6, 1.9, '37')
    foot(out, f, L, 0.3)
  }
  box(m, f, 8.7, 10, -6.9, -5.6, 12.6, 14.1, { mat: 'metal', tint: '#43474b' }, EDGE, 0.1)
  return out
}

/** A black railing before a tall window. */
const rail = (fine: boolean, w: number) => railing(w, 0.95, 'bars', IRON, fine, 0.05, 0.11)

export function no39(fine: boolean) {
  const { f, L } = line([105.96, 110.52], [99.53, 120.44], 62.38),
    M = -0.5,
    T0 = 3.94,
    T1 = 7.91,
    WALL: Paint = { mat: 'plaster', tint: '#dededb' },
    TILE: Paint = { mat: 'roof-slate', tint: '#44474a' },
    LEAD: Paint = { mat: 'metal', tint: '#70767a' },
    E = 6.65,
    K = 9.05,
    REAR = -11.5,
    out = house(
      body(
        'h39',
        f,
        box2(0, M, L, -11.5),
        roofOver(
          [0, L, M, -11.5],
          [
            { v: E, in: [0, 0, 0, 0] },
            { v: K, in: [1, 1, 1, 0] },
          ],
          { from: 5, to: L, d: -6, v: 13.15 },
        ),
      ),
      {
        ...BARE,
        style: 'house-plaster',
        wall: WALL,
        roof: TILE,
        eave: 0.25,
        verge: 0,
        floors: 2,
        lift: 0.5,
        ground: 2.9,
        storey: 3,
        win: { frame: WHITE, w: 1, h: 2, sashes: 2, transom: 0, bars: [2, 4] },
      },
      [open(f, 0, L, M), [spot(f, 0, M), spot(f, 0, REAR)]],
      fine,
    ),
    m = out.m,
    w = shift(f, M),
    W = { frame: WHITE, e: 0.055, deep: 0.14, side: WALL, sill: null },
    tall = windows({ ...W, w: 0.92, h: 2.12, sashes: [0.5, 0.5], bars: [1, 4] }, fine),
    wide = windows({ ...W, w: 1.46, h: 2.12, sashes: [0.34, 0.33, 0.33], bars: [1, 4] }, fine),
    low = windows({ ...W, w: 0.92, h: 2.05, sashes: [0.5, 0.5], bars: [1, 4] }, fine),
    slim = windows({ ...W, w: 0.56, h: 1.35, sashes: [1], bars: [2, 3] }, fine),
    DOOR = [8.5, 0.42, 9.3, 2.55] as const
  skin(
    out,
    w,
    rect(0, -0.6, L, E),
    WALL,
    [tall(0.95, 3.36), tall(2.5, 3.36), wide(9.4, 3.32), low(0.95, 0.5), low(2.5, 0.5), slim(9.75, 1.2), gap(...DOOR)],
    fine,
    0,
    0.25,
  )
  bump(out, w, 0, -0.6, L, E)
  for (const u of [0.95, 2.5]) out.on(w, rail(fine, 0.96), u, 3.36)
  out.on(w, rail(fine, 1.5), 9.4, 3.32)

  // the side towards no. 37, as far as the street sees it: tall windows with railings, a dormer and three windows in the roof. Its rear half
  // is hidden behind no. 37 and repeats the front half.
  {
    const g = flank(f, 0, REAR, M, 'left'),
      pair = windows({ ...W, w: 1.36, h: 2.24, sashes: [0.5, 0.5], bars: [2, 4] }, fine),
      base = windows({ ...W, w: 1.36, h: 2.05, sashes: [0.5, 0.5], bars: [2, 4] }, fine),
      at = [1.3, 4, 6.7, 9.13]
    skin(
      out,
      g.f,
      rect(0, -0.6, g.L, E),
      WALL,
      at.flatMap(u => [pair(u, 3.47), base(u, 0.55)]),
      fine,
      0,
      0.25,
    )
    bump(out, g.f, 0, -0.6, g.L, E)
    for (const u of at) out.on(g.f, rail(fine, 1.42), u, 3.47)
    trim(
      out,
      g.f,
      [
        [0, 0],
        [g.L, 0],
      ],
      2.98,
      [
        [0, 0],
        [0.05, 0.02],
        [0.08, 0.1],
        [0.08, 0.16],
        [0, 0.18],
      ],
      WALL,
      fine,
    )
    trim(
      out,
      g.f,
      [
        [0, 0],
        [g.L, 0],
      ],
      6.02,
      [
        [0, 0],
        [0.04, 0],
        [0.08, 0.14],
        [0.2, 0.24],
        [0.24, 0.42],
        [0.24, 0.5],
        [0, 0.55],
      ],
      WALL,
      fine,
    )
    trim(
      out,
      g.f,
      [
        [0, 0],
        [g.L, 0],
      ],
      6.5,
      [
        [0.22, 0],
        [0.34, 0],
        [0.34, 0.1],
        [0.22, 0.12],
      ],
      LEAD,
      fine,
    )
    roofWindow(out, g.f, 9, 0.62, E, 2.4, 0.98, 1.14)
    dormerBox(
      out,
      g.f,
      {
        u0: 5.9,
        u1: 7.34,
        v0: E + 0.35,
        v1: 8.95,
        eave: E,
        tan: 2.4,
        skin: LEAD,
        lid: LEAD,
        over: 0.1,
        list: [windows({ ...W, w: 0.94, h: 1.5, side: PAINT, deep: 0.05, sashes: [0.5, 0.5], bars: [1, 3] }, fine)(6.62, 7.2)],
      },
      fine,
    )
    for (const u of [6.5, 7.9]) roofWindow(out, shift(g.f, -1), u, 1.5, K, (13.15 - K) / 4, 0.94, 1.18)
    if (fine) g.f.block(m, 7.75, 5.1, 7.9, 5.18, 0, 0.12, IRON)
  }

  // the tower: two windows on each floor, a terrace behind its parapet
  const TOP = 9.75,
    t1 = windows({ ...W, w: 0.94, h: 2.32, sashes: [0.5, 0.5], bars: [1, 5] }, fine),
    US = [1.1, 2.72]
  skin(
    out,
    f,
    [
      [T0, -0.6],
      [T1, -0.6],
      [T1, TOP],
      [T0, TOP],
    ],
    WALL,
    US.flatMap(u => [t1(T0 + u, 6.36), t1(T0 + u, 3.36), low(T0 + u, 0.5)]),
    fine,
    0,
    0.25,
  )
  bump(out, f, T0, -0.6, T1, TOP)
  for (const u of US) for (const v of [6.36, 3.36]) out.on(f, rail(fine, 0.98), T0 + u, v)
  for (const [u, s] of [
    [T0, 'left'],
    [T1, 'right'],
  ] as const) {
    const g = flank(f, u, -3.4, 0, s),
      ring: V2[] =
        s === 'left'
          ? [
              [0, 6],
              [3.4, -0.6],
              [3.4, TOP],
              [2.3, TOP],
              [0, 8.7],
            ]
          : [
              [0, -0.6],
              [3.4, 6],
              [3.4, 8.7],
              [1.1, TOP],
              [0, TOP],
            ]
    skin(out, g.f, ring, WALL, [], fine, 0, 0)
  }
  m.face([f.at(T0, TOP - 0.1, 0), f.at(T1, TOP - 0.1, 0), f.at(T1, TOP - 0.1, -3), f.at(T0, TOP - 0.1, -3)], {
    mat: 'roof-flat',
    tint: '#6f6c68',
  })
  const round: V2[] = [
    [T0, M - 0.6],
    [T0, 0],
    [T1, 0],
    [T1, M - 0.6],
  ]
  trim(
    out,
    f,
    round,
    TOP - 0.12,
    [
      [0, 0],
      [0.05, 0.02],
      [0.12, 0.1],
      [0.12, 0.18],
      [0, 0.22],
    ],
    WALL,
    fine,
  )
  for (const u of [T0, T1 - 0.45]) {
    f.block(m, u, TOP, u + 0.45, 10.72, -0.9, 0, WALL)
    f.block(m, u - 0.05, 10.72, u + 0.5, 10.8, -0.95, 0.05, { mat: 'metal', tint: '#33373a' })
  }
  if (fine) {
    for (const v of [TOP + 0.12, 10.62]) f.block(m, T0 + 0.45, v, T1 - 0.45, v + 0.04, -0.1, -0.06, IRON)
    for (let u = T0 + 0.55; u < T1 - 0.45; u += 0.12) f.block(m, u, TOP + 0.14, u + 0.014, 10.62, -0.087, -0.073, IRON)
  }
  // bands that run round wall and tower
  const all: V2[] = [
    [0, M],
    [T0, M],
    [T0, 0],
    [T1, 0],
    [T1, M],
    [L, M],
  ]
  trim(
    out,
    f,
    all,
    2.98,
    [
      [0, 0],
      [0.05, 0.02],
      [0.08, 0.1],
      [0.08, 0.16],
      [0, 0.18],
    ],
    WALL,
    fine,
  )
  trim(
    out,
    f,
    [
      [0, M],
      [T0, M],
    ],
    6.02,
    [
      [0, 0],
      [0.04, 0],
      [0.08, 0.14],
      [0.2, 0.24],
      [0.24, 0.42],
      [0.24, 0.5],
      [0, 0.55],
    ],
    WALL,
    fine,
  )
  trim(
    out,
    f,
    [
      [T1, M],
      [L, M],
    ],
    6.02,
    [
      [0, 0],
      [0.04, 0],
      [0.08, 0.14],
      [0.2, 0.24],
      [0.24, 0.42],
      [0.24, 0.5],
      [0, 0.55],
    ],
    WALL,
    fine,
  )
  trim(
    out,
    f,
    round,
    6.12,
    [
      [0, 0],
      [0.05, 0.02],
      [0.1, 0.12],
      [0.1, 0.2],
      [0, 0.24],
    ],
    WALL,
    fine,
  )
  for (const [a, b] of [
    [0, T0],
    [T1, L],
  ])
    trim(
      out,
      f,
      [
        [a, M],
        [b, M],
      ],
      6.5,
      [
        [0.22, 0],
        [0.34, 0],
        [0.34, 0.1],
        [0.22, 0.12],
      ],
      LEAD,
      fine,
    )
  // dormers of zinc in the steep slope
  for (const u of [2.45, 9.1]) {
    dormerBox(
      out,
      w,
      {
        u0: u - 0.72,
        u1: u + 0.72,
        v0: E + 0.35,
        v1: 8.95,
        eave: E,
        tan: 2.4,
        skin: LEAD,
        lid: LEAD,
        over: 0.1,
        list: [windows({ ...W, w: 0.94, h: 1.5, side: PAINT, deep: 0.05, sashes: [0.5, 0.5], bars: [1, 3] }, fine)(u, 7.2)],
      },
      fine,
    )
  }
  // doors to the terrace
  box(m, f, 3.2, 6.6, -5.5, -2.9, 9.4, 11.7, LEAD, { mat: 'metal', tint: '#4b5053' }, 0.14)
  skin(
    out,
    shift(f, -2.88),
    rect(3.3, 9.7, 6.5, 11.6),
    LEAD,
    [windows({ ...W, w: 2.2, h: 1.75, sashes: [0.25, 0.25, 0.25, 0.25], side: LEAD }, fine)(5, 9.72)],
    fine,
    0,
    0,
  )
  // the end towards no. 41 swings out like a sleigh
  {
    const s: V2[] = [
      [6.6, 0.08],
      [7.3, -0.02],
      [8.2, -0.4],
      [8.8, -0.85],
      [9.2, -1.6],
      [9.5, -2.2],
    ]
    for (let i = 0; i + 1 < s.length; i++) {
      const [a, b] = [s[i], s[i + 1]],
        q = (x: V2, u: number, o: number) => f.at(u, x[0] + o, M + x[1] + o * 0.6)
      m.face([q(a, L - 0.55, 0.16), q(a, L, 0.16), q(b, L, 0.16), q(b, L - 0.55, 0.16)], TRIM)
      m.face([q(a, L - 0.55, -0.25), q(a, L - 0.55, 0.16), q(b, L - 0.55, 0.16), q(b, L - 0.55, -0.25)].reverse(), TRIM)
      m.face([q(a, L, -0.9), q(a, L, 0.16), q(b, L, 0.16), q(b, L, -0.9)], LEAD)
    }
  }
  if (fine) {
    const P: Paint = { mat: 'paint', tint: '#e4e4e0' }
    entrance(out, w, ...DOOR, 0.16, WALL, [[0, [[0, 'leaf']]]], { frame: P, door: P, leaf: 'flat' })
    steps(out, w, 8.3, 10.3, 0.42, 3, 0.9, { mat: 'concrete', tint: '#a8a49b' })
    number(out, w, 10.5, 2.3, '39')
    w.block(m, 10.35, 2.66, 10.62, 2.78, 0, 0.12, DARK)
    pipe(out, w, 0.12, 6.5, 0, 0.25, ZINC)
    pipe(out, w, L - 0.15, 6.5, 0, 0.25, ZINC)
  }
  return out
}
