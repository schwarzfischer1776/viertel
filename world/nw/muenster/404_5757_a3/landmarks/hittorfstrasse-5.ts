// Hittorfstraße 5 (about 1910): red brick with dark frames of sandstone, a square bay with a terrace on it whose parapet is laid in lozenges,
// a curved mansard of small red tiles with two broad white dormers.
//
// MEASURED: on the drive of 2026 from three places, corrected to the neighbours' walls, about 12 cm; the roof on the surface model and the
// aerial picture. GUESSED: the wing in the north, the back.
import type { Paint, V2 } from '../../../../../kit/mesh.ts'
import type { Face } from '../../../../../kit/shapes.ts'
import type { Part } from '../../../../../kit/landmark.ts'
import { bar, BARE, body, bump, chimney, clinker, foot, house, line, number, odd, overhang, pipe, rect, roofWindow, skin, soldier, windows, type P3, type Win } from './fronts.ts' // prettier-ignore
import { shift, spot, surround } from './plain.ts'
import { facet, trim } from './stuck.ts'

const Z = 61.42,
  { f } = line([222.82, 174.34], [216.85, 184.12], Z),
  TINT = '#70382d',
  BRICK = clinker(TINT),
  ROW = '#5a2c25',
  STONE: Paint = { mat: 'stone', tint: '#6f675c' },
  LIGHT: Paint = { mat: 'stone', tint: '#8f8677' },
  TILE: Paint = { mat: 'roof-tile', tint: '#5f3a31' },
  WHITE: Paint = { mat: 'paint', tint: '#dcdcd7' },
  FRAME = '#dededa',
  GUTTER: Paint = { mat: 'metal', tint: '#4d4c4b' },
  D = -0.98, // the wall behind the bay
  E = 8.3

export function no5(fine: boolean) {
  const p = (u: number, d: number, v: number): P3 => [u, d, v],
    A = 0.1,
    B = 9.88,
    [BD, BV] = [-1.72, 10.35], // where the steep part ends
    BU = 9.1,
    top = p(5.04, -5.3, 14.5),
    end = p(5.04, -9.6, 14.5),
    out = house(
      body(
        'h5',
        f,
        [
          [A, D],
          [B, D],
          [B, -4.77],
          [11.46, -4.77],
          [11.46, -11.85],
          [5.08, -11.85],
          [5.08, -14.1],
          [A, -14.1],
        ],
        [
          // prettier-ignore
          [p(A, D, E), p(B, D, E), p(BU, BD, BV), p(0.6, BD, BV), p(A, -1.58, 9.9)],
          [p(0.6, BD, BV), p(BU, BD, BV), top],
          [p(B, D, E), p(B, -4.77, E), p(BU, -4.77, BV), p(BU, BD, BV)],
          [p(BU, BD, BV), p(BU, -11.85, BV), p(5.08, -11.85, 14.46), end, top],
          [p(BU, -4.77, BV), p(11.46, -4.77, 8.47), p(11.46, -11.85, 8.47), p(BU, -11.85, BV)],
          [p(A, -14.1, 8.4), p(5.08, -14.1, 8.4), p(5.08, -9.6, 14.46), p(A, -12.97, 9.9)],
          [p(A, -1.58, 9.9), p(0.6, BD, BV), top, end, p(A, -12.97, 9.9)],
        ],
      ),
      {
        ...BARE,
        style: 'altbau-brick',
        wall: BRICK,
        roof: TILE,
        eave: 0.02,
        verge: 0,
        floors: 2,
        lift: 1.2,
        ground: 3,
        storey: 3.1,
        win: { frame: FRAME, w: 1.0, h: 1.6, sashes: 2, transom: 0.66, bars: [1, 1] },
      },
      [[spot(f, A, D), spot(f, B, D)]],
      fine,
    ),
    m = out.m,
    g = shift(f, D),
    w: Omit<Win, 'w' | 'h'> = { frame: FRAME, e: 0.06, deep: 0.16, side: STONE, sill: STONE, ledge: [0.07, 0.07, 0.05] },
    cross = windows({ ...w, w: 0.84, h: 1.6, sashes: [0.5, 0.5], light: 0.52 }, fine),
    list = [cross(1.82, 5.0), cross(3.5, 5.0, 0.42), cross(6.26, 5.0), cross(8.02, 5.0), cross(6.26, 1.85), cross(8.02, 1.85)]
  skin(out, g, rect(A, -0.6, B, E), BRICK, list, fine, 0, 0.35)
  bump(out, g, A, -0.6, B, E)
  for (const h of list) {
    surround(m, g, h.u - 0.42, h.v, h.u + 0.42, h.v + 1.6, 0.2, 0.03, STONE, fine ? 0.02 : 0.1)
    if (fine) soldier(m, g, h.u - 0.62, h.u + 0.62, h.v + 1.8, 0.2, 0.006, ROW)
  }

  // ---- the bay
  const [b0, b1] = [0.53, 4.68],
    plan: V2[] = [[b0, D], [b0, 0], [b1, 0], [b1, D]], // prettier-ignore
    bay = (wd: number) => windows({ ...w, side: LIGHT, sill: LIGHT, w: wd, h: 1.76, light: 0.72, lights: [wd > 1 ? 4 : 2, 2], whole: true, e: 0.07, deep: 0.15, ledge: [0.02, 0.05, 0] }, fine), // prettier-ignore
    groups = [[bay(0.6)(0.5, 1.72)], [bay(0.8)(0.68, 1.72), bay(1.14)(2.07, 1.72), bay(0.8)(3.47, 1.72)], [bay(0.6)(0.48, 1.72)]]
  for (let i = 0; i < 3; i++) {
    const q = facet(f, plan[i], plan[i + 1])
    skin(out, q.f, rect(0, 1.5, q.L, 3.62), LIGHT, groups[i], fine, 0, 0)
    skin(out, q.f, rect(0, -0.6, q.L, 1.5), BRICK, [], fine, 0, 0)
    skin(out, q.f, rect(0, 3.62, q.L, 4.02), BRICK, [], fine, 0, 0)
    skin(out, q.f, rect(0, 4.14, q.L, 5.02), BRICK, [], fine, 0, 0.5)
    bump(out, q.f, 0, -0.6, q.L, 5)
    if (!fine) continue
    // lozenges: bricks that stand out a finger's breadth, and toothed corners
    const n = Math.max(1, Math.round((q.L - 0.5) / 0.72)),
      s = (q.L - 0.5) / n,
      T = clinker('#7b4435')
    for (let k = 0; k < n; k++) {
      const c = 0.25 + (k + 0.5) * s,
        r = Math.min(0.36, s / 2)
      for (const [x, y] of [
        [1, 1],
        [1, -1],
        [-1, 1],
        [-1, -1],
      ]) {
        // prettier-ignore
        bar(m, q.f, [c + x * r, 4.58], [c, 4.58 + y * 0.38], 0.075, 0, 0.022, T)
        bar(m, q.f, [c + x * r * 0.5, 4.58], [c, 4.58 + y * 0.19], 0.07, 0, 0.02, T)
      }
    }
    for (let k = 0; k < 6; k++)
      for (const u of [0, q.L - (k % 2 ? 0.22 : 0.12)])
        q.f.block(m, u, 4.17 + k * 0.145, u + (k % 2 ? 0.22 : 0.12), 4.27 + k * 0.145, 0, 0.018, T)
    odd(out, q.f, [0, 0, q.L, 1.45], [], 0.14, ['#55291f', '#874a3a'])
    for (const h of groups[i]) surround(m, q.f, h.u - (i === 1 ? (h === groups[1][1] ? 0.57 : 0.4) : 0.3), h.v, h.u + (i === 1 ? (h === groups[1][1] ? 0.57 : 0.4) : 0.3), h.v + 1.76, 0.05, 0.02, LIGHT, 0) // prettier-ignore
  }
  trim(out, f, plan, 4.0, [[0, 0], [0.05, 0.01], [0.07, 0.06], [0.07, 0.13], [0, 0.15]], LIGHT, fine) // prettier-ignore
  trim(out, f, plan, 1.44, [[0, 0], [0.04, 0.01], [0.05, 0.07], [0, 0.09]], LIGHT, fine) // prettier-ignore
  trim(out, f, plan, 5.0, [[-0.28, 0], [0.05, 0], [0.05, 0.08], [-0.28, 0.1]], { mat: 'roof-slate', tint: '#3c3836' }, fine) // prettier-ignore
  m.face([f.at(b0, 4.3, 0), f.at(b1, 4.3, 0), f.at(b1, 4.3, D), f.at(b0, 4.3, D)], { mat: 'roof-flat', tint: '#6c6862' })
  // the parapet seen from the terrace
  {
    const q = [f.at(b1 - 0.24, 4.3, -0.24), f.at(b0 + 0.24, 4.3, -0.24), f.at(b0 + 0.24, 5.02, -0.24), f.at(b1 - 0.24, 5.02, -0.24)]
    m.face(q, BRICK)
  }

  // ---- eaves, pipes, dormers
  overhang(out, [spot(f, A, D), spot(f, B, D), spot(f, B, -4.77)], Z + E, 0.55, 0.16, { mat: 'wood', tint: '#3f302a' }, fine, { mat: 'wood', tint: '#3f302a' }, GUTTER) // prettier-ignore
  const steep = (v: number) => D - ((v - E) * (D - BD)) / (BV - E),
    flat = (v: number) => (v < BV ? steep(v) : BD - (v - BV) / 1.16)
  // the tiles swing out over the gutter
  m.face(
    [
      f.at(A, E - 0.06, D + 0.6),
      f.at(B + 0.5, E - 0.06, D + 0.6),
      f.at(B - 0.12, E + 0.62, steep(E + 0.62) + 0.02),
      f.at(A, E + 0.62, steep(E + 0.62) + 0.02),
    ],
    TILE,
  )
  for (const c of [2.95, 6.72]) {
    const d = D + 0.1,
      [u0, u1, v0, v1] = [c - 1.24, c + 1.24, 8.42, 10.32],
      q = shift(f, d),
      pane = windows({ ...w, side: WHITE, sill: WHITE, w: 1.0, h: 1.42, sashes: [1], e: 0.075, deep: 0.05 }, fine)
    skin(out, q, rect(u0, v0, u1, v1), WHITE, [pane(c - 0.59, v0 + 0.2), pane(c + 0.59, v0 + 0.2)], fine, 0, 0)
    for (const [u, side] of [
      [u0, -1],
      [u1, 1],
    ] as const) {
      // prettier-ignore
      const r = [f.at(u, v0, d), f.at(u, v1, d), f.at(u, v1, flat(v1) - 0.1), f.at(u, v0, steep(v0) - 0.1)]
      m.face(side < 0 ? r : r.reverse(), { mat: 'roof-tile', tint: '#7c4334' })
    }
    const back = flat(v1 + 0.3) - 0.3
    m.face([f.at(u0 - 0.12, v1 + 0.16, d + 0.2), f.at(u1 + 0.12, v1 + 0.16, d + 0.2), f.at(u1 + 0.12, v1 + 0.3, back), f.at(u0 - 0.12, v1 + 0.3, back)], { mat: 'metal', tint: '#77726c' }) // prettier-ignore
    trim(out, q, [[u0 - 0.01, flat(v1) - d], [u0 - 0.01, 0], [u1 + 0.01, 0], [u1 + 0.01, flat(v1) - d]], v1 - 0.12, [[0, 0], [0.04, 0.02], [0.07, 0.1], [0.14, 0.15], [0.19, 0.2], [0.19, 0.28], [0, 0.29]], WHITE, fine) // prettier-ignore
  }
  const turn = Math.atan2(f.t[1], f.t[0]),
    [cx, cy] = spot(f, 4.85, -6.75)
  chimney(out, cx, cy, Z + 13.4, Z + 15.6, 1.0, 0.8, turn, clinker('#8a4a3a'))
  if (fine) {
    odd(out, g, [A + 0.05, 0, B - 0.05, E - 0.3], [...list, { ...list[0], ring: q => rect(b0 - 0.05, -0.5, b1 + 0.05, 5.1).map(r => q.at(r[0], r[1])) }], 0.14, ['#55291f', '#874a3a', '#5f3027']) // prettier-ignore
    roofWindow(out, f, 4.2, 2.55 + 0.35, BV + 1.16 * BD, 1.16, 1.0, 1.5)
    pipe(out, g, A + 0.16, E - 0.15, 0, 0.55, { mat: 'paint', tint: '#77797a' })
    pipe(out, g, B - 0.1, E - 0.15, 0, 0.55, { mat: 'paint', tint: '#5f6162' })
    number(out, g, 5.2, 2.6, '5')
    foot(out, g, B, 0.5)
  }
  return out
}
export type { Face, Part }
