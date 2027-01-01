// Hittorfstraße 28: a white gable from wall to wall. Its windows lie deep in niches of dark brick, two of them run up through the attic with
// a star of brick between the floors; panels with slanting tops follow the roof.
//
// MEASURED: outline and ridge from the survey and the surface model; the front on a photo of 2019 taken almost square to it, about 5 cm; the
// depth of the niches from the slanting view of the drive of 2026.
import type { Mesh, Paint, V2 } from '../../../../../kit/mesh.ts'
import type { Face } from '../../../../../kit/shapes.ts'
import {
  bar,
  BARE,
  body,
  box2,
  bump,
  clinker,
  foot,
  gap,
  grid,
  house,
  line,
  number,
  pipe,
  plate,
  recess,
  rect,
  skin,
  soldier,
  windows,
  wing,
  type Slope,
} from './fronts.ts'
import { cutout, edges, lift, section } from './stuck.ts'

const Z = 62.47,
  { f, L } = line([152.16, 75.12], [156.85, 67.38], Z),
  WHITE: Paint = { mat: 'plaster', tint: '#e2e1dc' },
  TINT = '#8b5343',
  ROW = '#7a4637',
  BRICK = clinker(TINT),
  TILE: Paint = { mat: 'roof-tile', tint: '#86402f' },
  BOARD: Paint = { mat: 'paint', tint: '#dddcd8' },
  DARK: Paint = { mat: 'paint', tint: '#332f2c' },
  LILAC: Paint = { mat: 'paint', tint: '#8d78a6' },
  P = 0.05, // depth of the panels, and of the brick in them
  N = 0.27

export function no28(fine: boolean) {
  const q = (u: number, d: number): V2 => [f.at(u, 0, d)[0], f.at(u, 0, d)[1]],
    A = 0.1,
    B = L - 0.1,
    K0 = 0.52, // where the steep sides of the gable bend inwards
    K1 = L - 0.5,
    KV = 8.02,
    TOP = 12.72,
    c = L / 2,
    out = house(
      body(
        'h28',
        f,
        box2(0, -0.9, L, -13.5),
        section(0, L, [
          [-0.9, 8.35],
          [-7, 12.5],
          [-13.5, 8.1],
        ]),
      ),
      {
        ...BARE,
        style: 'house-plaster',
        wall: WHITE,
        roof: TILE,
        eave: 0.02,
        verge: 0,
        floors: 2,
        lift: 1,
        ground: 3.4,
        storey: 3,
        win: { frame: '#e9e9e4', w: 1.1, h: 1.5, sashes: 2, transom: 0.7, bars: [1, 1] },
      },
      [[q(0, -0.9), q(L, -0.9)]],
      fine,
    ),
    m = out.m,
    // panels with slanting tops, and the niche of brick in each
    PAN: { ring: V2[]; n: readonly [number, number, number, number] }[] = [
      {
        ring: [
          [1.26, 5.24],
          [2.4, 5.24],
          [2.4, 9.22],
          [1.26, 7.9],
        ],
        n: [1.28, 5.24, 2.38, 7.3],
      },
      {
        ring: [
          [3, 5.24],
          [4.16, 5.24],
          [4.16, 11.28],
          [3, 9.96],
        ],
        n: [3.02, 5.24, 4.14, 9.62],
      },
      {
        ring: [
          [4.78, 5.24],
          [5.93, 5.24],
          [5.93, 9.96],
          [4.78, 11.28],
        ],
        n: [4.8, 5.24, 5.91, 9.62],
      },
      {
        ring: [
          [6.56, 5.24],
          [7.7, 5.24],
          [7.7, 7.96],
          [6.56, 9.28],
        ],
        n: [6.58, 5.24, 7.68, 7.38],
      },
    ],
    GND: readonly (readonly [number, number, number, number])[] = [
      [0.16, 0.1, 1.5, 4.28],
      [2.28, 0.1, 4.24, 4.28],
      [5.88, 0.1, 7.86, 4.28],
    ],
    gable: V2[] = [
      [0, -0.6],
      [L, -0.6],
      [L, 5.2],
      [B, 5.2],
      [K1, KV],
      [c, TOP],
      [K0, KV],
      [A, 5.2],
      [0, 5.2],
    ]
  skin(out, f, gable, WHITE, [...PAN.map(p => cutout(p.ring)), ...GND.map(g => gap(...g))], fine, 0, 0)
  bump(out, f, 0, -0.6, L, 7.5)

  // windows
  const win = windows(
      {
        w: 0.78,
        h: 1.35,
        sashes: [0.5, 0.5],
        light: 0.44,
        bars: [1, 2],
        lights: [1, 1],
        frame: '#e4e2da',
        e: 0.055,
        deep: 0.1,
        side: BRICK,
        sill: clinker(ROW, true),
        ledge: [0.04, 0.08, 0.04],
      },
      fine,
    ),
    hatch = windows({ w: 0.37, h: 0.72, sashes: [1], frame: '#d9d7cf', e: 0.03, deep: 0.16, side: BRICK, sill: null, room: 'dark' }, fine)
  PAN.forEach(({ ring, n: [u0, v0, u1, v1] }) => {
    const mid = (u0 + u1) / 2 + 0.03
    if (!fine) {
      f.panel(m, u0, v0, u1, v1, 0.02, BRICK)
      out.on(f, win(mid, 5.5).part, mid, 5.5, 0.03)
      return
    }
    const g = lift(f, -P),
      h = lift(f, -N),
      tall = v1 > 8,
      list = [win(mid, 5.48), ...(tall ? [hatch(mid - 0.25, 8.62), hatch(mid + 0.25, 8.62)] : [])]
    edges(m, f, ring, P, WHITE)
    skin(out, g, ring, WHITE, [gap(u0, v0, u1, v1)], true, 0, 0)
    edges(m, f, rect(u0, v0, u1, v1), N, BRICK, -P)
    skin(out, h, rect(u0, v0, u1, v1), BRICK, list, true, 0, 0)
    // the box of the shutter, upright bricks over it, a slab of slate below
    h.block(m, mid - 0.39, 6.83, mid + 0.39, 7.1, -0.02, 0.03, { mat: 'paint', tint: '#dcdad2' })
    soldier(m, h, u0, u1, 7.11, 0.24, 0.02, ROW)
    f.block(m, u0 - 0.06, v0 - 0.07, u1 + 0.06, v0, -N, 0.07, { mat: 'roof-slate', tint: '#2f2c2b' })
    if (tall) {
      soldier(m, h, u0, u1, 9.37, 0.24, 0.02, ROW)
      soldier(m, h, u0, u1, 8.42, 0.12, 0.02, ROW)
      star(m, h, mid, 7.91, 0.41)
    }
  })

  // ground floor: two broad windows, the door
  const wide = windows(
      {
        w: 1.62,
        h: 1.68,
        sashes: [0.33, 0.34, 0.33],
        light: 0.5,
        bars: [1, 2],
        lights: [2, 1],
        frame: '#e4e2da',
        e: 0.055,
        deep: 0.1,
        side: BRICK,
        sill: clinker(ROW, true),
        ledge: [0.05, 0.1, 0.1],
      },
      fine,
    ),
    slit = windows(
      { w: 0.19, h: 0.8, sashes: [1], bars: [1, 2], frame: '#dcd9ce', e: 0.025, deep: 0.1, side: BRICK, sill: null, room: 'hall' },
      fine,
    )
  GND.forEach(([u0, v0, u1, v1], i) => {
    const mid = (u0 + u1) / 2,
      h = lift(f, -N)
    if (!fine) {
      f.panel(m, u0, v0, u1, v1, 0.02, BRICK)
      if (i) out.on(f, wide(mid, 2.1).part, mid, 2.1, 0.03)
      else f.panel(m, 0.62, 0.15, 1.43, 2.5, 0.04, LILAC)
      return
    }
    edges(m, f, rect(u0, v0, u1, v1), N, BRICK)
    if (i) {
      skin(out, h, rect(u0, v0, u1, v1), BRICK, [wide(mid, 2.1)], true, 0, 0)
      h.block(m, mid - 0.81, 3.79, mid + 0.81, 4.02, -0.02, 0.03, { mat: 'paint', tint: '#dcdad2' })
      soldier(m, h, u0, u1, 4.03, 0.24, 0.02, ROW)
      // white panels between short piers under the window
      for (const k of [-0.6, 0, 0.6]) h.panel(m, mid + k - 0.22, 1.25, mid + k + 0.22, 1.88, 0.012, WHITE)
      // the light in the middle has a small square in it, tied to the corners
      const g = lift(h, -0.13),
        s: Paint = { mat: 'paint', tint: '#e4e2da' },
        [y, r] = [3.53, 0.13]
      for (const [a, b] of [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ])
        bar(m, g, [mid + a * 0.23, y + b * 0.2], [mid + a * r * 0.95, y + b * r * 0.85], 0.022, 0, 0.02, s)
      for (const [a, b, e, d] of [
        [-r, -r, r, -r + 0.022],
        [-r, r - 0.022, r, r],
        [-r, -r, -r + 0.022, r],
        [r - 0.022, -r, r, r],
      ])
        g.block(m, mid + a, y + b * 0.85, mid + e, y + d * 0.85, 0, 0.02, s)
    } else {
      const D = [0.64, 0.16, 1.44, 2.52] as const
      skin(out, h, rect(u0, v0, u1, v1), BRICK, [slit(0.6, 3.17), slit(0.94, 3.17), slit(1.28, 3.17), gap(...D)], true, 0, 0)
      soldier(m, h, u0, u1, 4.03, 0.24, 0.02, ROW)
      soldier(m, h, u0, u1, 2.76, 0.24, 0.06, ROW)
      h.block(m, u0, 3.0, u1, 3.08, 0, 0.08, BRICK)
      const back = recess(out, h, ...D, 0.22, BRICK, { mat: 'stone', tint: '#8f8c84' })
      out.on(
        back,
        grid(
          {
            w: 0.8,
            h: 2.36,
            cols: [
              [
                0,
                [
                  [1.45, 'wood'],
                  [0, 'glass'],
                ],
              ],
            ],
            frame: LILAC,
            e: 0.1,
            deep: -0.02,
            side: BRICK,
            door: LILAC,
            leaf: 'boards',
            room: 'hall',
            hand: -1,
          },
          true,
        ),
        0,
        0,
        0,
      )
      for (const [a, b] of [
        [
          [0.1, 1.5],
          [0.7, 2.26],
        ],
        [
          [0.1, 2.26],
          [0.7, 1.5],
        ],
        [
          [0.4, 1.5],
          [0.4, 2.26],
        ],
      ] as [V2, V2][])
        bar(m, back, a, b, 0.03, 0, 0.035, LILAC)
      f.block(m, 0.1, -0.1, 1.56, 0.1, -N, 0.35, { mat: 'paving', tint: '#8d877c' })
    }
  })
  if (fine) {
    number(out, f, 1.76, 2.28, '28')
    f.block(m, 0, -0.6, L, 0.1, 0, 0.03, clinker(ROW))
    foot(out, f, L, 0.5)
    pipe(out, f, L + 0.02, 5.2, 0, 0.1, DARK)
  }

  // the roof of the gable: steep sides up to the bend, then up to the ridge
  const S: Slope = { at: -0.9, eave: 8.35, tan: 0.68 }
  for (const s of [-1, 1]) {
    const [a, k] = s < 0 ? [A - 0.04, K0 - 0.04] : [B + 0.04, K1 + 0.04],
      r = [
        [a, 0.12, 5.15],
        [k, 0.12, KV],
        [k, -1.4, KV],
        [a, -1.4, 5.15],
      ] as [number, number, number][]
    plate(m, f, s > 0 ? r : [...r].reverse(), TILE, BOARD, fine, 0.1)
    m.face(
      (s < 0
        ? [
            [0, 5.2],
            [A, 5.2],
            [K0, KV],
            [0, KV + 0.3],
          ]
        : [
            [B, 5.2],
            [L, 5.2],
            [L, KV + 0.3],
            [K1, KV],
          ]
      ).map(([u, v]) => f.at(u, v, -0.9)),
      TILE,
    )
    if (!fine) continue
    const g = lift(f, 0.12)
    bar(m, g, s < 0 ? [A + 0.13, 5.15] : [K1 - 0.12, KV - 0.04], s < 0 ? [K0 + 0.12, KV - 0.04] : [B - 0.13, 5.15], 0.3, -0.1, 0.04, BOARD)
    bar(m, g, s < 0 ? [K0 + 0.06, KV - 0.09] : [c, TOP - 0.1], s < 0 ? [c, TOP - 0.1] : [K1 - 0.06, KV - 0.09], 0.27, -0.1, 0.04, BOARD)
    // a short gutter at the foot of the steep side
    f.block(m, s < 0 ? -0.12 : B - 0.1, 5.02, s < 0 ? A + 0.1 : L + 0.12, 5.18, -1.2, 0.16, DARK)
  }
  wing(out, f, S, { u0: K0, u1: K1, d: 0, v: KV, top: TOP, over: 0.04, fore: 0.12, wall: WHITE, tile: TILE, soffit: BOARD }, fine)
  return out
}
/** A square of white plaster between bricks that run through it like the rays of a star. */
function star(m: Mesh, f: Face, u: number, v: number, r: number) {
  f.panel(m, u - r, v - r, u + r, v + r, 0.012, { mat: 'plaster', tint: '#dedcd4' })
  const b: Paint = { mat: 'brick', tint: TINT }
  for (const [x, y] of [
    [1, 1],
    [1, -1],
    [1, 0],
    [0, 1],
  ]) {
    const n = 7
    for (let i = 0; i < n; i++) {
      const t = -1 + (2 * (i + 0.08)) / n,
        e = -1 + (2 * (i + 0.92)) / n
      const [a, c]: V2[] = [
        [u + x * t * r, v + y * t * r],
        [u + x * e * r, v + y * e * r],
      ]
      bar(m, f, a, c, 0.085, 0.012, 0.03 + (x && y ? 0.004 : 0), b)
    }
  }
}
