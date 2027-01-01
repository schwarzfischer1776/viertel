// Hittorfstraße 19 and 21: two houses built as one (about 1925), mirrored on the wall between them. They share a wide gable with an oval
// window, and a flat bay as wide as the gable under a roof of green copper.
//
// MEASURED: outlines and ridge from the survey; no. 21 on photos of 2019 laid flat to scale, about 10 cm; no. 19 from the drive of 2026 and a
// photo of 2019, and where trees hide it, as its twin.
import type { Opening } from '../../../../../kit/classical.ts'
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
  coping,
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
  skin,
  soldier,
  wing,
  type Slope,
} from './fronts.ts'
import { BRICK, cellar, field, GUTTER, hood, louvre, MIXED, over, panes, PIPE, portal, ROW, SOFFIT, TINT, woven } from './klinker.ts'

// u = 0 is the wall between the two: no. 19 on its left, no. 21 on its right
const Z = 62.42,
  { f } = line([162.69, 22.06], [158.48, 28.87], Z),
  M = -1.35,
  W = 8.02,
  BAY = 4.05,
  BACK = -12.7,
  SLOPE: Slope = { at: M, eave: 9.1, tan: 0.945 },
  TILE: Paint = { mat: 'roof-tile', tint: '#4b4a49' },
  COPPER: Paint = { mat: 'copper', tint: '#86ab93' },
  LEAD: Paint = { mat: 'metal', tint: '#565a5b' },
  PALE = '#5f9484'

export function twins(fine: boolean) {
  const out = new Part(),
    m = out.m,
    w = new Face(f.at(0, 0, M), f.n, f.t),
    levels = [
      { v: 9.53, in: [0, 0, 0, 0] },
      { v: 10.33, in: [1.3, 1.3, 0, 0] },
    ] as const,
    edge = (u: number, d: number): V2 => [f.at(u, 0, d)[0], f.at(u, 0, d)[1]]
  for (const [id, a, b] of [
    ['h19', -W, 0],
    ['h21', 0, W],
  ] as const)
    out.put(
      house(
        body(id, f, box2(a, M, b, BACK), roofOver([a, b, M, BACK], levels, { from: a, to: b, d: -7, v: 14.5 })),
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
          wear: 0.95,
          win: { frame: '#e9e8e2', w: 1.1, h: 1.5, sashes: 2, transom: 0.62, bars: [2, 2] },
        },
        [[edge(a, M), edge(b, M)]],
        fine,
      ),
      [0, 0, 0],
    )

  // the long wall behind, both houses at once
  const wide = panes(1.18, 1.46, 3, fine),
    slim = panes(0.82, 1.46, 2, fine),
    low = panes(0.82, 1.7, 2, fine),
    small = panes(0.5, 0.55, 2, fine, { bars: [1, 2] }),
    deep = cellar(0.9, 0.86, fine),
    holes: Opening[] = []
  for (const s of [-1, 1])
    holes.push(
      wide(s * 2.54, 6.67),
      slim(s * 6, 6.67),
      low(s * 5.58, 3.22),
      small(s * 7.18, 4.4),
      deep(s * 5.58, 0.9),
      field(span(s, 5.2, 5.96)[0], 2.5, span(s, 5.2, 5.96)[1], 2.95),
      portal(out, w, s * 7.18, 0.16, fine, s < 0 ? { mat: 'wood', tint: '#5d3a26' } : { mat: 'wood', tint: '#4b2f22' }),
    )
  function span(s: number, a: number, b: number): [number, number] {
    return s > 0 ? [a, b] : [-b, -a]
  }
  skin(out, w, rect(-W, -0.6, W, 9.75), BRICK, holes, fine, 0, 0.35)
  bump(out, w, -W, -0.6, W, 9)
  w.block(m, -W, 6.53, W, 6.65, 0, 0.06, clinker(ROW, true))
  if (fine) {
    odd(out, w, [-W, 0.1, W, 6.5], holes, 0.2, MIXED)
    odd(out, w, [-W, 6.7, W, 8.7], holes, 0.14, MIXED)
    for (const s of [-1, 1]) {
      for (const [a, b] of [
        [0.1, 0.72],
        [0.85, 1.5],
        [3.55, 4.2],
        [4.35, 4.95],
        [7.1, 7.9],
      ])
        quoin(m, w, ...span(s, a, b), 6.68, 8.72, 0.055, BRICK)
      for (const [a, b] of [
        [1.6, 3.45],
        [5.2, 6.85],
      ])
        soldier(m, w, ...span(s, a, b), 8.18, 0.23, 0.03, ROW)
      hood(m, w, ...span(s, 5.17, 5.99), 4.94, 5.2)
      hood(m, w, ...span(s, 6.98, 7.4), 5, 5.2)
      woven(m, w, span(s, 5.2, 5.96)[0], 2.5, span(s, 5.2, 5.96)[1], 2.95)
      over(m, w, ...span(s, 5.13, 6.03), 1.78)
    }
    // upright bricks run on from house to house
    soldier(m, w, -W, W, 8.75, 0.2, 0.04, ROW)
    number(out, w, 6.35, 3.05, '21')
    number(out, w, -6.35, 3.05, '19')
    pipe(out, w, 7.86, 9.4, 0, 0.62, PIPE)
    pipe(out, w, -4.6, 9.4, 0, 0.62, PIPE)
    foot(out, w, W, 0.5)
  }
  // green shutters: closed in no. 19, gone from no. 21
  if (fine) {
    const l = louvre(0.59, 1.46, PALE, fine)
    out.on(w, l, -2.54 - 0.59, 6.67, -0.03)
    out.on(w, l, -2.54, 6.67, -0.03)
    const k = louvre(0.41, 1.46, PALE, fine)
    out.on(w, k, -6 - 0.41, 6.67, -0.03)
    out.on(w, k, -6, 6.67, -0.03)
  }

  // the bay under its copper roof
  const big = panes(1.27, 1.62, 3, fine, { bars: [2, 3] }),
    blind = panes(1.27, 1.62, 3, fine, { shutter: '#b9bbb7' }),
    cell = cellar(1.15, 0.84, fine),
    low2: Opening[] = [
      big(2.34, 3.33),
      blind(-2.34, 3.33, 0.66),
      cell(2.34, 0.96),
      cell(-2.34, 0.96),
      field(1.65, 2.5, 3.03, 2.94),
      field(-3.03, 2.5, -1.65, 2.94),
    ]
  skin(out, f, rect(-BAY, -0.6, BAY, 5.6), BRICK, low2, fine, 0, 0.3)
  bump(out, f, -BAY, -0.6, BAY, 5.6)
  for (const side of ['left', 'right'] as const) {
    const g = flank(f, side === 'left' ? -BAY : BAY, M, 0, side),
      c = side === 'left' ? g.L - 0.62 : 0.62
    skin(out, g.f, rect(0, -0.6, g.L, 5.6), BRICK, [panes(0.4, 1.62, 1, fine)(c, 3.33), cellar(0.4, 0.84, fine)(c, 0.96)], fine, 0, 0.2)
    bump(out, g.f, 0, -0.6, g.L, 5.6)
    if (fine) g.f.block(m, 0, 2.12, g.L, 2.36, 0, 0.055, clinker(TINT, true))
  }
  lean(
    out,
    f,
    { u0: -BAY, u1: BAY, d: 0, at: M, low: 5.56, high: 6.22, over: 0.36, tile: COPPER, soffit: GUTTER, edge: COPPER, th: 0.06 },
    fine,
  )
  cove(
    out,
    f,
    [
      [-BAY, M],
      [-BAY, 0],
      [BAY, 0],
      [BAY, M],
    ],
    5.38,
    5.48,
    0.36,
    GUTTER,
    fine,
    undefined,
    0.1,
  )
  if (fine) {
    odd(out, f, [-BAY, 0.1, BAY, 5.3], low2, 0.2, MIXED)
    // standing seams
    for (let u = -BAY + 0.1; u < BAY; u += 0.62) {
      const a = f.at(u, 5.635, 0.34),
        b = f.at(Math.max(-BAY + 1, Math.min(BAY - 1, u)), 6.29, M)
      m.face(
        [
          [a[0], a[1], a[2]],
          [a[0], a[1], a[2] + 0.03],
          [b[0], b[1], b[2] + 0.03],
          [b[0], b[1], b[2]],
        ],
        COPPER,
      )
      m.face(
        [
          [b[0], b[1], b[2]],
          [b[0], b[1], b[2] + 0.03],
          [a[0], a[1], a[2] + 0.03],
          [a[0], a[1], a[2]],
        ],
        COPPER,
      )
    }
    for (const s of [-1, 1]) {
      for (const [a, b] of [
        [0.72, 1.36],
        [3.32, 3.98],
      ])
        quoin(m, f, ...span(s, a, b), 2.42, 5.28, 0.07, BRICK, 0.48)
      soldier(m, f, ...span(s, 1.5, 3.18), 5.0, 0.24, 0.02, ROW)
      soldier(m, f, ...span(s, 1.6, 3.08), 3.2, 0.11, 0.09, ROW)
      woven(m, f, span(s, 1.65, 3.03)[0], 2.5, span(s, 1.65, 3.03)[1], 2.94)
      over(m, f, ...span(s, 1.77, 2.91), 1.82)
    }
    // the narrow panel in the middle, a frame within a frame
    for (const [a, b, d] of [
      [-0.55, -0.42, 0.06],
      [0.42, 0.55, 0.06],
      [-0.3, -0.16, 0.035],
      [0.16, 0.3, 0.035],
    ])
      f.block(m, a, 2.42, b, 5.28, 0, d, BRICK)
    f.block(m, -BAY, 2.12, BAY, 2.36, 0, 0.055, clinker(TINT, true))
    foot(out, f, BAY, 0.6)
  }

  // the gable over both houses stands back behind the gutter
  const D = M - 0.45,
    g = new Face(f.at(0, 0, D), f.n, f.t),
    G = 3.95,
    BASE = 11.62,
    TOP = 14.5,
    win = panes(0.62, 1.18, 2, fine, { light: 0, bars: [1, 1], sill: clinker(ROW, true) }),
    old = panes(0.62, 1.18, 2, fine, { light: 0, bars: [1, 4] }),
    up = [win(1.02, 9.85), win(2.48, 9.85), old(-1.02, 9.85), old(-2.48, 9.85)]
  skin(
    out,
    g,
    [
      [-G, 9.3],
      [G, 9.3],
      [G, BASE],
      [0, TOP],
      [-G, BASE],
    ],
    BRICK,
    up,
    fine,
    0,
    0,
  )
  wing(out, f, SLOPE, { u0: -G, u1: G, d: D, v: BASE, top: TOP, over: 0.12, fore: 0.14, wall: BRICK, tile: TILE, soffit: GUTTER }, fine)
  if (fine) {
    odd(out, g, [-G, 9.5, G, 11.2], up, 0.16, MIXED)
    soldier(m, g, -G, G, 11.12, 0.22, 0.06, ROW)
    for (const [v, d] of [
      [11.34, 0.05],
      [11.43, 0.1],
      [11.52, 0.16],
    ])
      g.block(m, -G, v, G, v + 0.09, 0, d, BRICK)
    coping(
      out,
      g,
      [
        [-G, BASE - 0.02],
        [0, TOP - 0.3],
        [G, BASE - 0.02],
      ].map(([u, v]): V2 => [u * 0.94, v - 0.03]),
      0,
      0.1,
      0.22,
      clinker(ROW),
    )
    for (const [a, b] of [
      [-0.28, 0.28],
      [3.28, G],
      [-G, -3.28],
    ])
      quoin(m, g, a, b, 9.7, 11.1, 0.05, BRICK, 0.36)
    // the oval window, split by a pier of brick
    oval(out, g, 0, 12.72, 0.02, 0.78, 1.22, 0.05, clinker(ROW))
    oval(out, g, 0, 12.72, 0.035, 0.6, 1.04, 0.05, { mat: 'plain', tint: '#20242a' })
    g.block(m, -0.1, 12.18, 0.1, 13.26, 0, 0.075, BRICK)
    const l = louvre(0.46, 1.2, PALE, fine)
    for (const u of [-3.27, -1.81, -0.69]) out.on(g, l, u, 9.84)
  }
  // a small dormer on either side of it
  const brown: Paint = { mat: 'plaster', tint: '#6d5f57' }
  for (const s of [-1, 1])
    dormerLean(
      out,
      f,
      SLOPE,
      {
        u0: Math.min(s * 4.1, s * 5.5),
        u1: Math.max(s * 4.1, s * 5.5),
        v0: 9.95,
        v1: 11.2,
        rise: 0.1,
        front: BRICK,
        cheek: { mat: 'roof-slate', tint: '#3c3d3f' },
        tile: LEAD,
        soffit: brown,
        over: 0.16,
        list: [panes(0.66, 0.84, 2, fine, { light: 0, bars: s < 0 ? [2, 3] : [1, 1] })(s * 4.85, 10.12)],
        gutter: PIPE,
      },
      fine,
    )
  cove(
    out,
    f,
    [
      [-W, M],
      [W, M],
    ],
    9,
    8.98,
    0.74,
    SOFFIT,
    fine,
    GUTTER,
    0.37,
  )
  const turn = Math.atan2(f.t[1], f.t[0])
  for (const u of [-5.9, 6.9]) {
    const [x, y] = f.at(u, 0, -6.3)
    chimney(out, x, y, Z + 12.6, Z + 15.1, 1.05, 0.6, turn, clinker('#443d3b'), 0)
  }
  return out
}
