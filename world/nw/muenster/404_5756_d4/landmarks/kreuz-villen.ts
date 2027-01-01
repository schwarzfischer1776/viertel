// Scharnhorststraße 16 and 14, set back behind a lawn: a long house of red brick, and the cream one that stands forward beside it, with two
// small round balconies over a shop front.
//
// MEASURED: outlines and ridges from the survey, dormers and chimneys from the surface model; the two open sides of no. 14 and the right end
// of no. 16 from one frame of 20 August 2023 (s23/10), scaled by the survey: about 15 cm along the walls, 20 cm in height. GUESSED: the rest
// of no. 16, which hides behind its neighbour and the hedge in every free picture, and the yards.
import { Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { prism, tube } from '../../../../../kit/shapes.ts'
import {
  BARE,
  body,
  bump,
  chimney,
  clinker,
  dormerBox,
  DRIVE,
  foot,
  gridAt,
  inPlace,
  line,
  number,
  overhang,
  pipe,
  plate,
  rect,
  roofWindow,
  skin,
  windows,
  type P3,
  type Win,
} from './fronts.ts'
import { GUTTER, local, plaster, porch, sash, vent, WHITE } from './haus.ts'
import { closed } from './kreuz-ziegel.ts'
import { PLAN } from './plan-kreuzung.ts'
import { spot } from './plain.ts'

const Z = 57.5,
  LIGHT: Paint = { mat: 'paint', tint: WHITE },
  DIM: Paint = { mat: 'paint', tint: '#4c4643' },
  /** Orange slabs on dormers and chimneys. */ CLAD: Paint = { mat: 'roof-slate', tint: '#a8714f' },
  SILL: Paint = { mat: 'stone', tint: '#7d756c' }

/** Roof standing over the wall: tiles on top, dark boards below, a zinc gutter. `a` and `b`: how far it runs on at the ends. */
function verge(out: Part, a: V2, b: V2, eave: number, tile: Paint, ends: V2, fine: boolean) {
  const { f, L } = line(a, b, Z),
    R = 0.46
  plate(out.m, f, [[-ends[0], R, eave - 0.24], [L + ends[1], R, eave - 0.24], [L, -0.3, eave + 0.26], [0, -0.3, eave + 0.26]], tile, DIM, fine, 0.06) // prettier-ignore
  overhang(out, [spot(f, -ends[0], 0), spot(f, L + ends[1], 0)], Z + eave, R, 0.45, DIM, fine, DIM, GUTTER)
  // the ends of the rafters
  if (fine)
    for (let u = 0.4; u < L; u += 0.85) f.block(out.m, u, eave - 0.36, u + 0.09, eave - 0.27, 0, R - 0.06, { mat: 'wood', tint: '#57493f' })
}

export function no14(fine: boolean): Part {
  const wall: Paint = { mat: 'plaster', tint: '#d0c9b8', uv: 0.5 },
    tile: Paint = { mat: 'roof-tile', tint: '#7d4a37' },
    E = 9.8,
    a: V2 = [240.5, 124.7],
    b: V2 = [249.4, 130.0],
    c: V2 = [235.8, 132.7],
    { f, L } = line(a, b, Z),
    s = line(c, a, Z),
    out = closed(
      { ...PLAN.bataS },
      {
        ...BARE,
        style: 'house-plaster',
        wall,
        roof: tile,
        eave: 0.01,
        floors: 3,
        storey: 2.9,
        win: { frame: WHITE, w: 1.5, h: 1.4, sashes: 2, transom: 0, bars: [1, 1] },
      },
      [
        [a, b],
        [c, a],
      ],
      fine,
    ),
    m = out.m,
    o: Win = { w: 3.1, h: 1.46, sashes: [0.34, 0.33, 0.33], frame: WHITE, e: 0.085, deep: 0.22, side: wall, sill: null },
    three = windows(o, fine),
    lower = windows({ ...o, seed: 4, room: 'office' }, fine),
    foots = gridAt({ w: 1.02, h: 0.86, cols: [[0, [[0, 'solid']]]], frame: LIGHT, side: wall, deep: 0.22, e: 0.09 }, fine),
    shop = (w: number, cols: number[]) =>
      gridAt({ w, h: 2.0, cols: cols.map(x => [x, [[0, 'glass']]] as const), frame: LIGHT, side: wall, deep: 0.18, e: 0.07, sill: SILL, room: 'shop' }, fine) // prettier-ignore
  skin(
    out,
    f,
    rect(0, -0.6, L, E),
    wall,
    [
      three(3.05, 7.6),
      three(7.4, 7.6),
      lower(3.05, 4.7),
      lower(7.4, 4.7),
      foots(3.56, 3.82),
      foots(7.91, 3.82),
      shop(2.6, [1.5, 0])(1.65, 0.75),
      shop(2.3, [0])(7.45, 0.75),
      porch(out, f, fine, { u0: 4.95, u1: 5.95, v1: 2.75, side: wall, door: { mat: 'paint', tint: '#8a857d' }, deep: 0.5 }),
    ],
    fine,
    0,
    0.35,
  )
  bump(out, f, 0, -0.6, L, E)
  verge(out, a, b, E, tile, [0.46, 0.1], fine)
  for (const u of [1.5, 5.85]) {
    // dark sills; at the first floor they stop where the door begins
    f.block(m, u - 0.08, 7.52, u + 3.18, 7.6, -0.1, 0.09, SILL)
    f.block(m, u - 0.08, 4.62, u + 2.0, 4.7, -0.1, 0.09, SILL)
    f.block(m, u + 2.06, 4.64, u + 3.08, 4.78, -0.24, -0.19, LIGHT)
    // half a round slab, and a basket of thin white bars on it
    const x = u + 2.35,
      arc = (r: number, k: number, v: number): V3 => f.at(x + Math.cos(k) * r * 0.95, v, Math.sin(k) * r * 0.7),
      n = 14,
      ring = Array.from({ length: n + 1 }, (_, i): V2 => {
        const p = arc(1, (i / n) * Math.PI, 0)
        return [p[0], p[1]]
      })
    let area = 0
    ring.forEach((p, i) => (area += p[0] * ring[(i + 1) % ring.length][1] - p[1] * ring[(i + 1) % ring.length][0]))
    const r = area > 0 ? ring : [...ring].reverse()
    prism(m, r, Z + 3.66, Z + 3.8, { mat: 'plaster', tint: '#c2bcae' })
    m.face(
      [...r].reverse().map(([p, q]): V3 => [p, q, Z + 3.66]),
      { mat: 'plaster', tint: '#a8a398' },
    )
    if (!fine) continue
    for (const v of [3.9, 4.84])
      tube(
        m,
        Array.from({ length: n + 1 }, (_, i) => arc(0.95, (i / n) * Math.PI, v)),
        0.016,
        5,
        LIGHT,
        true,
      )
    for (let i = 0; i <= 18; i++) tube(m, [arc(0.95, (i / 18) * Math.PI, 3.8), arc(0.95, (i / 18) * Math.PI, 4.84)], 0.008, 4, LIGHT)
  }
  // a thin roof over the whole shop front, two awnings rolled up under it
  f.block(m, 1.2, 2.92, 10.1, 3.02, 0, 0.55, { mat: 'metal', tint: '#6a6560' })
  for (const [u0, u1] of [
    [1.6, 4.3],
    [7.4, 9.8],
  ])
    f.block(m, u0, 2.68, u1, 2.92, 0.06, 0.5, { mat: 'paint', tint: '#8b8683' })

  // the long side faces down the street
  const tall = windows(sash(0.9, 1.42, wall, { sill: SILL, ledge: [0.08, 0.06, 0.07] }), fine),
    small = windows(sash(0.75, 0.9, wall, { sill: SILL, ledge: [0.08, 0.06, 0.07], room: 'hall' }), fine),
    slit = windows(sash(0.5, 0.9, wall, { sill: SILL, ledge: [0.08, 0.06, 0.04], room: 'hall' }), fine)
  skin(out, s.f, rect(0, -0.6, s.L, E), wall, [7.6, 4.7, 1.8].flatMap((v, i) => [slit(0.38, v + 0.3), small(1.45, v + 0.3), tall(3.15, v, i === 1 ? 0 : 0)]), fine, 0, 0.35) // prettier-ignore
  bump(out, s.f, 0, -0.6, s.L, E)
  verge(out, c, a, E, tile, [0, 0.46], fine)
  const light = windows({ w: 0.78, h: 0.95, frame: WHITE, e: 0.065, deep: 0.06, side: CLAD, sill: null }, fine)
  dormerBox(out, f, { u0: 2.3, u1: 6.7, v0: 10.3, v1: 11.55, eave: E, tan: 1.48, skin: CLAD, lid: DIM, list: [2.95, 4.0, 5.0, 6.05].map(u => light(u, 10.42)), over: 0.3 }, fine) // prettier-ignore
  dormerBox(out, s.f, { u0: 0.5, u1: 5.6, v0: 10.2, v1: 11.5, eave: E, tan: 1.09, skin: CLAD, lid: DIM, list: [1.25, 2.5, 3.6, 4.85].map(u => light(u, 10.36)), over: 0.3 }, fine) // prettier-ignore
  roofWindow(out, s.f, 6.6, 3.0, E, 1.09)
  for (const [u, d] of [
    [4.9, -4.6],
    [0.9, -4.4],
  ]) {
    const [x, y] = spot(s.f, u, d)
    chimney(out, x, y, 70.5, 74.1, 1.05, 0.65, Math.atan2(s.f.t[1], s.f.t[0]), CLAD, 0)
  }
  if (!fine) return out
  pipe(out, s.f, 0.82, E - 0.35, 0.15, 0.5, GUTTER)
  number(out, f, 4.6, 2.2, '14')
  foot(out, f, L, 0.5)
  foot(out, s.f, s.L, 0.5)
  return out
}

export function no16(fine: boolean): Part {
  const wall = clinker('#7c5046'),
    side = clinker('#5d3a33'),
    tile: Paint = { mat: 'roof-tile', tint: '#8c4b39' },
    E = 9.8,
    a: V2 = [223.1, 125.5],
    b: V2 = [235.8, 132.7],
    { f, L } = line(a, b, Z),
    at = (p: V2, v: number): P3 => [...local(f, p), v],
    [A, B, C, D] = [at(a, E), at(b, E), at([229.4, 143.7], E), at([216.8, 136.6], E)],
    [P, Q] = [at([222.5, 132.4], 15.4), at([230.2, 136.8], 15.4)],
    out = closed(
      body('bataO', f, [[0, 0], [L, 0], [C[0], C[1]], [D[0], D[1]]], [[A, B, Q], [A, Q, P], [B, C, Q], [C, D, P], [C, P, Q], [D, A, P]]), // prettier-ignore
      {
        ...BARE,
        style: 'house-plaster',
        wall,
        roof: tile,
        eave: 0.01,
        floors: 3,
        storey: 2.9,
        win: { frame: WHITE, w: 1.6, h: 1.45, sashes: 2, transom: 0, bars: [1, 1] },
      },
      [[a, b]],
      fine,
    ),
    m = out.m,
    o: Win = { w: 1.95, h: 1.5, sashes: [0.34, 0.33, 0.33], frame: WHITE, e: 0.085, deep: 0.13, side, sill: clinker('#553630', true), ledge: [0.04, 0.07, 0.03], lintel: clinker('#6b433b', true), shutter: '#cfcfca' }, // prettier-ignore
    w = windows(o, fine),
    stair = windows({ ...o, w: 1.1, h: 1.4, sashes: [0.5, 0.5], room: 'hall' }, fine)
  skin(
    out,
    f,
    rect(0, -0.6, L, E),
    wall,
    [
      ...[1.75, 4.65, 7.55].flatMap((v, k) => [2.15, 9.0, 12.45].map(u => w(u, v, k ? 0 : u > 12 ? 0.75 : 0))),
      stair(5.55, 3.2),
      stair(5.55, 6.1),
      porch(out, f, fine, { u0: 4.95, u1: 6.15, v1: 2.4, side: plaster('#c9c6bc'), door: { mat: 'paint', tint: '#5d5650' } }),
    ],
    fine,
    0,
    0.25,
  )
  bump(out, f, 0, -0.6, L, E)
  verge(out, a, b, E, tile, [0.46, 0], fine)
  const SLATE: Paint = { mat: 'roof-slate', tint: '#5a5c5e' },
    light = windows({ w: 0.95, h: 0.95, frame: WHITE, e: 0.07, deep: 0.06, side: SLATE, sill: null }, fine)
  dormerBox(out, f, { u0: 3.1, u1: 11.7, v0: 10.6, v1: 12.45, eave: E, tan: 0.89, skin: SLATE, lid: DIM, list: [4.2, 5.8, 7.4, 9.0, 10.6].map(u => light(u, 11.0)), over: 0.25 }, fine) // prettier-ignore
  if (!fine) return out
  f.block(m, 4.7, 2.5, 6.4, 2.62, 0, 0.8, { mat: 'concrete', tint: '#a8a49b' })
  for (const u of [1.9, 8.8, 12.3]) vent(m, f, u, 0.5, 0.8, 0.42, GUTTER)
  pipe(out, f, 0.15, E - 0.35, 0.15, 0.5, GUTTER)
  number(out, f, 6.45, 1.9, '16')
  foot(out, f, L, 0.5)
  return out
}
