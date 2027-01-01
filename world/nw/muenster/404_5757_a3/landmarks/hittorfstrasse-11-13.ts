// Hittorfstraße 11 and 13 (about 1935): a pair, mirrored at the wall between them. Rough cream plaster, dark window frames flush with it, and
// before each house a round bay with bands of glass under half a cone of tiles.
//
// MEASURED: on the drive of 2026 from two places each; the two halves are set to be mirror images, which holds to about 25 cm; the bay's
// half circle is surveyed; roof windows and chimneys on the aerial picture. GUESSED: the free ends, the back, the doors (at the free ends).
import type { Paint, V2 } from '../../../../../kit/mesh.ts'
import type { Face } from '../../../../../kit/shapes.ts'
import type { Part } from '../../../../../kit/landmark.ts'
import { BARE, body, box2, bump, chimney, clinker, foot, house, line, overhang, pipe, rect, roofWindow, skin, windows, type P3, type Win } from './fronts.ts' // prettier-ignore
import { open, shift, spot } from './plain.ts'
import { facet, trim } from './stuck.ts'

const Z = 62.16,
  CREAM: Paint = { mat: 'plaster', tint: '#c3b69f' },
  WHITE: Paint = { mat: 'plaster', tint: '#cfccc3' },
  TILE: Paint = { mat: 'roof-tile', tint: '#42403d' },
  BOARD: Paint = { mat: 'wood', tint: '#4b443e' },
  SILL: Paint = { mat: 'metal', tint: '#3d3a38' },
  GUTTER: Paint = { mat: 'metal', tint: '#4a4744' },
  FRAME = '#3c3733',
  J = 0.22,
  O = 11.62,
  D = -1.72,
  BACK = -14.05,
  E = 7.62,
  C = 6.15, // the bay: a half circle
  R = 1.67

function half(fine: boolean, id: string, f: Face, mirror: boolean): Part {
  // everything is said for no. 13, the common wall on its left
  const M = 11.89,
    X = (u: number) => (mirror ? M - u : u),
    span = (a: number, b: number): [number, number] => (mirror ? [M - b, M - a] : [a, b]),
    q = (u: number, d: number, v: number): P3 => [X(u), d, v],
    turnRing = (r: P3[]) => (mirror ? [...r].reverse() : r),
    F = 2.9,
    V = 8.12,
    RX = 7.86,
    RD = -7.95,
    RV = 12.47,
    [a, b] = span(J, O),
    out = house(
      body(id, f, box2(a, D, b, BACK), [
        turnRing([q(J, D, E), q(O, D, E), q(O - 0.39, -F, V), q(J, -F, V)]),
        turnRing([q(J, -F, V), q(O - 0.39, -F, V), q(RX, RD, RV), q(J, RD, RV)]),
        turnRing([q(O, D, E), q(O, BACK, E), q(RX, RD, RV), q(O - 0.39, -F, V)]),
        turnRing([q(O, BACK, E), q(J, BACK, E), q(J, RD, RV), q(RX, RD, RV)]),
      ]),
      {
        ...BARE,
        style: 'house-plaster',
        wall: CREAM,
        roof: TILE,
        eave: 0.02,
        verge: 0,
        floors: 2,
        lift: 1.1,
        ground: 3,
        storey: 3,
        win: { frame: FRAME, w: 1.7, h: 1.45, sashes: 2, transom: 0, bars: [1, 1] },
      },
      [open(f, a, b, D), mirror ? [spot(f, a, BACK), spot(f, a, D)] : [spot(f, b, D), spot(f, b, BACK)]],
      fine,
    ),
    m = out.m,
    g = shift(f, D),
    w: Omit<Win, 'w' | 'h'> = {
      frame: FRAME,
      e: 0.075,
      deep: 0.16,
      side: WHITE,
      sill: SILL,
      ledge: [0.06, 0.05, 0.05],
      shutter: '#b3aca4',
    },
    wide = windows({ ...w, w: 2.78, h: 1.46, sashes: [0.47, 0.53] }, fine),
    two = windows({ ...w, w: 1.82, h: 1.46, sashes: mirror ? [0.56, 0.44] : [0.44, 0.56] }, fine),
    list = [wide(X(2.1), 5.1), wide(X(2.1), 2.1), two(X(9.77), 5.1), two(X(9.77), 2.1)]
  skin(out, g, rect(a, -0.6, b, E), CREAM, list, fine, 0, 0.35)
  bump(out, g, a, -0.6, b, E)

  // ---- the round bay
  const arc = (p0: number, p1: number, r: number, step = 7.5): V2[] => {
      const n = Math.max(1, Math.round((p1 - p0) / step))
      return Array.from({ length: n + 1 }, (_, i): V2 => {
        const t = ((180 - p0 - ((p1 - p0) * i) / n) * Math.PI) / 180
        return [X(C) + Math.cos(t) * r, D + Math.sin(t) * r]
      })
    },
    band = (p0: number, p1: number, v0: number, v1: number, p: Paint, r = R) => trim(out, f, arc(p0, p1, r, fine ? 7.5 : 22.5), v0, [[0, 0], [0, v1 - v0]], p, fine) // prettier-ignore
  for (const [v0, v1] of [[-0.6, 2.1], [3.56, 5.1], [6.56, 7.6]]) band(0, 180, v0, v1, CREAM) // prettier-ignore
  const GROUPS: [number, number, number][] = [[4, 50, 2], [60, 120, 3], [130, 176, 2]] // prettier-ignore
  for (const [i, v] of [2.1, 5.1].entries()) {
    for (const [p0, p1] of [[0, 4], [50, 60], [120, 130], [176, 180]]) band(p0, p1, v, v + 1.46, WHITE) // prettier-ignore
    GROUPS.forEach(([p0, p1, n], k) => {
      const r = R - 0.17,
        pts = arc(p0, p1, r, (p1 - p0) / n)
      for (let s = 0; s + 1 < pts.length; s++) {
        const z = facet(f, pts[s], pts[s + 1]),
          shut = mirror ? (i ? 0 : [0, 0.55, 0.55][k]) : i ? 1 : 0.1,
          p = windows({ ...w, w: z.L, h: 1.46, sashes: [1], deep: 0, sill: null, e: 0.06 }, fine)(z.L / 2, v, shut)
        out.on(z.f, p.part, z.L / 2, v, 0)
      }
      if (!fine) return
      // the reveal: sides, sill and head
      for (const p of [p0, p1]) {
        const [[u0, d0]] = arc(p, p + 1, r - 0.02, 1),
          [[u1, d1]] = arc(p, p + 1, R, 1),
          s = [f.at(u0, v, d0), f.at(u1, v, d1), f.at(u1, v + 1.46, d1), f.at(u0, v + 1.46, d0)]
        m.face((p === p0) !== false ? s.reverse() : s, WHITE)
      }
      trim(out, f, arc(p0, p1, R, 7.5), v - 0.04, [[0.05, 0], [0.05, 0.05], [-0.19, 0.06]], SILL, fine) // prettier-ignore
      trim(out, f, arc(p0, p1, R, 7.5), v + 1.46, [[-0.19, 0], [0, 0]], WHITE, fine) // prettier-ignore
    })
  }
  for (let p = 0; p < 180; p += 30) {
    const [x, y] = arc(p, p + 30, R, 30),
      z = facet(f, x, y)
    bump(out, z.f, 0, -0.6, z.L, 7.5)
  }
  // half a cone over it, which runs back into the roof
  const RO = R + 0.42,
    rim = arc(-14, 194, RO, fine ? 8 : 30),
    tip = f.at(X(C) + (mirror ? 0.1 : -0.1), 9.35, -3.95)
  for (let i = 0; i + 1 < rim.length; i++) m.face([f.at(rim[i][0], 7.66, rim[i][1]), f.at(rim[i + 1][0], 7.66, rim[i + 1][1]), tip], TILE)
  trim(out, f, arc(-14, 194, R - 0.05, fine ? 8 : 30), 7.5, [[0, 0], [0.46, 0], [0.46, 0.17]], BOARD, fine) // prettier-ignore

  // ---- the free end
  const e = mirror ? facet(f, [a, BACK], [a, D]) : facet(f, [b, D], [b, BACK]),
    Y = (d: number) => (mirror ? e.L - d : d),
    small = windows({ ...w, w: 0.95, h: 1.2, sashes: [1] }, fine),
    holes = [small(Y(4.2), 5.3), small(Y(4.2), 2.3), two(Y(9.4), 5.1), two(Y(9.4), 2.1)]
  skin(out, e.f, rect(0, -0.6, e.L, E), CREAM, holes, fine, 0, 0.35)
  bump(out, e.f, 0, -0.6, e.L, E)

  overhang(out, mirror ? [spot(f, a, BACK), spot(f, a, D), spot(f, b, D)] : [spot(f, a, D), spot(f, b, D), spot(f, b, BACK)], Z + E, 0.52, 0.42, BOARD, fine, BOARD, GUTTER) // prettier-ignore
  const turn = Math.atan2(f.t[1], f.t[0])
  for (const [u, d, h] of [
    [7.5, -7.2, 14.1],
    [6.1, -9.7, 13.3],
  ]) {
    // prettier-ignore
    const [x, y] = spot(f, X(u), d)
    chimney(out, x, y, Z + 11, Z + h, 0.78, 0.7, turn, clinker('#8a4a3a'))
  }
  if (!fine) return out
  for (const [u, s, l] of mirror ? [[4.2, 2.9, 1.1], [1.9, 2.9, 1.1]] : [[2.1, 2.9, 1.1], [4.7, 2.9, 1.1], [3.4, 4.6, 0.8]]) roofWindow(out, f, X(u), s, 5.58, 0.875, 0.95, l) // prettier-ignore
  pipe(out, g, X(4.28), E - 0.35, 0, 0.45, { mat: 'paint', tint: '#c9b896' })
  foot(out, g, b, 0.45)
  foot(out, e.f, e.L, 0.5)
  // a mast with a ball of zinc on the roof of the bay
  const [mx, my] = spot(f, X(6.5), -1.6),
    IRON: Paint = { mat: 'metal', tint: '#8d9193' }
  out.m.paint(IRON)
  for (const [h0, h1, r] of [
    [8.3, 9.9, 0.02],
    [9.85, 10.05, 0.09],
  ]) {
    // prettier-ignore
    for (let i = 0; i < 6; i++) {
      const [p, s] = [(i * Math.PI) / 3, ((i + 1) * Math.PI) / 3],
        c = (t: number, h: number): [number, number, number] => [mx + Math.cos(t) * r, my + Math.sin(t) * r, Z + h]
      m.face([c(p, h0), c(s, h0), c(s, h1), c(p, h1)])
    }
  }
  return out
}
export const no11 = (fine: boolean) => half(fine, 'h11', line([197.84, 212.41], [191.71, 222.37], Z).f, true)
export const no13 = (fine: boolean) => half(fine, 'h13', line([191.73, 222.09], [185.82, 232.09], Z).f, false)
