// Körnerstraße 6 and 4: two plain houses of the 1950s between the corner house and the villa. No. 6 is white with a hipped roof, no. 4 cream
// with a whole storey set back on top of it, whose white gables stand in a steep roof of grey tiles.
//
// MEASURED: outlines and ridges from the survey and the surface model, the fronts laid flat from three frames each of the drive of 21 May
// 2026, the north side of no. 4 from two: 10 cm along the street, 20 cm in height. The yards are a guess.
import { Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2 } from '../../../../../kit/mesh.ts'
import { Face, tube } from '../../../../../kit/shapes.ts'
import { chimney, clinker, cove, flank, gridAt, line, number, overhang, pipe, plate, rect, skin, windows, type P3 } from './fronts.ts'
import { border, plaster, sash, vent, WHITE } from './haus.ts'
import { GUTTER, hip, side, Z } from './koerner-reihe.ts'

const at = (f: Face, u: number, d: number): V2 => [f.at(u, 0, d)[0], f.at(u, 0, d)[1]],
  turn = (f: Face) => Math.atan2(f.t[1], f.t[0]),
  TILES: Paint = { mat: 'roof-tile', tint: '#57423c' }

export function no6(fine: boolean) {
  const out = new Part(),
    wall = plaster('#c6c7c6'),
    pale = plaster('#d2d3d2'),
    A: V2 = [161.1, 125.5],
    B: V2 = [155.1, 136],
    BACK = -12,
    wide = { o: sash(2.5, 1.6, pale, { sashes: [0.45, 0.55], deep: 0.24, e: 0.09, seed: 21, sill: pale }), at: [5.6, 9.95], v: [1.5, 4.6, 7.65] }, // prettier-ignore
    { f, L } = side(out, A, B, 10.9, wall, [wide], fine),
    yardWin = { o: sash(1.2, 1.4, pale, { deep: 0.2, seed: 22 }), v: [1.6, 4.7, 7.75] },
    low = 10.45
  f.block(out.m, 0, -0.8, L, 0.78, 0, 0.02, clinker('#6d4b43'))
  const south = side(out, at(f, 0, BACK), A, 10.9, wall, [{ ...yardWin, at: [3.2, 8.6] }], fine)
  south.f.block(out.m, 0, -0.8, south.L, 0.78, 0, 0.02, clinker('#6d4b43'))
  side(out, at(f, L, BACK), at(f, 0, BACK), 10.9, wall, [{ ...yardWin, at: [2, 5, 8.2, 10.4] }], fine)
  // the roof is hipped over the gap to no. 8 and ends in a bare gable above no. 4
  const s = hip(out, f, [0, L, 0, BACK], { low, over: 0.55, from: 5.2, to: L, d: -6, top: 15.75, tile: TILES, edge: GUTTER, free: [true, false] }, fine) // prettier-ignore
  const fire = flank(f, L - 0.01, BACK, 0, 'right')
  skin(out, fire.f, [[0, 9.5], [12, 9.5], [12, 11], [6, 15.7], [0, 11]], wall, [], fine, 0, 0) // prettier-ignore
  cove(
    out,
    f,
    [
      [0, BACK],
      [0, 0],
      [L, 0],
    ],
    9.82,
    low - 0.04,
    0.55,
    pale,
    fine,
    GUTTER,
  )
  // two small dormers under bent lids of sheet metal
  const light = windows(sash(0.95, 0.6, { mat: 'metal', tint: '#4b4542' }, { deep: 0.03, sill: null }), fine),
    hood: Paint = { mat: 'metal', tint: '#4b4542' }
  for (const u of [5.7, 10]) {
    const d = -0.5,
      v0 = s.front.eave - d * s.front.tan - 0.1,
      v1 = 12.15,
      g = new Face(f.at(0, 0, d), f.n, f.t),
      deep = (v1 - v0) / s.front.tan,
      bow = (t: number) => v1 + 0.2 * (1 - (2 * t - 1) ** 2)
    const top = [0, 0.25, 0.5, 0.75, 1].map((t): V2 => [u - 0.72 + 1.44 * t, bow(t)])
    skin(out, g, [[u - 0.72, v0], [u + 0.72, v0], ...[...top].reverse()], hood, [light(u, v1 - 0.72)], fine, 0, 0) // prettier-ignore
    out.m.face([f.at(u - 0.72, v0, d), f.at(u - 0.72, v1, d), f.at(u - 0.72, v1, d - deep)], hood)
    out.m.face([f.at(u + 0.72, v0, d), f.at(u + 0.72, v1, d - deep), f.at(u + 0.72, v1, d)], hood)
    for (let i = 0; i < 4; i++) {
      const [p, q] = [top[i], top[i + 1]],
        k = (x: number) => u + (x - u) * 1.14
      plate(out.m, f, [[k(p[0]), d + 0.14, p[1]], [k(q[0]), d + 0.14, q[1]], [k(q[0]), d - deep - 0.3, q[1]], [k(p[0]), d - deep - 0.3, p[1]]], hood, hood, fine, 0.05) // prettier-ignore
    }
  }
  const c = f.at(8.3, 0, -3.1)
  chimney(out, c[0], c[1], Z + 12.5, Z + 15, 0.55, 0.55, turn(f), clinker('#6b3f34'), fine ? 1 : 0)
  // the lower wing in the yard
  const [P, Q, R] = [at(f, L, BACK), [143, 129] as V2, [146.4, 127] as V2]
  side(out, P, Q, 8.7, wall, [], fine)
  side(out, Q, R, 8.7, wall, [], fine)
  side(out, R, at(f, 4.6, BACK), 8.7, wall, [{ ...yardWin, at: [1.7], v: [1.6, 4.7] }], fine)
  out.m.face(
    [P, Q, R, at(f, 4.6, BACK)].map(p => [p[0], p[1], Z + 8.7]),
    { mat: 'roof-flat', tint: '#55565a' },
  )
  if (!fine) return out
  pipe(out, f, 1.5, low - 0.05, 0.3, 0.62)
  vent(out.m, f, 5.75, 0.36, 0.8, 0.32, GUTTER)
  number(out, f, 0.5, 2.2, '6')
  return out
}

export function no4(fine: boolean) {
  const out = new Part(),
    wall = plaster('#b9a892'),
    white = plaster('#cdcbc5'),
    light = plaster('#bfb2a0'),
    grey: Paint = { mat: 'roof-tile', tint: '#57524e' },
    frame: Paint = { mat: 'paint', tint: WHITE },
    dark: Paint = { mat: 'paint', tint: '#3b4042' },
    A: V2 = [155.2, 136.1],
    B: V2 = [149.1, 146.7],
    BACK = -12.2,
    opts = { deep: 0.36, e: 0.075, sill: GUTTER, seed: 31 },
    V = [2.2, 5.2, 8.22],
    { f, L } = side(out, A, B, 10.9, wall, [
        { o: sash(2.4, 1.42, light, { ...opts, sashes: [0.5, 0.5] }), at: [2.1], v: V },
        { o: sash(2.35, 1.42, light, { ...opts, sashes: [0.33, 0.34, 0.33] }), at: [6.45], v: V },
      ], fine), // prettier-ignore
    OVER = 0.55,
    LOW = 10.52,
    TOP = 13.0
  // ---- the north side with its tall light of the stair
  const tall = gridAt({ w: 1.0, h: 5.2, cols: [[0.32, [0.85, 1.25, 0.9, 0.95, 0].map(h => [h, 'glass'] as [number, 'glass'])], [0, [0.85, 1.25, 0.9, 0.95, 0].map(h => [h, 'glass'] as [number, 'glass'])]], frame, side: white, deep: 0.2, e: 0.1, sill: white }, fine), // prettier-ignore
    slit = windows(sash(1.95, 0.72, light, { ...opts, deep: 0.25, sashes: [0.33, 0.34, 0.33] }), fine),
    north = side(out, B, [138.5, 140.6], 10.9, wall, [], fine, [tall(3.1, 4.5), slit(5.95, 5.75), slit(5.95, 8.75)]),
    g = north.f
  border(out.m, g, 3.1, 4.5, 4.1, 9.7, 0.13, white, 0.03)
  g.block(out.m, 2.6, 3.62, 5.5, 3.8, 0, 1.1, { mat: 'concrete', tint: '#8f8a84' })
  const door = gridAt({ w: 1.1, h: 2.1, cols: [[0, [[0, 'leaf']]]], frame: dark, side: light, deep: 0.02 }, fine)(3.2, 0.75)
  out.on(g, door.part, door.u, door.v, 0.03)
  side(out, [138.5, 140.6], at(f, 0, BACK), 10.9, wall, [{ o: sash(1.3, 1.4, light, { seed: 33 }), at: [2.2, 5.8, 9.2], v: V }], fine)
  side(out, at(f, 0, BACK), A, 10.9, wall, [], fine)
  // ---- the roof: steep tiles on four sides of a flat top, the corner over the crossing of both gables
  const a = -0.02,
    b = L + OVER,
    c = OVER,
    e = BACK - OVER,
    IN = 3.1,
    low: P3[] = [[a, c, LOW], [b, c, LOW], [b, e, LOW], [a, e, LOW]], // prettier-ignore
    top: P3[] = [[IN, -IN, TOP], [L - IN, -IN, TOP], [L - IN, BACK + IN, TOP], [IN, BACK + IN, TOP]] // prettier-ignore
  for (let i = 0; i < 4; i++) plate(out.m, f, [low[i], low[(i + 1) % 4], top[(i + 1) % 4], top[i]], grey, GUTTER, fine)
  overhang(out, [A, B, [138.5, 140.6]], Z + LOW + 0.03, OVER, 0, plaster('#b5aa9a'), fine, plaster('#b5aa9a'), dark)
  // the white storey: one wall behind the gutter of each front, cut off by the slope round the corner, under one flat lid
  const D = 0.3,
    pane = (w: number, n: number) => windows(sash(w, 1.02, white, { ...opts, deep: 0.3, sashes: Array.from({ length: n }, () => 1 / n) }), fine) // prettier-ignore
  const V0 = 10.7,
    V1 = 12.78
  skin(out, f, [[0.9, V0], [L - 2.0, V0], [L - 3.3, V1], [0.9, V1]], white, [pane(1.75, 2)(2.35, 11.25), pane(2.25, 3)(6.3, 11.25), pane(0.95, 1)(8.45, 11.25)], fine, -D, 0.1) // prettier-ignore
  skin(out, g, [[2.0, V0], [9.6, V0], [8.4, V1], [3.3, V1]], white, [4.6, 6.2, 7.8].map(u => windows(sash(0.45, 1.1, white, { ...opts, deep: 0.25 }), fine)(u, 11.4)), fine, -D, 0.1) // prettier-ignore
  // their cheeks, and the lid over all
  out.m.face([f.at(0.9, V0, -D), f.at(0.9, V1, -D), f.at(0.9, V1, -3.2)], white)
  const M = 0.42,
    lid: P3[] = [[0.9 - M, -D + M, V1], [L - 2.95, -D + M, V1], [L - 2.95 + 0.0, -3.0, V1], [L + D - 0.6 + 0.35, -3.0, V1], [L + 0.05, -8.75, V1], [0.9 - M, -8.75, V1]] // prettier-ignore
  const ring = lid.map(p => f.at(p[0], p[2] + 0.28, p[1])),
    under = lid.map(p => f.at(p[0], p[2], p[1]))
  out.m.face(ring, { mat: 'roof-flat', tint: '#4b4e50' })
  out.m.face([...under].reverse(), white)
  for (let i = 0; i < lid.length; i++) out.m.face([under[i], under[(i + 1) % 6], ring[(i + 1) % 6], ring[i]], dark)
  const q = f.at(9.75, 0, -3.1)
  chimney(out, q[0], q[1], Z + 12, Z + 14.35, 0.72, 0.72, turn(f), { mat: 'roof-slate', tint: '#4d4b4b' }, 0)
  if (!fine) return out
  for (const u of [11.75]) pipe(out, f, u, LOW - 0.02, 0.45, OVER + 0.07)
  const lead = f.at(10.9, 11.95, -0.75)
  tube(out.m, [lead, [lead[0], lead[1], lead[2] + 0.5]], 0.07, 7, dark, true)
  number(out, g, 4.75, 2.6, '4')
  return out
}
