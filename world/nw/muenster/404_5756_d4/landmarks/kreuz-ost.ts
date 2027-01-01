// East of the crossing: the plain pale house Körnerstraße 15, the red brick corner Blumenstraße 24 with its white balconies, and on the
// north side the flats of Scharnhorststraße 23 and no. 21 beside them.
//
// MEASURED: outlines and roofs from the survey, dormers from the surface model; no. 15 and the west front of no. 24 laid flat from s17a/3 to
// 6, the south front of no. 24 from s17a/3 (up to its third window), no. 23 from s17b/0, s23/8 and s23/9, no. 21 from s17b/0: 10 cm on the
// first two, 30 cm on the others. GUESSED: the eastern half of the front to Blumenstraße, hidden in every picture, and the yards.
import { Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2 } from '../../../../../kit/mesh.ts'
import { Face, tube } from '../../../../../kit/shapes.ts'
import {
  BARE,
  body,
  bump,
  chimney,
  clinker,
  dormerBox,
  foot,
  gap,
  gridAt,
  gutter,
  letters,
  line,
  number,
  overhang,
  pipe,
  plate,
  recess,
  rect,
  skin,
  windows,
  type Win,
} from './fronts.ts'
import { GUTTER, plaster, ridged, sash, TAR, vent, WHITE } from './haus.ts'
import { closed, eaveEnds, slanted } from './kreuz-ziegel.ts'
import { PLAN } from './plan-kreuzung.ts'
import { spot } from './plain.ts'

const SLATE: Paint = { mat: 'roof-slate', tint: '#54585b' },
  SOFFIT: Paint = { mat: 'paint', tint: '#8f8d88' },
  DIM: Paint = { mat: 'paint', tint: '#45474a' },
  CONCRETE: Paint = { mat: 'concrete', tint: '#b3aea0' },
  LIGHT: Paint = { mat: 'paint', tint: WHITE }

export function no15(fine: boolean) {
  const Z = 58,
    E = 9.55,
    wall: Paint = { mat: 'plaster', tint: '#cbbeb8', uv: 0.5 },
    base: Paint = { mat: 'plaster', tint: '#bdb1ac', uv: 0.5 },
    white = plaster('#dbd9d3'),
    brick: Paint = { mat: 'paint', tint: '#53332e' },
    a: V2 = [204.9, 79.2],
    b: V2 = [203.9, 62.2],
    { f, L } = line(a, b, Z),
    o: Win = sash(1.08, 1.52, white, { deep: 0.22, sill: brick, ledge: [0.07, 0.05, 0.14], e: 0.07, shutter: '#cdccc6' }),
    w = windows(o, fine),
    low = windows({ ...o, h: 1.62 }, fine),
    axes = [2.28, 4.2, 6.9, 8.15, 10.95, 12.22, 14.75, 15.95],
    ground = [2.38, 4.3, 7.0, 12.35, 14.7, 15.9],
    out = closed(
      { ...PLAN.batp9 },
      {
        ...BARE,
        style: 'house-plaster',
        wall,
        roof: { mat: 'roof-tile', tint: '#7a4a3c' },
        eave: 0.01,
        floors: 3,
        storey: 2.8,
        win: { frame: WHITE, w: 1.05, h: 1.5, sashes: 1, transom: 0, bars: [1, 1] },
        // the side to Scharnhorststraße has no window but one on the stairs
        sides: { N: { rows: [] }, NW: { rows: [] }, NE: { rows: [] } },
      },
      [[a, b]],
      fine,
    ),
    m = out.m,
    holes = [
      ...[4.6, 7.42].flatMap(v => axes.map(u => w(u, v))),
      ...ground.map((u, i) => low(u, 1.68, i > 3 ? 0.42 : 0)),
      gap(9.0, 0.35, 10.2, 2.6),
      windows({ w: 0.8, h: 0.5, frame: WHITE, e: 0.05, deep: 0.2, side: white, sill: null, sashes: [0.5, 0.5], room: 'hall' }, fine)(
        9.62,
        2.86,
      ),
    ]
  slanted(out, f, 0, -0.6, L, E, wall, holes, fine, 0.3)
  bump(out, f, 0, -0.6, L, E)
  for (const v of [4.6, 7.42]) for (const u of axes) frame(u - 0.54, v, u + 0.54, v + 1.52)
  for (const u of ground) frame(u - 0.54, 1.68, u + 0.54, 3.3)
  function frame(u0: number, v0: number, u1: number, v1: number) {
    for (const [c, d, e, g] of [
      [u0 - 0.07, v0, u0, v1 + 0.07],
      [u1, v0, u1 + 0.07, v1 + 0.07],
      [u0, v1, u1, v1 + 0.07],
    ])
      f.block(m, c, d, e, g, 0, 0.018, white)
  }
  // wide eaves with pale boards, its tiles a little flatter than the roof
  const R = 0.52
  for (const [p, q] of [
    [a, b],
    [[215, 78.6], a],
  ] as [V2, V2][]) {
    const s = line(p, q, Z)
    plate(m, s.f, [[-0.1, R, E - 0.25], [s.L + 0.1, R, E - 0.25], [s.L, -0.3, E + 0.3], [0, -0.3, E + 0.3]], { mat: 'roof-tile', tint: '#7a4a3c' }, SOFFIT, fine, 0.06) // prettier-ignore
    overhang(out, [spot(s.f, -R, 0), spot(s.f, s.L + (p === a ? 0 : R), 0)], Z + E, R, 0.45, SOFFIT, fine, DIM, DIM)
  }
  for (const u of [1.95, 6.0, 10.05, 14.15]) {
    const list = [0.5, 1.5].map(x => windows({ w: 0.78, h: 0.85, frame: WHITE, e: 0.055, deep: 0.05, side: SLATE, sill: null }, fine)(u + x, 10.75)) // prettier-ignore
    dormerBox(out, f, { u0: u, u1: u + 2, v0: 10.35, v1: 11.72, eave: E, tan: 1.35, skin: SLATE, lid: DIM, list, over: 0.24 }, fine)
  }
  // The gable has no window, as the photo shows. A plinth under a thin dark ledge runs round the corner, a downpipe stands beside it.
  const side = line([215, 78.6], a, Z),
    PLINTH: Paint = { mat: 'plaster', tint: '#b4b3b6', uv: 0.5 }
  for (const [g, u0, u1] of [
    [side.f, 0, side.L],
    [f, 0, 8.85],
    [f, 10.35, L],
  ] as const) {
    g.panel(m, u0, -0.6, u1, 0.85, 0.008, PLINTH)
    g.block(m, u0, 0.83, u1, 0.87, 0, 0.03, { mat: 'paint', tint: '#6d6a6c' })
  }
  if (fine) {
    pipe(out, side.f, side.L - 0.32, E - 0.3, 0.2, R + 0.06, GUTTER)
    foot(out, side.f, side.L, 0.6)
  }
  // the entrance: a white frame, a thin roof, a small arched light above it
  if (fine) {
    const back = recess(out, f, 9.0, 0.35, 10.2, 2.6, 0.5, white, { mat: 'stone', tint: '#8d8a83' }),
      g = gridAt({ w: 1.2, h: 2.25, cols: [[0, [[0, 'leaf']]]], frame: LIGHT, door: LIGHT, side: white, deep: -0.02, e: 0.07 }, fine)(0, 0)
    out.on(back, g.part, 0, 0, 0)
    f.block(m, 8.9, -0.3, 10.3, 0.35, -0.02, 0.3, { mat: 'concrete', tint: '#8c8a84' })
    for (const u of [1.3, 5.6, 13.5]) vent(m, f, u, 0.72, 0.75, 0.4, GUTTER)
    foot(out, f, L, 0.5)
    pipe(out, f, L - 0.14, E - 0.3, 0.55, R + 0.06, GUTTER)
  } else f.panel(m, 9.0, 0.35, 10.2, 2.6, 0.02, { mat: 'paint', tint: '#8f8d88' })
  for (const [c, d, e, g] of [
    [8.85, 0.35, 9.0, 2.6],
    [10.2, 0.35, 10.35, 2.6],
    [9.1, 2.75, 9.22, 3.4],
    [10.02, 2.75, 10.14, 3.4],
    [9.1, 3.36, 10.14, 3.46],
  ])
    f.block(m, c, d, e, g, 0, 0.03, white)
  f.block(m, 8.3, 2.62, 10.6, 2.72, 0, 0.8, { mat: 'concrete', tint: '#c2c0ba' })
  letters(out, f, 10.95, 2.32, 0.24, 0.22, '15', '#8a3a30', 0.03)
  // below the first floor the plaster is a shade darker
  if (fine) for (const [u0, u1] of [[0, 1.72], [2.96, 3.64], [4.9, 6.34], [7.62, 8.85], [11.2, 11.7], [13, 14.05], [16.55, L]]) f.panel(m, u0, -0.6, u1, 3.45, 0.004, base) // prettier-ignore
  return out
}

/** Blumenstraße 24, around the corner: dark red brick, white balconies that run on as white bands, a steep brown hip. */
export function no24(fine: boolean) {
  const Z = 58,
    wall = clinker('#76453e'),
    side: Paint = { mat: 'plaster', tint: '#c9c8c2' },
    tile: Paint = { mat: 'roof-tile', tint: '#443a36' },
    band: Paint = { mat: 'plaster', tint: '#cfcec8' },
    dark: Paint = { mat: 'wood', tint: '#57524e' },
    a: V2 = [203.9, 62.2],
    b: V2 = [203.5, 54.8],
    end: V2 = [219.3, 53.5],
    { f, L } = line(a, b, Z),
    s = line(b, end, 58.5),
    edit = {
      ...BARE,
      style: 'house-plaster',
      wall,
      roof: tile,
      eave: 0.01,
      floors: 3,
      storey: 2.75,
      win: { frame: WHITE, w: 1.2, h: 1.3, sashes: 1, transom: 0, bars: [1, 1] as [number, number] },
    },
    out = closed({ ...PLAN.b9339 }, edit, [[a, b], [b, end]], fine), // prettier-ignore
    m = out.m,
    E = 9.7,
    sill: Paint = { mat: 'stone', tint: '#c6c5bf' },
    o: Win = sash(1.1, 1.32, side, { deep: 0.15, sill, ledge: [0.07, 0.05, 0.08], e: 0.075, seed: 71 }),
    w = windows(o, fine),
    shut = windows({ ...o, w: 1.12, h: 1.55, shutter: '#c6c5bf', deep: 0.1 }, fine)
  // the low part at the eastern end
  const c: [V2, V2, V2, V2] = [[216.8, 53.75], [219.3, 53.5], [219.8, 58.5], [217.3, 58.8]], // prettier-ignore
    t = line(c[0], c[1], 58.5),
    r = ridged(t.f, c, { eave: 9.0, ridge: 12.3, at: 0.5 })
  out.put(closed(body('b9339', t.f, r.outline, r.roofs), edit, [[c[0], c[1]]], fine), [0, 0, 0])

  // west front: the corner itself is open on the two upper floors
  const list = [4.6, 7.32].flatMap(v => [w(1.5, v), w(3.43, v)]).concat([1.55, 3.48, 5.42].map(u => shut(u, 2.0, 0.985)))
  skin(out, f, [[0, -0.6], [L, -0.6], [L, 3.8], [6.86, 3.8], [6.86, E], [0, E]], wall, list, fine, 0, 0.2) // prettier-ignore
  bump(out, f, 0, -0.6, L, E)
  // front to Blumenstraße
  const H = 9.25,
    bands = [3.28, 6.02],
    big = gridAt({ w: 1.8, h: 1.72, cols: [[0, [[0.42, 'glass'], [0, 'glass']]], [0, [[0.42, 'glass'], [0, 'glass']]]], frame: LIGHT, side, deep: 0.13, e: 0.075, room: 'home' }, fine), // prettier-ignore
    door = gridAt(
      { w: 1.12, h: 2.35, cols: [[0, [[0, 'wood']]]], frame: LIGHT, door: LIGHT, leaf: 'flat', side, deep: 0.2, e: 0.07 },
      fine,
    ),
    blind = windows({ ...o, w: 1.22, h: 1.62, shutter: '#c6c5bf', deep: 0.1 }, fine),
    axes = [4.7, 7.65, 10.9, 13.5]
  skin(
    out,
    s.f,
    [[0, -0.6], [s.L, -0.6], [s.L, H], [3.55, H], [3.55, 3.3], [0, 3.3]], // prettier-ignore
    wall,
    [
      ...[4.18, 6.94].flatMap(v => axes.map(u => big(u, v))),
      blind(2.23, 1.52, 0.985),
      blind(4.5, 1.52, 0.985),
      door(6.15, 0.6),
      blind(9.2, 1.52, 0.985),
      blind(11.9, 1.52, 0.985),
      blind(14.2, 1.52, 0.985),
    ],
    fine,
    0,
    0.15,
  )
  bump(out, s.f, 0, -0.6, s.L, H)
  // the loggias: floor, ceiling, the glass wall at the back, the brick on the right
  const D = 1.25,
    glass = gridAt({ w: 2.9, h: 2.25, cols: [[1.85, [[0, 'glass']]], [0, [[0, 'leaf']]]], frame: LIGHT, side, deep: 0.05, e: 0.08, room: 'home' }, fine), // prettier-ignore
    back = new Face(s.f.at(0, 0, -D), s.f.n, s.f.t),
    jamb = new Face(s.f.at(3.55, 0, -D), [-s.f.t[0], -s.f.t[1], 0]),
    lid: Paint = { mat: 'plaster', tint: '#c3c1ba' }
  for (const [k, v] of bands.entries()) {
    const top = k ? 8.75 : 6.05,
      fl = v + 0.16
    skin(out, back, rect(0, fl, 3.55, top), wall, [glass(0.52, fl + 0.02)], fine, 0, 0)
    jamb.panel(m, 0, fl, D, top, 0, wall)
    // inside of the brick wall on the left, and its narrow end
    const q = new Face(s.f.at(0.43, 0, -0.55), s.f.t)
    q.panel(m, 0, fl, D - 0.55, top, 0, wall)
    m.face([s.f.at(0, fl, -0.55), s.f.at(0.43, fl, -0.55), s.f.at(0.43, top, -0.55), s.f.at(0, top, -0.55)], wall)
    m.face([s.f.at(0, fl, 0), s.f.at(3.55, fl, 0), s.f.at(3.55, fl, -D), s.f.at(0, fl, -D)], { mat: 'concrete', tint: '#8f8c86' })
    m.face([s.f.at(0, top, -D), s.f.at(3.55, top, -D), s.f.at(3.55, top, 0), s.f.at(0, top, 0)], lid)
    // parapet, which goes on as a band, and round the corner for half a metre
    s.f.block(m, -0.14, v, s.L, v + 0.87, 0, 0.14, band)
    f.block(m, 6.82, v + 0.5, L + 0.02, v + 1.37, 0, 0.14, band)
    m.face([s.f.at(0, v + 0.87, -0.1), s.f.at(3.55, v + 0.87, -0.1), s.f.at(3.55, fl, -0.1), s.f.at(0, fl, -0.1)].reverse(), lid)
    m.face([s.f.at(0, v + 0.87, 0), s.f.at(3.55, v + 0.87, 0), s.f.at(3.55, v + 0.87, -0.1), s.f.at(0, v + 0.87, -0.1)], band)
    if (!fine) continue
    for (const u of [-0.08, 0.85, 1.75, 2.65, 3.5]) s.f.block(m, u - 0.012, v + 0.87, u + 0.012, v + 1.14, 0.02, 0.045, LIGHT)
    tube(m, [f.at(6.86, v + 1.64, 0.05), s.f.at(-0.06, v + 1.14, 0.03), s.f.at(3.55, v + 1.14, 0.03)], 0.022, 6, LIGHT, true)
    for (const u of [0.9, 1.9, 2.75])
      s.f.block(m, u, v + 0.93, u + 0.7, v + 1.07, 0.03, 0.15, { mat: 'paint', tint: k ? '#a8664a' : '#7a2f45' })
  }
  // white board under the eaves
  s.f.block(m, -0.3, 8.75, s.L, H + 0.02, -0.02, 0.32, band)
  f.block(m, 6.7, 9.25, L + 0.05, E + 0.07, -0.02, 0.32, band)
  m.face([s.f.at(0, 8.75, -D), s.f.at(3.55, 8.75, -D), s.f.at(3.55, 8.75, 0), s.f.at(0, 8.75, 0)], lid)
  plate(m, s.f, [[-0.34, 0.36, H], [s.L, 0.36, H], [s.L, -0.3, H + 0.62], [0.1, -0.3, H + 0.62]], tile, DIM, fine, 0.06) // prettier-ignore
  plate(m, f, [[0, 0.36, E + 0.02], [L + 0.34, 0.36, E - 0.24], [L - 0.1, -0.3, E + 0.5], [0, -0.3, E + 0.5]], tile, DIM, fine, 0.06) // prettier-ignore
  overhang(out, [a, spot(f, 6.72, 0)], Z + E + 0.05, 0.34, 0.1, DIM, fine, DIM, DIM)
  eaveEnds(out, f, 0, 6.72, E + 0.05, 0.34, 0.1, 0.07, DIM)
  if (fine) gutter(m, s.f, [[-0.36, 0.38, H + 0.02], [s.L, 0.38, H + 0.02]], DIM) // prettier-ignore
  // dormers: four windows to the west, three to the south
  const pane = windows({ w: 0.98, h: 0.92, frame: WHITE, e: 0.07, deep: 0.05, side: dark, sill: null }, fine),
    tall = windows({ w: 1.02, h: 1.22, frame: WHITE, e: 0.085, deep: 0.05, side: dark, sill: null }, fine)
  dormerBox(out, f, { u0: 1.2, u1: 6.55, v0: 10.35, v1: 11.95, eave: E, tan: 1.74, skin: dark, lid: DIM, list: [1.95, 3.2, 4.5, 5.8].map(u => pane(u, 10.82)), over: 0.12 }, fine) // prettier-ignore
  dormerBox(out, s.f, { u0: 3.65, u1: 7.8, v0: 9.95, v1: 11.72, eave: H + 0.05, tan: 1.76, skin: dark, lid: DIM, list: [4.45, 5.75, 7.05].map(u => tall(u, 10.18)), over: 0.1 }, fine) // prettier-ignore
  chimney(out, 206.9, 60.4, 70, 75.6, 0.85, 0.75, 0.05, clinker('#7a4a3c'), 0)
  if (!fine) return out
  // slots of glass in the door, its number, the pipe between the two houses
  for (let i = 0; i < 4; i++) s.f.block(m, 6.42, 1.15 + i * 0.42, 7.1, 1.32 + i * 0.42, -0.2, -0.17, { mat: 'plain', tint: '#33383b' })
  s.f.block(m, 6.05, 0.1, 7.4, 0.6, -0.02, 0.5, { mat: 'concrete', tint: '#8c8a84' })
  number(out, s.f, 5.9, 2.3, '24')
  pipe(out, f, 0.12, E - 0.1, 0.55, 0.4, GUTTER)
  foot(out, f, L, 0.5)
  foot(out, s.f, s.L, 0.5)
  return out
}

/** Scharnhorststraße 23: four storeys of flats under a flat roof, wide balconies of cream concrete round the corner. */
export function no23(fine: boolean) {
  const Z = 57.5,
    T = 14.9,
    wall = clinker('#83604f'),
    side = clinker('#674a3d'),
    rim: Paint = { mat: 'concrete', tint: '#a8a294' },
    a: V2 = [228.7, 99.3],
    b: V2 = [209.1, 89.9],
    c: V2 = [212.6, 82.6],
    edit = {
      ...BARE,
      style: 'house-plaster',
      wall,
      roof: { mat: 'roof-flat', tint: '#77767a' } as Paint,
      eave: 0.01,
      floors: 4,
      storey: 3.05,
      ground: 4.2,
      win: { frame: WHITE, w: 1.9, h: 1.45, sashes: 2, transom: 0, bars: [1, 1] as [number, number] },
    },
    out = closed({ ...PLAN.b257a }, edit, [[a, b]], fine), // prettier-ignore
    m = out.m,
    { f, L } = line(a, b, Z),
    w = line(b, c, Z),
    ledge: Paint = { mat: 'stone', tint: '#a9a79f' },
    o: Win = { w: 2.7, h: 1.5, sashes: [0.34, 0.33, 0.33], frame: WHITE, e: 0.075, deep: 0.15, side, sill: ledge, ledge: [0.05, 0.05, 0.03], shutter: '#c6c6c1' }, // prettier-ignore
    three = windows(o, fine),
    clear = windows({ ...o, room: 'dark', seed: 5 }, fine),
    two = windows({ ...o, w: 2.5, room: 'dark', seed: 7 }, fine),
    stair = windows({ ...o, w: 1.6, h: 0.66, sashes: [1], room: 'hall' }, fine),
    rows = [2.95, 6.0, 9.05, 12.1],
    door = gridAt({ w: 1.9, h: 2.2, cols: [[0.75, [[0, 'glass']]], [0, [[0, 'leaf']]]], frame: LIGHT, side, deep: 0.3, e: 0.08, room: 'hall' }, fine) // prettier-ignore
  out.put(closed({ ...PLAN.b9345 }, edit, [[a, b], [b, c]], fine), [0, 0, 0]) // prettier-ignore
  slanted(
    out,
    f,
    0,
    -0.6,
    L,
    T,
    wall,
    [
      ...rows.flatMap((v, k) => [
        (k % 2 ? clear : three)(2.75, v, k === 3 ? 0.55 : 0),
        (k % 2 ? three : clear)(7.55, v),
        two(13.6, v, k === 1 ? 0.5 : 0),
        (k ? clear : three)(18.95, v),
      ]),
      ...[3.45, 5.0, 6.5, 8.05, 9.55, 11.1, 12.6].map(v => stair(10.95, v)),
      door(10.0, 0.35),
    ],
    fine,
    0.25,
  )
  bump(out, f, 0, -0.6, L, T)
  // pale frames round the windows at the corner, and the strip under the edge of the roof
  for (const v of rows) {
    f.block(m, 17.45, v + 1.5, 20.45, v + 1.62, 0, 0.04, rim)
    f.block(m, 17.45, v - 0.14, 20.45, v, 0, 0.04, rim)
    for (const u of [17.45, 20.3]) f.block(m, u, v, u + 0.15, v + 1.5, 0, 0.04, rim)
  }
  f.block(m, 20.75, -0.4, L, 5.05, 0, 0.05, CONCRETE)
  f.block(m, -0.05, 14.5, L + 0.06, T + 0.06, -0.3, 0.06, rim)
  f.block(m, 9.75, 2.62, 12.15, 2.76, 0, 1.0, CONCRETE)

  // west: everything framed in concrete
  const pair = windows({ ...o, w: 1.5, sashes: [1], e: 0.09, side: LIGHT, sill: ledge }, fine),
    wide = gridAt({ w: 3.1, h: 2.2, cols: [[2.0, [[0, 'glass']]], [0, [[0, 'leaf']]]], frame: LIGHT, side, deep: 0.13, e: 0.085, room: 'home' }, fine), // prettier-ignore
    floors = [5.1, 8.15, 11.2]
  slanted(out, w.f, 0, -0.6, w.L, T, wall, [pair(3.25, 2.85), pair(5.3, 2.85), ...floors.map(v => wide(2.7, v + 0.15))], fine, 0.2)
  bump(out, w.f, 0, -0.6, w.L, T)
  for (const [u0, v0, u1, v1] of [
    [0.02, -0.4, 0.95, 5.05],
    [7.35, -0.4, w.L, 5.05],
    [0.95, 4.72, 7.35, 5.05],
    [0.95, 1.3, 7.35, 1.72],
  ])
    w.f.block(m, u0, v0, u1, v1, 0, 0.05, CONCRETE)
  w.f.block(m, -0.06, 14.5, w.L + 0.05, T + 0.06, -0.3, 0.06, rim)
  const cream: Paint = { mat: 'concrete', tint: '#c0b9a6' }
  for (const v of floors) {
    w.f.block(m, 0.1, v - 0.05, 8.05, v + 0.12, 0, 1.25, CONCRETE)
    // parapet in panels, with the joints between them
    w.f.block(m, 0.1, v, 8.05, v + 1.18, 1.15, 1.27, cream)
    for (const u of [0.1, 7.95]) w.f.block(m, u, v, u + 0.1, v + 1.18, 0, 1.2, cream)
    m.face([w.f.at(8.05, v, 1.15), w.f.at(0.1, v, 1.15), w.f.at(0.1, v + 1.18, 1.15), w.f.at(8.05, v + 1.18, 1.15)], cream)
    if (fine) for (const u of [2.1, 4.1, 6.1]) w.f.block(m, u - 0.008, v, u + 0.008, v + 1.18, 1.27, 1.272, DIM)
  }
  if (!fine) return out
  for (const u of [2.72, 6.55])
    tube(m, [w.f.at(u, 14.4, 1.34), w.f.at(u, 5.0, 1.34), w.f.at(u + (u < 4 ? -0.3 : 0.3), 4.75, 0.5), w.f.at(u + (u < 4 ? -1.9 : 0.6), 4.62, 0.12)], 0.05, 8, LIGHT) // prettier-ignore
  for (const u of [2.2, 7.1, 13.5, 18.2]) vent(m, f, u, 0.95, 0.95, 0.5, GUTTER)
  f.block(m, 9.8, -0.2, 12.1, 0.35, -0.02, 0.5, CONCRETE)
  number(out, f, 9.7, 2.1, '23')
  foot(out, f, L, 0.6)
  foot(out, w.f, w.L, 0.6)
  return out
}

/** Scharnhorststraße 21: brown brick, a dark strip of glass for the stairs, box dormers of slate. */
export function no21(fine: boolean) {
  const Z = 57.5,
    E = 10.1,
    wall = clinker('#7f5d4c'),
    side = clinker('#553a30'),
    a: V2 = [241.3, 106.0],
    b: V2 = [228.7, 99.3],
    { f, L } = line(a, b, Z),
    out = closed(
      { ...PLAN.batpG },
      {
        ...BARE,
        style: 'house-plaster',
        wall,
        roof: { mat: 'roof-tile', tint: '#5d463d' },
        eave: 0.01,
        floors: 3,
        storey: 2.95,
        win: { frame: WHITE, w: 1.45, h: 1.5, sashes: 2, transom: 0, bars: [1, 1] },
      },
      [[a, b]],
      fine,
    ),
    m = out.m,
    w = windows(sash(1.45, 1.55, side, { sashes: [0.5, 0.5], deep: 0.24, sill: clinker('#4a332b', true), ledge: [0.04, 0.07, 0.03], e: 0.06, seed: 81 }), fine), // prettier-ignore
    black: Paint = { mat: 'paint', tint: '#33353a' },
    strip = gridAt(
      { w: 1.5, h: 7.4, cols: [[0.85, [[0.5, 'solid'], [1.9, 'glass'], [0.9, 'solid'], [1.9, 'glass'], [0.9, 'solid'], [0, 'glass']]], [0, [[2.4, 'glass'], [0.9, 'solid'], [1.9, 'glass'], [0, 'glass']]]], frame: black, fill: { mat: 'paint', tint: '#26282b' }, side, deep: 0.12, room: 'hall' }, // prettier-ignore
      fine,
    ),
    door = gridAt(
      {
        w: 1.5,
        h: 2.1,
        cols: [
          [1.0, [[0, 'leaf']]],
          [0, [[0, 'glass']]],
        ],
        frame: black,
        side,
        deep: 0.35,
        room: 'hall',
      },
      fine,
    )
  slanted(out, f, 0, -0.6, L, E, wall, [...[1.85, 4.85, 7.75].flatMap(v => [2.23, 8.85, 11.85].map(u => w(u, v))), strip(4.65, 2.45), door(4.65, 0.2)], fine, 0.2) // prettier-ignore
  bump(out, f, 0, -0.6, L, E)
  const tile: Paint = { mat: 'roof-tile', tint: '#5d463d' }
  // as high as the tiles of the kit, so that its pale board at the eaves is covered
  plate(m, f, [[0, 0.34, E - 0.09], [L + 0.05, 0.34, E - 0.09], [L + 0.05, -0.15, E + 0.415], [0, -0.15, E + 0.415]], tile, DIM, fine, 0.06) // prettier-ignore
  overhang(out, [a, b], Z + E + 0.05, 0.34, 0.75, DIM, fine, DIM, DIM)
  eaveEnds(out, f, 0, L, E + 0.05, 0.34, 0.75, 0.14, DIM)
  for (const [u0, u1] of [
    [1.2, 3.2],
    [9.2, 11.1],
    [11.9, 13.8],
  ]) {
    const pane = windows({ w: 0.75, h: 0.85, frame: WHITE, e: 0.06, deep: 0.05, side: SLATE, sill: null }, fine)
    dormerBox(out, f, { u0, u1, v0: 10.75, v1: 12.2, eave: E, tan: 1.03, skin: SLATE, lid: TAR, list: [0.27, 0.73].map(x => pane(u0 + (u1 - u0) * x, 11.1)), over: 0.22 }, fine) // prettier-ignore
  }
  f.block(m, 4.35, 2.3, 6.5, 2.42, 0, 0.75, black)
  const [x, y] = spot(f, 7.2, -4.2)
  chimney(out, x, y, 70.5, 74.4, 1.1, 0.7, Math.atan2(f.t[1], f.t[0]), clinker('#8a5440'), 0)
  if (!fine) return out
  f.block(m, 4.4, -0.3, 6.4, 0.2, -0.02, 0.4, { mat: 'concrete', tint: '#8c8a84' })
  for (const u of [0.15, L - 0.15]) pipe(out, f, u, E - 0.35, 0.15, 0.4, { mat: 'paint', tint: '#5a4038' })
  for (const u of [2.2, 8.8, 11.8]) vent(m, f, u, 0.55, 0.8, 0.45, GUTTER)
  number(out, f, 6.45, 1.9, '21')
  foot(out, f, L, 0.5)
  return out
}
