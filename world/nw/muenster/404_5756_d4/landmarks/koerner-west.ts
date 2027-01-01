// Körnerstraße 6 and 4: two plain houses of the 1950s between the corner house and the villa. No. 6 is white with a hipped roof, no. 4 cream
// with a whole storey set back on top of it, whose white gables stand in a steep roof of grey tiles.
//
// MEASURED: outlines and ridges from the survey and the surface model, the fronts laid flat from three frames each of the drive of 21 May
// 2026, the north side of no. 4 from two: 10 cm along the street, 20 cm in height. The flat dormers, the bay with its roof
// terrace and the balconies at the back stand where the aerial picture and the surface model (1 m) show them; their windows are a guess.
import { Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2 } from '../../../../../kit/mesh.ts'
import { Face, tube } from '../../../../../kit/shapes.ts'
import {
  chimney,
  clinker,
  cove,
  dormerLean,
  flank,
  gridAt,
  line,
  number,
  overhang,
  pipe,
  plate,
  rect,
  skin,
  windows,
  type P3,
} from './fronts.ts'
import { border, plaster, sash, vent, WHITE } from './haus.ts'
import { box } from './plain.ts'
import { balconies, bay, GUTTER, hip, side, steps, Z } from './koerner-reihe.ts'

const at = (f: Face, u: number, d: number): V2 => [f.at(u, 0, d)[0], f.at(u, 0, d)[1]],
  turn = (f: Face) => Math.atan2(f.t[1], f.t[0]),
  TILES: Paint = { mat: 'roof-tile', tint: '#57423c' }

/** Height of the flat roof over the bays behind both houses. */
const FLAT = 10.6
/** A flat roof over a bay, with a metal edge. It begins under the eaves of the main roof. */
function flat(
  out: Part,
  f: Face,
  [u0, u1, D]: readonly [number, number, number],
  fine: boolean,
  p: Paint = { mat: 'roof-flat', tint: '#6b6d6e' },
) {
  // prettier-ignore
  out.m.face([f.at(u0, FLAT, D), f.at(u1, FLAT, D), f.at(u1, FLAT, 0), f.at(u0, FLAT, 0)], p)
  if (fine) f.block(out.m, u0, FLAT - 0.16, u1, FLAT + 0.06, D - 0.1, D + 0.04, GUTTER)
}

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
  const way = sash(1.5, 2.15, pale, { deep: 0.2, sill: null, sashes: [0.5, 0.5], seed: 23 }),
    south = side(out, at(f, 0, BACK), A, 11, wall, [{ ...yardWin, at: [3.2] }, { ...yardWin, at: [9.5], v: [1.6] }, { o: way, at: [9.5], v: [3.95, 7] }], fine) // prettier-ignore
  south.f.block(out.m, 0, -0.8, south.L, 0.78, 0, 0.02, clinker('#6d4b43'))
  const yard = side(out, at(f, L, BACK), at(f, 0, BACK), 10.9, wall, [{ ...yardWin, at: [10.4] }, { o: way, at: [6.7], v: [0.85, 3.95, 7] }], fine) // prettier-ignore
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
  // the back: three small flat dormers, balconies, and a bay under a flat roof that goes on behind no. 4
  const sheet: Paint = { mat: 'paint', tint: '#84898b' },
    peep = windows(sash(0.85, 0.6, hood, { deep: 0.03, sill: null }), fine)
  for (const u of [2.4, 5.8, 8.7])
    dormerLean(out, yard.f, s.back, { u0: u - 0.68, u1: u + 0.68, v0: s.back.eave + s.back.tan * 0.5, v1: 12.5, rise: 0.1, front: hood, cheek: hood, tile: sheet, soffit: hood, over: 0.1, list: [peep(u, 11.75)] }, fine) // prettier-ignore
  balconies(out, yard.f, [4.8, 8.6, 1.25], [3.85, 6.9], fine)
  balconies(out, south.f, [8.4, 10.7, 0.95], [3.85, 6.9], fine)
  const back = windows({ ...yardWin.o, seed: 24 }, fine)
  bay(out, yard.f, [0, 3.2, 2.35], [[3.2, FLAT], [0, FLAT]], wall, yardWin.v.map(v => back(1.6, v)), fine) // prettier-ignore
  flat(out, yard.f, [0, 3.2, 2.35], fine)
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
    { f, L } = side(out, A, B, 11, wall, [
        { o: sash(2.4, 1.42, light, { ...opts, sashes: [0.5, 0.5] }), at: [2.1], v: V },
        { o: sash(2.35, 1.42, light, { ...opts, sashes: [0.33, 0.34, 0.33] }), at: [6.45], v: V },
      ], fine), // prettier-ignore
    OVER = 0.55,
    LOW = 10.52,
    TOP = 15.72
  // ---- the north side with its tall light of the stair
  const tall = gridAt({ w: 1.0, h: 5.2, cols: [[0.32, [0.85, 1.25, 0.9, 0.95, 0].map(h => [h, 'glass'] as [number, 'glass'])], [0, [0.85, 1.25, 0.9, 0.95, 0].map(h => [h, 'glass'] as [number, 'glass'])]], frame, side: white, deep: 0.2, e: 0.1, sill: white }, fine), // prettier-ignore
    slit = windows(sash(1.95, 0.72, light, { ...opts, deep: 0.25, sashes: [0.33, 0.34, 0.33] }), fine),
    north = side(out, B, [138.5, 140.6], 11.1, wall, [], fine, [tall(3.1, 4.5), slit(5.95, 5.75), slit(5.95, 8.75)]),
    g = north.f
  border(out.m, g, 3.1, 4.5, 4.1, 9.7, 0.13, white, 0.03)
  g.block(out.m, 2.6, 3.62, 5.5, 3.8, 0, 1.1, { mat: 'concrete', tint: '#8f8a84' })
  const door = gridAt({ w: 1.1, h: 2.1, cols: [[0, [[0, 'leaf']]]], frame: dark, side: light, deep: 0.02 }, fine)(3.2, 0.75)
  out.on(g, door.part, door.u, door.v, 0.03)
  const yard = side(out, [138.5, 140.6], at(f, 0, BACK), 11, wall, [{ o: sash(1.3, 1.4, light, { seed: 33 }), at: [1.3], v: V }], fine) // prettier-ignore
  side(out, at(f, 0, BACK), A, 10.9, wall, [], fine)
  // ---- the roof: grey tiles, hipped to the north, leaning on no. 6. Behind, the storey in the roof is cut out of the slope
  const [b, c, e, RIDGE, END] = [L + OVER, OVER, BACK - OVER, -6.05, 7.2],
    [X0, X1, HIGH] = [1.75, 8.9, 13.0],
    cut = e + ((HIGH - LOW) * (RIDGE - e)) / (TOP - LOW),
    P: P3 = [0, RIDGE, TOP],
    Q: P3 = [END, RIDGE, TOP]
  plate(out.m, f, [[0, c, LOW], [b, c, LOW], Q, P], grey, GUTTER, fine) // prettier-ignore
  plate(out.m, f, [[b, c, LOW], [b, e, LOW], Q], grey, GUTTER, fine) // prettier-ignore
  plate(out.m, f, [[b, e, LOW], [X1, e, LOW], [X1, cut, HIGH], [X0, cut, HIGH], [X0, e, LOW], [0, e, LOW], P, Q], grey, GUTTER, fine) // prettier-ignore
  if (fine)
    for (const [p, q] of [
      [P, Q],
      [[b, c, LOW], Q],
      [[b, e, LOW], Q],
    ] as [P3, P3][])
      // prettier-ignore
      tube(out.m, [f.at(p[0], p[2] + 0.12, p[1]), f.at(q[0], q[2] + 0.12, q[1])], 0.09, 6, grey, true)
  out.m.face([f.at(0.005, 9.5, 0), f.at(0.005, 9.5, BACK), f.at(0.005, 11, BACK), f.at(0.005, TOP + 0.1, RIDGE), f.at(0.005, 11, 0)], wall)
  overhang(out, [A, B, [138.5, 140.6]], Z + LOW + 0.03, OVER, 0, plaster('#b5aa9a'), fine, plaster('#b5aa9a'), dark)
  // the white storey: one wall behind the gutter of each front, cut off by the slope round the corner, under one flat lid
  const D = 0.2,
    pane = (w: number, n: number) => windows(sash(w, 1.02, white, { ...opts, deep: 0.3, sashes: Array.from({ length: n }, () => 1 / n) }), fine) // prettier-ignore
  const V0 = 10.7,
    V1 = 12.78
  skin(out, f, [[0.9, V0], [L - 2.0, V0], [L - 3.3, V1], [0.9, V1]], white, [pane(1.75, 2)(2.35, 11.25), pane(2.25, 3)(6.3, 11.25), pane(0.95, 1)(8.45, 11.25)], fine, -D, 0.1) // prettier-ignore
  skin(out, g, [[2.0, V0], [9.6, V0], [8.4, V1], [3.3, V1]], white, [4.6, 6.2, 7.8].map(u => windows(sash(0.45, 1.1, white, { ...opts, deep: 0.25 }), fine)(u, 11.4)), fine, -D, 0.1) // prettier-ignore
  // their cheeks run back into the tiles, and each has a flat lid
  out.m.face([f.at(0.9, V0, -D), f.at(0.9, V1, -D), f.at(0.9, V1, -3)], white)
  out.m.face([f.at(L - 2.0, V0, -D), f.at(L - 3.3, V1, -3), f.at(L - 3.3, V1, -D)], grey)
  out.m.face([g.at(2.0, V0, -D), g.at(3.3, V1, -D), g.at(3.3, V1, -2.3)], grey)
  out.m.face([g.at(9.6, V0, -D), g.at(8.4, V1, -2.3), g.at(8.4, V1, -D)], grey)
  const M = 0.42,
    lid = (h: Face, u0: number, u1: number, d0: number, d1: number, v: number) => {
      box(out.m, h, u0, u1, d0, d1, v, v + 0.16, dark, { mat: 'roof-flat', tint: '#7e8181' }, 0)
      out.m.face([h.at(u0, v, d0), h.at(u1, v, d0), h.at(u1, v, d1), h.at(u0, v, d1)], white)
    }
  lid(f, 0.9 - M, L - 2.95, -2.75, -D + M, V1)
  lid(g, 3.3 - M, 8.4 + M, -2.25, -D + M, V1)
  // ---- the back: the storey in the roof opens on a terrace that lies on a bay
  const y = (u: number) => yard.L - u,
    h = yard.f,
    wide = windows(sash(1.9, 2.1, light, { deep: 0.15, sill: null, sashes: [0.5, 0.5], seed: 35 }), fine),
    plain = windows(sash(1.3, 1.4, light, { deep: 0.25, seed: 34 }), fine),
    IN = cut - BACK
  skin(out, h, rect(y(X1), 10.4, y(X0), HIGH), white, [wide(y(7.3), FLAT + 0.08), wide(y(4.7), FLAT + 0.08)], fine, 0.01, 0.1)
  for (const [u, k] of [
    [X1, 1],
    [X0, -1],
  ] as const) {
    // prettier-ignore
    const q = [h.at(y(u), 10.4, 0.01), h.at(y(u), HIGH, 0.01), h.at(y(u), HIGH, -IN), h.at(y(u), 10.4, -IN)]
    out.m.face(k > 0 ? q : q.reverse(), white)
  }
  lid(h, y(X1) - 0.15, y(X0) + 0.15, -IN - 0.15, 0.25, HIGH)
  const part = [[y(9.5), y(3.5), 2.85], [y(3.5), y(0), 2.35]] as const // prettier-ignore
  part.forEach(([a, b, deep], i) => {
    bay(out, h, [a, b, deep], [[b, FLAT], [a, FLAT]], wall, (i ? [1.75] : [1.6, 4.4]).flatMap(u => V.map(v => plain(a + u, v))), fine) // prettier-ignore
    flat(out, h, [a, b, deep], fine, i ? undefined : { mat: 'paving', tint: '#8c7f70' })
  })
  const [r0, r1, deep] = part[0]
  for (const [k, a, b, d] of [
    [h, r0, r1, deep],
    [flank(h, r0, 0, deep, 'left').f, 0, deep, 0],
    [flank(h, r1, 0, deep, 'right').f, 0, deep, 0],
  ] as [Face, number, number, number][]) {
    // prettier-ignore
    k.block(out.m, a, FLAT + 0.9, b, FLAT + 0.95, d - 0.07, d - 0.02, dark)
    if (fine) for (const u of steps(a + 0.05, b - 0.05, 0.13)) k.block(out.m, u - 0.008, FLAT, u + 0.008, FLAT + 0.9, d - 0.053, d - 0.037, dark) // prettier-ignore
  }
  const q = f.at(9.75, 0, -3.1)
  chimney(out, q[0], q[1], Z + 12, Z + 14.35, 0.72, 0.72, turn(f), { mat: 'roof-slate', tint: '#4d4b4b' }, 0)
  if (!fine) return out
  for (const u of [11.75]) pipe(out, f, u, LOW - 0.02, 0.45, OVER + 0.07)
  const lead = f.at(10.9, 11.95, -0.75)
  tube(out.m, [lead, [lead[0], lead[1], lead[2] + 0.5]], 0.07, 7, dark, true)
  number(out, g, 4.75, 2.6, '4')
  return out
}
