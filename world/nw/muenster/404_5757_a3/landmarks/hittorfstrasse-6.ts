// Hittorfstraße 6 (about 1930): dark brown brick, windows in broad frames of yellow sandstone, two groups of three below them under standing
// bricks, a red hipped roof that turns up at its foot and a long flat dormer hung with slates.
//
// MEASURED: on the drive of 2026 from two places for each side, about 8 cm; the dormers on the aerial picture. GUESSED: the north side and the
// back, and how the door stands (it is not at the street).
import type { Paint } from '../../../../../kit/mesh.ts'
import { BARE, body, bump, chimney, clinker, foot, house, line, odd, overhang, pipe, rect, skin, soldier, windows, type P3, type Win } from './fronts.ts' // prettier-ignore
import { shift, spot, surround } from './plain.ts'
import { facet } from './stuck.ts'

const Z = 61.47,
  { f, L } = line([238.42, 185.63], [244.68, 175.65], Z),
  TINT = '#5b4741',
  BRICK = clinker(TINT),
  ROW = '#4d3833',
  STONE: Paint = { mat: 'stone', tint: '#ad9468' },
  TILE: Paint = { mat: 'roof-tile', tint: '#a0543e' },
  SLATE: Paint = { mat: 'roof-slate', tint: '#55585c' },
  BOARD: Paint = { mat: 'wood', tint: '#5b4a3c' },
  GUTTER: Paint = { mat: 'metal', tint: '#3f3d3b' },
  FRAME = '#dfdfda'

export function no6(fine: boolean) {
  const q = (u: number, d: number, v: number): P3 => [u, d, v],
    W = L,
    B = -10.6,
    E = 7.7, // where the roof leaves the wall; up to K it climbs gently
    K = 1.35,
    V = 8.5,
    RV = 12.75,
    out = house(
      body(
        'h6',
        f,
        [
          [0, 0],
          [W, 0],
          [W, -12.46],
          [7.1, -12.46],
          [7.1, B],
          [0, B],
        ],
        [
          // prettier-ignore
          [q(0, 0, E), q(W, 0, E), q(W - 0.7, -K, V), q(0.7, -K, V)],
          [q(0.7, -K, V), q(W - 0.7, -K, V), q(9.1, -5.3, RV), q(2.5, -5.3, RV)],
          [q(W, 0, E), q(W, B, E), q(W - 0.7, B + K, V), q(W - 0.7, -K, V)],
          [q(W - 0.7, -K, V), q(W - 0.7, B + K, V), q(9.1, -5.3, RV)],
          [q(0, B, E), q(0, 0, E), q(0.7, -K, V), q(0.7, B + K, V)],
          [q(0.7, B + K, V), q(0.7, -K, V), q(2.5, -5.3, RV)],
          [q(W, B, E), q(0, B, E), q(0.7, B + K, V), q(W - 0.7, B + K, V)],
          [q(W - 0.7, B + K, V), q(0.7, B + K, V), q(2.5, -5.3, RV), q(9.1, -5.3, RV)],
          [q(W, -12.46, 5.84), q(7.1, -12.46, 5.84), q(7.1, B, E), q(W, B, E)],
        ],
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
        ground: 3.1,
        storey: 3.1,
        win: { frame: FRAME, w: 1.0, h: 1.55, sashes: 2, transom: 0, bars: [1, 2] },
      },
      [[spot(f, 0, 0), spot(f, W, 0)], [spot(f, W, 0), spot(f, W, -12.46)]], // prettier-ignore
      fine,
    ),
    m = out.m,
    w: Omit<Win, 'w' | 'h'> = { frame: FRAME, e: 0.085, deep: 0.24, side: STONE, sill: STONE, ledge: [0.02, 0.04, 0], bars: [1, 2] },
    up = windows({ ...w, w: 0.96, h: 1.56 }, fine),
    low = windows({ ...w, w: 0.9, h: 1.62 }, fine),
    groups = [3.6, 8.24],
    list = [...[1.98, 3.9, 5.84, 7.79, 9.74].map(u => up(u, 5.0)), ...groups.flatMap(c => [-1.12, 0, 1.12].map(d => low(c + d, 1.72)))]
  skin(out, f, rect(0, -0.6, W, E), BRICK, list, fine, 0, 0.3)
  bump(out, f, 0, -0.6, W, E)
  for (const h of list.slice(0, 5)) surround(m, f, h.u - 0.48, h.v, h.u + 0.48, h.v + 1.56, 0.17, 0.02, STONE)
  for (const c of groups) {
    surround(m, f, c - 1.57, 1.72, c + 1.57, 3.34, 0.17, 0.02, STONE)
    for (const d of [-0.56, 0.56]) f.block(m, c + d - 0.11, 1.72, c + d + 0.11, 3.34, 0, 0.02, STONE)
    if (fine) soldier(m, f, c - 1.74, c + 1.74, 3.56, 0.36, 0.006, ROW)
  }
  // ---- south side
  const s = facet(f, [W, 0], [W, B]),
    south = [up(5.88, 5.0)]
  skin(out, s.f, rect(0, -0.6, s.L, E), BRICK, south, fine, 0, 0.3)
  bump(out, s.f, 0, -0.6, s.L, E)
  // the low wing behind it, its roof falling to the garden
  const wing = facet(f, [W, B], [W, -12.46])
  skin(
    out,
    wing.f,
    [
      [0, -0.6],
      [wing.L, -0.6],
      [wing.L, 5.84],
      [0, E],
    ],
    BRICK,
    [],
    fine,
    0,
    0.3,
  )
  bump(out, wing.f, 0, -0.6, wing.L, 5.84)
  surround(m, s.f, 5.88 - 0.48, 5.0, 5.88 + 0.48, 6.56, 0.17, 0.02, STONE)
  if (fine) {
    odd(out, f, [0.05, 0, W - 0.05, E - 0.3], list, 0.12, ['#4b3531', '#77574d', '#553c37'])
    odd(out, s.f, [0.05, 0, s.L - 0.05, E - 0.3], south, 0.12, ['#4b3531', '#77574d', '#553c37'])
    foot(out, f, W, 0.5)
    foot(out, s.f, s.L, 0.5)
    pipe(out, f, W - 0.12, E - 0.4, 0, 0.5, { mat: 'paint', tint: '#4a4543' })
    pipe(out, s.f, s.L - 0.15, E - 0.4, 0, 0.5, { mat: 'paint', tint: '#4a4543' })
    // ivy and bare twigs climb beside the south corner: left to the garden
  }
  overhang(out, [spot(f, 0, B), spot(f, 0, 0), spot(f, W, 0), spot(f, W, B)], Z + E, 0.5, 0.5, BOARD, fine, BOARD, GUTTER)

  // ---- the long dormer: slates, five windows, a lid of sheet metal that stands out
  const box = (
    g: typeof f,
    u0: number,
    u1: number,
    d: number,
    v0: number,
    v1: number,
    back: number,
    at: readonly number[],
    ww: number,
    hh: number,
    sill: number,
  ) => {
    const t = shift(g, d),
      pane = windows(
        { ...w, w: ww, h: hh, sashes: [1], bars: [1, 1], e: 0.08, deep: 0.03, side: { mat: 'paint', tint: FRAME }, sill: GUTTER },
        fine,
      )
    skin(out, t, rect(u0, v0, u1, v1), SLATE, at.map(u => pane(u, sill)), fine, 0, 0) // prettier-ignore
    m.face([g.at(u0, v0, d), g.at(u0, v1, d), g.at(u0, v1, back), g.at(u0, v0, back)], SLATE)
    m.face([g.at(u1, v0, back), g.at(u1, v1, back), g.at(u1, v1, d), g.at(u1, v0, d)], SLATE)
    g.block(m, u0 - 0.28, v1, u1 + 0.28, v1 + 0.14, back, d + 0.34, { mat: 'metal', tint: '#6d6c69' })
    g.block(m, u0 - 0.3, v1 - 0.03, u1 + 0.3, v1 + 0.1, d + 0.3, d + 0.36, GUTTER)
  }
  box(f, 1.78, 9.86, -1.15, 8.2, 9.72, -2.7, [2.45, 4.13, 5.82, 7.5, 9.18], 0.9, 0.98, 8.48)
  box(s.f, 4.05, 7.05, -0.25, 7.8, 9.35, -1.7, [5.1, 6.18], 0.92, 0.98, 8.12)
  const turn = Math.atan2(f.t[1], f.t[0]),
    [x, y] = spot(f, 4.9, -4.9)
  chimney(out, x, y, Z + 11.5, Z + 14.1, 0.95, 0.7, turn, clinker('#6b4a40'))
  return out
}
