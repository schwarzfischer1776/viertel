// Hittorfstraße 17, on the corner of Rottendorffweg: the clinker row ends in a hipped roof, and its corner stands on pillars over an open
// porch. A nursery today.
//
// MEASURED: outline and ridge from the survey; the front on the drive of 2026 laid flat to scale, about 15 cm, and two photos of 2019.
// ASSUMED: the long side towards Rottendorffweg behind the porch, spaced by eye after one photo from the corner.
import type { Paint, V2 } from '../../../../../kit/mesh.ts'
import { Face, prism } from '../../../../../kit/shapes.ts'
import {
  BARE,
  body,
  bump,
  clinker,
  cove,
  dormerLean,
  flank,
  foot,
  gap,
  house,
  line,
  number,
  odd,
  pipe,
  quoin,
  rect,
  roofOver,
  skin,
  soldier,
  wing,
  type Slope,
} from './fronts.ts'
import { hipBack } from './plain.ts'
import { BRICK, field, GUTTER, hood, MIXED, panes, PIPE, portal, ROW, SOFFIT, woven } from './klinker.ts'

const Z = 62.38,
  { f, L } = line([171.14, 5.31], [165.62, 14.45], Z),
  A = 1.37, // the corner
  BACK = -17.7,
  TILE: Paint = { mat: 'roof-tile', tint: '#57504c' },
  SLOPE: Slope = { at: 0, eave: 9.1, tan: 1.16 },
  LEAD: Paint = { mat: 'metal', tint: '#565a5b' },
  WHITE: Paint = { mat: 'paint', tint: '#e3e1da' },
  PLAIN = { lights: [2, 1] as [number, number], bars: [1, 1] as [number, number] }

export function no17(fine: boolean) {
  const top = { v: 9.53, in: [0, 0, 0, 0] } as const,
    plan = body(
      'h17',
      f,
      [
        [A, 0],
        [L, 0],
        [L, BACK],
        [A, BACK],
      ],
      // the steep foot of the roof, then a hip whose ridge runs back from the street
      [
        ...roofOver([A, L, 0, BACK], [top, { v: 10.4, in: [1.3, 1.3, 1.1, 1.1] }], { from: 5.95, to: 6.05, d: -4.6, v: 14.8 }).slice(0, 4),
        ...hipBack([A + 1.1, L - 1.1, -1.3, BACK + 1.3], 10.4, { u: 6, d0: -4.6, d1: -13.7, v: 14.65 }),
      ],
    ),
    edge = (u: number, d: number): V2 => [f.at(u, 0, d)[0], f.at(u, 0, d)[1]],
    out = house(
      plan,
      {
        ...BARE,
        style: 'house-brick',
        wall: BRICK,
        roof: TILE,
        eave: 0.72,
        verge: 0,
        floors: 3,
        lift: 0.3,
        ground: 2.9,
        storey: 3.3,
        bay: 2.9,
        win: { frame: '#e9e8e2', w: 0.95, h: 1.6, sashes: 2, transom: 0.7, bars: [1, 1] },
      },
      [
        [edge(A, 0), edge(L, 0)],
        [edge(A, 0), edge(A, BACK)],
      ],
      fine,
    ),
    m = out.m

  const upper = panes(1.22, 1.46, 2, fine, { lights: [1, 1], bars: [1, 2] }),
    tall = panes(0.92, 1.62, 2, fine, { lights: [1, 1], bars: [1, 1] }),
    shop = panes(1.6, 1.72, 4, fine, { ...PLAIN, lights: [1, 1], sill: { mat: 'concrete', tint: '#97928a' } }),
    FR = 3.08, // the front begins behind the porch
    PORCH = 2.14,
    holes = [
      upper(4.9, 6.67),
      upper(8.45, 6.67),
      tall(5.5, 3.2),
      tall(8, 3.2),
      panes(0.45, 0.5, 1, fine, { bars: [1, 1] })(9.85, 4.42),
      shop(5.5, 0.28),
      shop(7.75, 0.28),
      field(5.05, 2.5, 5.95, 2.95),
      field(7.55, 2.5, 8.45, 2.95),
      portal(out, f, 9.85, 0.16, fine, { mat: 'wood', tint: '#4d3224' }),
      gap(A + 0.42, 0.02, FR, PORCH),
    ]
  skin(out, f, rect(A, -0.6, L, 9.75), BRICK, holes, fine, 0, 0.35)
  bump(out, f, FR, -0.6, L, 9)
  bump(out, f, A, PORCH, FR, 9)
  f.block(m, A - 0.06, 6.53, L, 6.65, 0, 0.06, clinker(ROW, true))

  // the side on Rottendorffweg
  const s = flank(f, A, BACK, 0, 'left'),
    at = (d: number) => s.L + d, // measured from the corner
    plain = panes(0.72, 1.46, 2, fine, { light: 0, bars: [1, 2] }),
    lower = panes(0.72, 1.62, 2, fine, { light: 0, bars: [1, 2] }),
    wall2 = [
      plain(at(-5.2), 6.67),
      lower(at(-5.2), 3.2),
      panes(0.42, 1.46, 1, fine, { light: 0, bars: [1, 2] })(at(-7.5), 6.67),
      panes(0.42, 1.62, 1, fine, { light: 0, bars: [1, 2] })(at(-7.5), 3.2),
      shop(at(-4.7), 0.28),
      ...[-10, -12.2, -15.4].flatMap(d => [plain(at(d), 6.67), lower(at(d), 3.2)]),
      panes(0.72, 1.5, 2, fine, { light: 0, bars: [1, 2] })(at(-12.2), 0.5),
      panes(0.72, 1.5, 2, fine, { light: 0, bars: [1, 2] })(at(-15.4), 0.5),
      gap(at(-1.73), 0.02, at(-0.42), PORCH),
    ]
  skin(out, s.f, rect(0, -0.6, s.L, 9.75), BRICK, wall2, fine, 0, 0.35)
  bump(out, s.f, 0, -0.6, at(-1.73), 9)
  s.f.block(m, 0, 6.53, s.L, 6.65, 0, 0.06, clinker(ROW, true))

  // the porch: a slanting wall behind three pillars, a beam of stone over them
  const SLAB: Paint = { mat: 'concrete', tint: '#6d675e' },
    DARK: Paint = { mat: 'stone', tint: '#4c4644' },
    p = (u: number, d: number): V2 => edge(u, d)
  const slant = line(edge(A, -1.73), edge(FR, 0), Z)
  slant.f.panel(m, 0, -0.5, slant.L, PORCH + 0.1, 0, BRICK)
  bump(out, slant.f, 0, -0.5, slant.L, PORCH)
  m.face([f.at(A, PORCH, 0), f.at(A, PORCH, -1.73), f.at(FR, PORCH, 0)], { mat: 'plaster', tint: '#8c857a' })
  m.face([f.at(A, 0.03, -1.73), f.at(A, 0.03, 0), f.at(FR, 0.03, 0)], { mat: 'paving', tint: '#8d877c' })
  // beam, drawn round the corner
  for (const [g, a, b] of [
    [f, A, FR + 0.35],
    [s.f, at(-2.1), s.L],
  ] as const) {
    g.block(m, a, PORCH, b, PORCH + 0.34, 0, 0.07, SLAB)
    if (fine) g.block(m, a, PORCH + 0.34, b, PORCH + 0.44, 0, 0.14, DARK)
  }
  const ring = (u: number, d: number, r: number, n = fine ? 12 : 6): V2[] =>
    Array.from({ length: n }, (_, i) => p(u + Math.cos((-i * 2 * Math.PI) / n) * r, d + Math.sin((-i * 2 * Math.PI) / n) * r))
  for (const [u, d] of [
    [A + 0.2, -0.2],
    [A + 0.18, -1.62],
    [FR - 0.08, -0.18],
  ] as const) {
    const q = ring(u, d, 0.19),
      c = [...q].reverse()
    prism(m, ccw(q) ? q : c, Z - 0.2, Z + PORCH, DARK)
    prism(out.hit, ccw(q) ? q : c, Z - 0.2, Z + PORCH, 'plain')
    if (!fine) continue
    for (const [v, r, h] of [
      [0, 0.25, 0.16],
      [PORCH - 0.14, 0.25, 0.14],
    ]) {
      const k = ring(u, d, r)
      prism(m, ccw(k) ? k : [...k].reverse(), Z + v, Z + v + h, DARK)
    }
  }

  if (fine) {
    odd(out, f, [FR, 0.1, L, 6.5], holes, 0.2, MIXED)
    odd(out, f, [A, 2.7, FR, 6.5], holes, 0.2, MIXED)
    odd(out, s.f, [0, 0.1, s.L - 2.1, 6.5], wall2, 0.18, MIXED)
    for (const [a, b] of [
      [A + 0.02, 2.05],
      [2.2, 2.9],
      [6.35, 6.95],
      [10, L - 0.04],
    ])
      quoin(m, f, a, b, 6.68, 8.72, 0.055, BRICK)
    for (const u of [4.9, 8.45]) soldier(m, f, u - 0.75, u + 0.75, 8.16, 0.23, 0.03, ROW)
    for (const g of [f, s.f]) soldier(m, g, g === f ? A : 0, g === f ? L : s.L, 8.75, 0.2, 0.04, ROW)
    quoin(m, s.f, s.L - 0.66, s.L - 0.02, 6.68, 8.72, 0.055, BRICK)
    hood(m, f, 5.04, 5.96, 4.84, 5.1)
    hood(m, f, 7.54, 8.46, 4.84, 5.1)
    hood(m, f, 9.62, 10.08, 4.94, 5.1)
    woven(m, f, 5.05, 2.5, 5.95, 2.95)
    woven(m, f, 7.55, 2.5, 8.45, 2.95)
    f.block(m, FR + 0.35, 2.12, 9.1, 2.36, 0, 0.03, clinker(ROW, true))
    number(out, f, 9.05, 2.75, '17')
    // white rails before the low windows, for flowers
    for (const u of [5.5, 7.75]) {
      f.block(m, u - 0.95, 0.62, u + 0.95, 0.69, 0.16, 0.2, WHITE)
      for (const k of [-0.94, 0.9]) f.block(m, u + k, 0.3, u + k + 0.04, 0.69, 0, 0.2, WHITE)
    }
    pipe(out, f, L - 0.1, 9.4, 0, 0.62, PIPE)
    pipe(out, s.f, at(-8.4), 9.4, 0, 0.62, PIPE)
    foot(out, f, L, 0.6)
    foot(out, s.f, s.L - 2, 0.6)
  }

  // above the gutter: a wing beside no. 19, a white dormer, the same on the other side
  const D = -0.45,
    g = new Face(f.at(0, 0, D), f.n, f.t),
    U0 = 6.75,
    U1 = 10.15
  skin(
    out,
    g,
    rect(U0, 9.4, U1, 12.45),
    BRICK,
    [panes(1, 1.3, 2, fine, { light: 0.45, lights: [1, 1], bars: [1, 1] })(8.45, 9.95)],
    fine,
    0,
    0,
  )
  wing(
    out,
    f,
    SLOPE,
    { u0: U0, u1: U1, d: D, v: 12.45, top: 14.3, hip: 1.7, over: 0.38, wall: BRICK, tile: TILE, soffit: GUTTER, gutter: GUTTER },
    fine,
  )
  if (fine) {
    quoin(m, g, U0, U0 + 0.55, 9.95, 11.5, 0.05, BRICK, 0.4)
    quoin(m, g, U1 - 0.55, U1, 9.95, 11.5, 0.05, BRICK, 0.4)
    soldier(m, g, U0, U1, 11.55, 0.22, 0.06, ROW)
    for (const [v, d] of [
      [11.84, 0.05],
      [11.95, 0.11],
      [12.06, 0.17],
    ])
      g.block(m, U0 - d, v, U1 + d, v + 0.11, 0, d, BRICK)
  }
  const white = (face: Face, sl: Slope, u: number) =>
    dormerLean(
      out,
      face,
      sl,
      {
        u0: u - 0.62,
        u1: u + 0.62,
        v0: 10.15,
        v1: 11.6,
        rise: 0.05,
        front: WHITE,
        cheek: { mat: 'roof-slate', tint: '#4b4440' },
        tile: LEAD,
        soffit: WHITE,
        over: 0.14,
        list: [panes(0.82, 1.05, 2, fine, { light: 0.36, lights: [1, 1], bars: [1, 1], side: WHITE, sill: WHITE })(u, 10.3)],
      },
      fine,
    )
  white(f, SLOPE, 4.5)
  const side: Slope = { at: 0, eave: 9.1, tan: 1.2 }
  white(s.f, side, at(-6.4))
  const sg = new Face(s.f.at(0, 0, D), s.f.n, s.f.t)
  skin(
    out,
    sg,
    rect(at(-12.9), 9.4, at(-8.9), 12.45),
    BRICK,
    [
      panes(0.6, 1.3, 1, fine, { light: 0, bars: [1, 2] })(at(-10), 9.95),
      panes(0.6, 1.3, 1, fine, { light: 0, bars: [1, 2] })(at(-11.8), 9.95),
    ],
    fine,
    0,
    0,
  )
  wing(
    out,
    s.f,
    side,
    {
      u0: at(-12.9),
      u1: at(-8.9),
      d: D,
      v: 12.45,
      top: 14.3,
      hip: 1.7,
      over: 0.38,
      wall: BRICK,
      tile: TILE,
      soffit: GUTTER,
      gutter: GUTTER,
    },
    fine,
  )
  cove(
    out,
    f,
    [
      [A, BACK],
      [A, 0],
      [L, 0],
    ],
    9,
    8.98,
    0.74,
    SOFFIT,
    fine,
    GUTTER,
    0.37,
  )
  return out
}
const ccw = (q: readonly V2[]) => q.reduce((a, p, i) => a + p[0] * q[(i + 1) % q.length][1] - q[(i + 1) % q.length][0] * p[1], 0) > 0
