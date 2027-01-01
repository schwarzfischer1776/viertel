// Hittorfstraße 15 (about 1920): dark red brick, its middle standing out by half a metre, white windows in broad frames of pale stone, a deep
// entrance under a lintel, a heavy sloping eaves and three box dormers hung with tiles.
//
// MEASURED: on the drive of 2026, corrected to the surveyed corners of the middle part, about 15 cm; the lower windows are hidden by parked
// cars, their sills follow the upper ones; the south side about 30 cm; dormers on the aerial picture. GUESSED: the door, the north side.
import type { Paint } from '../../../../../kit/mesh.ts'
import { BARE, body, box2, bump, chimney, clinker, dormerLean, foot, gap, gridAt, house, line, number, odd, pipe, rect, recess, roofWindow, skin, soldier, windows, type P3, type Win } from './fronts.ts' // prettier-ignore
import { shift, spot, steps, surround } from './plain.ts'
import { cutout, edges, facet, trim } from './stuck.ts'
import { flatArch } from './hittorfstrasse-7-9.ts'

const Z = 62.48,
  { f, L } = line([182.99, 237.2], [175.62, 249.28], Z),
  TINT = '#54392f',
  BRICK = clinker(TINT),
  STONE: Paint = { mat: 'stone', tint: '#7f7465' },
  TILE: Paint = { mat: 'roof-tile', tint: '#35342d' },
  HUNG: Paint = { mat: 'roof-tile', tint: '#5c4038' },
  BOARD: Paint = { mat: 'wood', tint: '#463a34' },
  GUTTER: Paint = { mat: 'metal', tint: '#4a4643' },
  FRAME = '#dedcd5',
  D = -0.72, // the wall on both sides of the middle
  B0 = 4.64,
  B1 = 10.98,
  TAN = 0.883,
  E0 = 9.07 // the roof over the front of the middle part

export function no15(fine: boolean) {
  const q = (u: number, d: number, v: number): P3 => [u, d, v],
    W = L,
    BACK = -13.55,
    e = E0 - D * TAN,
    RV = 15.34,
    out = house(
      body('h15', f, box2(0, D, W, BACK), [
        [q(0, D, e), q(W, D, e), q(10.2, -7.1, RV), q(4.1, -7.1, RV)],
        [q(W, D, e), q(W, BACK, e), q(10.2, -7.1, RV)],
        [q(W, BACK, e), q(0, BACK, e), q(4.1, -7.1, RV), q(10.2, -7.1, RV)],
        [q(0, BACK, e), q(0, D, e), q(4.1, -7.1, RV)],
      ]),
      {
        ...BARE,
        style: 'house-brick',
        wall: BRICK,
        roof: TILE,
        eave: 0.02,
        verge: 0,
        floors: 2,
        lift: 1.9,
        ground: 3.2,
        storey: 3.3,
        win: { frame: FRAME, w: 1.1, h: 1.85, sashes: 2, transom: 0.7, bars: [1, 1] },
      },
      [
        [spot(f, 0, D), spot(f, W, D)],
        [spot(f, 0, BACK), spot(f, 0, D)],
      ],
      fine,
    ),
    m = out.m,
    g = shift(f, D),
    w: Omit<Win, 'w' | 'h'> = {
      frame: FRAME,
      e: 0.085,
      deep: 0.16,
      side: STONE,
      sill: STONE,
      ledge: [0.07, 0.08, 0.06],
      shutter: '#9b9791',
    },
    tall = windows({ ...w, w: 1.0, h: 1.88, sashes: [1], light: 0.56 }, fine),
    broad = windows({ ...w, w: 1.5, h: 1.65, sashes: [0.5, 0.5], light: 0.5 }, fine),
    plain = windows({ ...w, side: BRICK, w: 1.06, h: 1.75, sashes: [1], light: 0.5 }, fine)

  // ---- the middle
  const mid = [5.95, 7.83, 9.72].flatMap(u => [tall(u, 5.72), tall(u, 2.45)])
  skin(out, f, rect(B0, -0.6, B1, 8.1), BRICK, mid, fine, 0, 0.35)
  bump(out, f, B0, -0.6, B1, 8.1)
  for (const u of [B0, B1]) {
    const s = u === B0 ? facet(f, [u, D], [u, 0]) : facet(f, [u, 0], [u, D])
    m.face([s.f.at(0, -0.6), s.f.at(s.L, -0.6), s.f.at(s.L, 8.1), s.f.at(0, 8.1)], BRICK)
    bump(out, s.f, 0, -0.6, s.L, 8.1)
  }
  for (const h of mid) {
    surround(m, f, h.u - 0.5, h.v, h.u + 0.5, h.v + 1.88, 0.17, 0.02, STONE, 0.02)
    if (fine && h.v < 4) soldier(m, f, h.u - 0.72, h.u + 0.72, h.v + 2.07, 0.22, 0.006, '#523029')
  }
  // ---- the two wings
  const IN = [3.05, 0.9, 4.35, 4.32] as const,
    sides = [broad(1.85, 5.85), broad(1.7, 2.42), plain(12.85, 5.8, 0.72), plain(12.85, 2.55, 0.45), gap(...IN)]
  skin(out, g, rect(0, -0.6, B0, 8.3), BRICK, [sides[0], sides[1], sides[4]], fine, 0, 0.35)
  skin(out, g, rect(B1, -0.6, W, 8.3), BRICK, [sides[2], sides[3]], fine, 0, 0.35)
  for (const [a, b] of [[0, IN[0]], [IN[2], B0], [B1, W]]) bump(out, g, a, -0.6, b, 8.3) // prettier-ignore
  for (const h of sides.slice(0, 2)) surround(m, g, h.u - 0.75, h.v, h.u + 0.75, h.v + 1.65, 0.16, 0.02, STONE, 0.02)
  g.block(m, 2.86, 4.32, 4.5, 4.62, 0, 0.03, STONE)
  if (fine) {
    const back = recess(out, g, ...IN, 0.95, BRICK, { mat: 'stone', tint: '#8b877d' })
    out.on(back, gridAt({ w: 1.3, h: 3.4, cols: [[0, [[2.25, 'leaf'], [0, 'glass']]]], frame: { mat: 'paint', tint: '#55392b' }, side: BRICK, deep: -0.02, e: 0.09, leaf: 'panels', room: 'hall', hand: 1 }, true)(0, 0).part, 0, 0, 0) // prettier-ignore
    out.hit.face([g.at(IN[0], IN[1], -0.9), g.at(IN[2], IN[1], -0.9), g.at(IN[2], IN[3], -0.9), g.at(IN[0], IN[3], -0.9)], 'plain')
  } else g.panel(m, ...IN, 0.01, { mat: 'plain', tint: '#2c2522' })
  steps(out, g, 2.9, 4.5, IN[1], 5, 0.35, { mat: 'stone', tint: '#8b877d' }, -0.4)

  // ---- the south side: a round window, a niche below it, narrow windows
  const s = facet(f, [0, BACK], [0, D]),
    Y = (d: number) => s.L + d - D,
    ring = (c: number, v: number, r: number) =>
      Array.from({ length: 20 }, (_, i): [number, number] => [c + Math.cos((i / 10) * Math.PI) * r, v + Math.sin((i / 10) * Math.PI) * r]),
    round = ring(Y(-1.75), 3.75, 0.36),
    niche = flatArch(Y(-2.12), 1.9, Y(-1.38), 2.62, 0.16, 6),
    slim = windows({ ...w, side: BRICK, w: 0.9, h: 1.85, sashes: [1], light: 0.5 }, fine),
    lower = windows({ ...w, side: BRICK, w: 1.16, h: 1.45, sashes: [0.5, 0.5], light: 0.42 }, fine),
    south = [slim(Y(-5.25), 5.65), lower(Y(-4.0), 1.95), slim(Y(-9.6), 5.65), slim(Y(-9.6), 2.45), cutout(round), cutout(niche)]
  skin(out, s.f, rect(0, -0.6, s.L, 8.45), BRICK, south, fine, 0, 0.35)
  bump(out, s.f, 0, -0.6, s.L, 8.45)
  if (fine) {
    edges(m, s.f, round, 0.16, { mat: 'paint', tint: FRAME })
    edges(m, s.f, niche, 0.12, BRICK)
    m.face(
      niche.map(([u, v]) => s.f.at(u, v, -0.12)),
      clinker('#4b2f26'),
    )
    const c = shift(s.f, -0.13)
    out.panes.add(c, Y(-1.75) - 0.36, 3.39, Y(-1.75) + 0.36, 4.11, 0, { w: 0.72, h: 0.72, sill: 0, sashes: 1, transom: 0, bars: [1, 1], frame: FRAME, fw: 0.05, deep: 0, arch: 0, room: 'hall' }, 0.3) // prettier-ignore
    for (const x of [[0.36, 0.015], [0.015, 0.36]]) c.block(m, Y(-1.75) - x[0], 3.75 - x[1], Y(-1.75) + x[0], 3.75 + x[1], 0, 0.03, { mat: 'paint', tint: FRAME }) // prettier-ignore
    odd(out, s.f, [0.05, 0, s.L - 0.05, 8.3], south.slice(0, 4), 0.12, ['#45302a', '#68483d', '#4f372e'])
    odd(out, f, [B0 + 0.05, 0, B1 - 0.05, 8], mid, 0.12, ['#45302a', '#68483d', '#4f372e'])
    odd(out, g, [0.05, 0, B0 - 0.05, 8], [sides[0], sides[1], sides[4]], 0.12, ['#45302a', '#68483d', '#4f372e'])
    foot(out, s.f, s.L, 0.5)
    foot(out, g, W, 0.5)
  }

  // ---- the eaves: boards that climb from the wall to the gutter
  const RE = 0.42,
    low = E0 - RE * TAN,
    /** The kit lays its tiles this much over the planes of the roof. */ hi = e + 0.16
  m.paint(BOARD)
  const flat = (a: P3, b: P3, c: P3, d: P3) => m.face([a, b, c, d].map(([u, dd, v]) => f.at(u, v, dd)))
  flat(q(B0, 0, 7.95), q(B1, 0, 7.95), q(B1, RE, low - 0.1), q(B0, RE, low - 0.1))
  flat(q(-0.5, D, 8.1), q(B0, D, 8.1), q(B0, RE, low - 0.1), q(-0.5, RE, low - 0.1))
  flat(q(B1, D, 8.1), q(W + 0.5, D, 8.1), q(W + 0.5, RE, low - 0.1), q(B1, RE, low - 0.1))
  flat(q(0, BACK, 8.25), q(0, D, 8.25), q(-0.5, D, low - 0.1), q(-0.5, BACK, low - 0.1))
  flat(q(-0.5, D, 8.1), q(-0.5, RE, low - 0.1), q(-0.5, RE, low - 0.1), q(-0.5, D, low - 0.1))
  // where the middle stands out, its boards hang lower than those beside it: the step is closed on both sides
  for (const u of [B0, B1])
    for (const ring of [
      [q(u, D, 8.1), q(u, 0, 7.95), q(u, RE, low - 0.1)],
      [q(u, RE, low - 0.1), q(u, 0, 7.95), q(u, D, 8.1)],
    ])
      m.face(ring.map(([a, d, v]) => f.at(a, v, d)))
  // the roof out to the gutter
  m.face([f.at(-0.5, low, RE), f.at(W + 0.5, low, RE), f.at(W, hi, D), f.at(0, hi, D)], TILE)
  m.face([f.at(-0.5, low, BACK - 0.5), f.at(-0.5, low, RE), f.at(0, hi, D), f.at(0, hi, BACK)], TILE)
  m.face([f.at(W + 0.5, low, RE), f.at(W + 0.5, low, BACK - 0.5), f.at(W, hi, BACK), f.at(W, hi, D)], TILE)
  trim(out, f, [[-0.5, BACK - 0.5], [-0.5, RE], [W + 0.5, RE], [W + 0.5, BACK - 0.5]], low - 0.12, [[0, 0], [0, 0.03], [0.1, 0.03], [0.13, 0.08], [0.13, 0.14], [0, 0.14]], GUTTER, fine) // prettier-ignore

  // ---- dormers
  const S = { at: 0, eave: E0, tan: TAN },
    one = windows({ ...w, w: 0.84, h: 1.12, sashes: [1], e: 0.07, deep: 0.06, side: HUNG, sill: STONE, ledge: [0.04, 0.05, 0.02] }, fine)
  for (const [u0, u1, at] of [[2.0, 3.5, [2.75]], [6.0, 9.0, [6.95, 8.05]], [10.9, 12.4, [11.65]]] as const) // prettier-ignore
    dormerLean(out, f, S, { u0, u1, v0: 9.5, v1: 11.0, rise: 0.22, front: HUNG, cheek: HUNG, tile: TILE, soffit: BOARD, over: 0.28, list: at.map(u => one(u, 9.68)), gutter: GUTTER }, fine) // prettier-ignore
  {
    // the one on the south side
    const g2 = facet(f, [0, BACK], [0, D]).f,
      tan = (RV - e) / 4.1
    dormerLean(out, g2, { at: 0, eave: e, tan }, { u0: Y(-8.2), u1: Y(-4.5), v0: 9.85, v1: 11.2, rise: 0.25, front: HUNG, cheek: HUNG, tile: TILE, soffit: BOARD, over: 0.25, list: [one(Y(-5.35), 9.95), one(Y(-7.2), 9.95)], gutter: GUTTER }, fine) // prettier-ignore
  }
  const turn = Math.atan2(f.t[1], f.t[0])
  for (const [u, d, h] of [
    [4.8, -7.7, 16.6],
    [10.0, -7.5, 16.4],
  ]) {
    // prettier-ignore
    const [x, y] = spot(f, u, d)
    chimney(out, x, y, Z + 14, Z + h, 0.95, 0.75, turn, clinker('#574038'))
  }
  if (fine) {
    roofWindow(out, f, 4.7, 4.0, E0, TAN, 0.7, 0.9)
    pipe(out, g, 11.35, 8.0, 0, 0.1, { mat: 'paint', tint: '#6b655d' })
    pipe(out, s.f, 0.25, 8.2, 0, 0.1, { mat: 'paint', tint: '#6b655d' })
    number(out, g, 2.72, 2.9, '15')
  }
  return out
}
