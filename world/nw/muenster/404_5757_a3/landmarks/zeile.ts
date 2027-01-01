// The plastered row on the north side of Hüfferstraße: no. 40 (white, a field of glass blocks over its door), nos. 42 and 44 (grey rough
// plaster, two wide window bands between pillars in the west) and nos. 50 to 56 (a cream corner house with a balcony on its bay, then grey
// plaster with the scars of old ivy). Dark tiles and long flat dormers on all of them.
//
// MEASURED: outlines and ridges in the survey; windows, dormers and flues on fronts laid flat from seven places of the walk of January 2022
// (about 15 cm, west of no. 52 about 40 cm); chimneys and the depth of the dormers on the aerial picture. GUESSED: what hides behind hedges
// and cars (most doors, cellar windows, the western windows of no. 56) and all backs.
import { Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2 } from '../../../../../kit/mesh.ts'
import {
  BARE,
  body,
  bond,
  box2,
  bump,
  chimney,
  clinker,
  dormerLean,
  foot,
  gridAt,
  house,
  line,
  number,
  overhang,
  pipe,
  rect,
  roofWindow,
  saddle,
  skin,
  tubeAt,
  windows,
  type P3,
  type Win,
} from './fronts.ts'
import { shift, spot, surround } from './plain.ts'
import { facet } from './stuck.ts'

/** The street's own measures, as in the notes: s north of it, t along it, 0 at the mouth of Hittorfstraße. */
const on = (s: number, t: number): V2 => [187.74 - 0.5263 * s + 0.8503 * t, 250 + 0.8503 * s + 0.5263 * t]
const FRAME = '#e3e4e0',
  GUTTER: Paint = { mat: 'metal', tint: '#6f6d68' },
  SOFFIT: Paint = { mat: 'paint', tint: '#5d5750' },
  STEEL: Paint = { mat: 'metal', tint: '#a8aaa8' },
  CHIMNEY = clinker('#55463e')
type Dormer = { u0: number; u1: number; at: readonly number[]; win: Win; sill: number }
const pane = (w: number, h: number, more: Partial<Win> = {}): Win => ({
  w,
  h,
  frame: FRAME,
  e: 0.085,
  deep: 0.16,
  side: { mat: 'plaster', tint: '#c9c7be' },
  ...more,
})

/** A house under a roof along the street. All heights are above `z`, d is counted from the front. */
function row(
  o: {
    id: string
    z: number
    from: number
    to: number
    s: number
    deep: number
    eave: number
    ridge: number
    at: number
    wall: Paint
    roof: Paint
    /** Where the ridge ends if the right end is hipped. */ hip?: number
    /** Free ends the kit may build. */ ends: readonly ('left' | 'right')[]
    floors?: number
  },
  fine: boolean,
) {
  const { z, eave, ridge, deep, at, hip } = o,
    { f, L } = line(on(o.s, o.from), on(o.s, o.to), z),
    q = (u: number, d: number, v: number): P3 => [u, d, v],
    planes: P3[][] = hip
      ? [
          [q(0, 0, eave), q(L, 0, eave), q(hip, -at, ridge), q(0, -at, ridge)],
          [q(L, 0, eave), q(L, -deep, eave), q(hip, -at, ridge)],
          [q(L, -deep, eave), q(0, -deep, eave), q(0, -at, ridge), q(hip, -at, ridge)],
        ]
      : saddle(0, L, 0, -deep, eave, ridge, -at),
    shut: [V2, V2][] = [[spot(f, 0, 0), spot(f, L, 0)]]
  if (!o.ends.includes('left')) shut.push([spot(f, 0, -deep), spot(f, 0, 0)])
  if (!o.ends.includes('right')) shut.push([spot(f, L, 0), spot(f, L, -deep)])
  const out = house(
    body(o.id, f, box2(0, -deep, L, 0), planes),
    {
      ...BARE,
      style: 'house-plaster',
      wall: o.wall,
      roof: o.roof,
      eave: 0.02,
      verge: 0.14,
      floors: o.floors ?? 2,
      bay: 3,
      win: { frame: FRAME, w: 1.25, h: 1.4, sashes: 2, transom: 0, deep: 0.12 },
    },
    shut,
    fine,
  )
  return { out, f, L, u: (t: number) => t - o.from, v: (h: number) => h - z, tan: (ridge - eave) / at }
}
type Row = ReturnType<typeof row>
/** The long flat dormers: a low roof of the same tiles that runs into the slope. */
function dormers(
  r: Row,
  eave: number,
  v0: number,
  v1: number,
  rise: number,
  front: Paint,
  cheek: Paint,
  tile: Paint,
  list: readonly Dormer[],
  fine: boolean,
) {
  for (const d of list) {
    const w = windows({ ...d.win, deep: 0.05, side: { mat: 'paint', tint: FRAME }, sill: GUTTER, ledge: [0.03, 0.03, 0.02] }, fine)
    dormerLean(
      r.out,
      r.f,
      { at: 0, eave, tan: r.tan },
      {
        u0: d.u0,
        u1: d.u1,
        v0,
        v1,
        rise,
        front,
        cheek,
        tile,
        soffit: SOFFIT,
        over: 0.2,
        list: d.at.map(u => w(u, d.sill)),
        gutter: GUTTER,
      },
      fine,
    )
  }
}
const stack = (r: Row, u: number, d: number, v0: number, v1: number, w: number, deep: number, p: Paint = CHIMNEY) => {
  const [x, y] = spot(r.f, u, d)
  chimney(r.out, x, y, r.f.o[2] + v0, r.f.o[2] + v1, w, deep, Math.atan2(r.f.t[1], r.f.t[0]), p, 1)
}

// ---- no. 40: smooth white plaster, every window another size
function no40(fine: boolean) {
  const Z = 60.37,
    WALL: Paint = { mat: 'plaster', tint: '#cfcdc4' },
    TILE: Paint = { mat: 'roof-tile', tint: '#35312e' },
    EDGE: Paint = { mat: 'plaster', tint: '#dddcd6' },
    SILL: Paint = { mat: 'brick', tint: '#6b4b40' },
    E = 67.3 - Z,
    r = row(
      {
        id: 'n40',
        z: Z,
        from: -40.5,
        to: -21.4,
        s: -118.5,
        deep: 11.2,
        eave: E,
        ridge: 73.9 - Z,
        at: 5.6,
        wall: WALL,
        roof: TILE,
        hip: 14.1,
        ends: ['right'],
      },
      fine,
    ),
    { out, f, L, u, v } = r,
    m = out.m,
    W = (w: number, h: number, sashes: readonly number[] = [1]) =>
      windows(pane(w, h, { sashes, side: EDGE, sill: SILL, ledge: [0.03, 0.05, 0.02], shutter: '#c7c6bf' }), fine),
    wide = W(2.45, 1.6, [0.5, 0.5]),
    tall = W(1, 1.42),
    shop = W(2.5, 1.55, [0.5, 0.5]),
    door = { u: u(-32.1), v: v(60.95), w: 2.05, h: 2.45 },
    list = [
      wide(u(-38.2), v(65.05), 1),
      tall(u(-35.6), v(65.25), 0.6),
      tall(u(-33.55), v(65.25), 0.2),
      tall(u(-28.45), v(65.3)),
      tall(u(-26.45), v(65.3)),
      shop(u(-23.7), v(65.2)),
      wide(u(-38.2), v(62.3), 0.4),
      tall(u(-35.5), v(62.4)),
      tall(u(-33.45), v(62.4)),
      tall(u(-28.45), v(62.5)),
      tall(u(-26.35), v(62.5)),
      shop(u(-23.65), v(62.45)),
      gridAt(
        {
          w: door.w,
          h: door.h,
          cols: [
            [0.45, [[0, 'glass']]],
            [1, [[0, 'leaf']]],
            [0, [[1.1, 'solid'], [0, 'glass']]], // prettier-ignore
          ],
          frame: { mat: 'paint', tint: FRAME },
          door: { mat: 'paint', tint: '#d9dad5' },
          fill: { mat: 'paint', tint: '#cfd0ca' },
          deep: 0.5,
          side: EDGE,
          sill: null,
        },
        fine,
      )(door.u, door.v),
    ]
  skin(out, f, rect(0, -0.5, L, E), WALL, list, fine, 0, 0.35)
  bump(out, f, 0, -0.5, L, E)
  // the stairs have a wall of glass blocks in a white frame
  const G = u(-32.02)
  f.block(m, G, v(63.75), G + 1.85, v(66.65), 0, 0.012, { mat: 'metal', tint: '#737a70' })
  surround(m, f, G, v(63.75), G + 1.85, v(66.65), 0.08, 0.05, EDGE)
  if (fine) {
    for (const h of list.slice(0, 12)) {
      const i = list.indexOf(h) % 6,
        [a, b] = i === 0 ? [2.45, 1.6] : i === 5 ? [2.5, 1.55] : [1, 1.42]
      surround(m, f, h.u - a / 2, h.v, h.u + a / 2, h.v + b, 0.07, 0.02, EDGE, 0)
    }
    for (let i = 1; i < 10; i++)
      f.block(m, G + i * 0.185 - 0.011, v(63.75), G + i * 0.185 + 0.011, v(66.65), 0, 0.022, { mat: 'concrete', tint: '#a9aca1' })
    for (let i = 1; i < 15; i++) f.block(m, G, v(63.75) + i * 0.193 - 0.011, G + 1.85, v(63.75) + i * 0.193 + 0.011, 0, 0.022)
    // some of the glass blocks are coloured
    for (const [a, b, tint] of [
      [1, 11, '#a98f35'],
      [5, 7, '#8a4b3d'],
      [8, 12, '#5f8a3c'],
      [7, 4, '#a98f35'],
      [3, 1, '#4d7d45'],
    ] as const)
      f.block(m, G + a * 0.185 + 0.02, v(63.75) + b * 0.193 + 0.02, G + (a + 1) * 0.185 - 0.01, v(63.75) + (b + 1) * 0.193, 0, 0.018, {
        mat: 'paint',
        tint,
      })
    number(out, f, u(-32.45), v(63.3), '40')
    f.block(m, u(-32.2), v(63.0), u(-32.08), v(63.25), 0, 0.03, { mat: 'paint', tint: '#3c4c86' })
    foot(out, f, L, 0.6)
    pipe(out, f, 0.1, E - 0.1, 0, 0.32, GUTTER)
    pipe(out, f, L - 0.3, E - 0.1, 0, 0.32, GUTTER)
    f.block(m, door.u - 0.25, door.v - 0.9, door.u + door.w + 0.25, door.v, 0, 0.95, { mat: 'concrete', tint: '#8d8a82' })
  }
  f.block(out.hit, door.u - 0.25, door.v - 0.9, door.u + door.w + 0.25, door.v, 0, 0.95, 'plain')
  overhang(out, [spot(f, 0, 0), spot(f, L, 0), spot(f, L, -3.2)], Z + E, 0.38, 0.5, SOFFIT, fine, SOFFIT, GUTTER)
  const SHINGLE: Paint = { mat: 'roof-slate', tint: '#8b806b' }
  dormers(r, E, v(68.2), v(69.75), 0.29, SHINGLE, { mat: 'roof-slate', tint: '#5b554c' }, TILE, [
    { u0: u(-39.4), u1: u(-32.5), at: [-38.6, -36.85, -35.05, -33.25].map(u), win: pane(0.82, 1.1), sill: v(68.36) },
    { u0: u(-29), u1: u(-24.2), at: [-28.15, -26.55, -24.9].map(u), win: pane(0.82, 1.1), sill: v(68.36) },
  ], fine) // prettier-ignore
  stack(r, u(-34.5), -4.6, v(71.5), v(74.9), 0.85, 0.65)
  stack(r, u(-29), -4.5, v(71.2), v(75.3), 1.2, 0.9)
  if (fine) {
    roofWindow(out, f, u(-30.7), 1.3, E, r.tan, 0.45, 0.55)
    tubeAt(out, f, [[u(-27), v(71.4), -3.1], [u(-27), v(72.9), -3.1]], 0.09, '#8b8880', 8) // prettier-ignore
  }
  return out
}

// ---- nos. 42 and 44: one house with one door
function no42(fine: boolean) {
  const Z = 60.37,
    WALL: Paint = { mat: 'plaster', tint: '#6f6b60' },
    TILE: Paint = { mat: 'roof-tile', tint: '#34302c' },
    EDGE: Paint = { mat: 'plaster', tint: '#c9c7bd' },
    E = 67.4 - Z,
    r = row(
      {
        id: 'n42',
        z: Z,
        from: -58.7,
        to: -40.5,
        s: -118.5,
        deep: 10.1,
        eave: E,
        ridge: 74 - Z,
        at: 5.1,
        wall: WALL,
        roof: TILE,
        ends: ['left'],
      },
      fine,
    ),
    { out, f, L, u, v } = r,
    m = out.m,
    N = u(-54.4),
    D = 0.8,
    tall = windows(pane(1.05, 1.55, { sashes: [0.5, 0.5], bars: [1, 2], side: EDGE, sill: EDGE, ledge: [0.04, 0.05, 0.03] }), fine),
    small = windows(pane(1.05, 0.58, { sashes: [1], bars: [3, 1], side: EDGE, sill: EDGE }), fine),
    door = { u: u(-49.85), v: v(60.95), w: 1.1, h: 2.25 },
    list = [
      ...[-52.2, -49.9, -47.6, -45.25, -42.9].map(t => tall(u(t), v(65.35))),
      ...[-52.2, -45.25, -42.9].map(t => tall(u(t), v(62.62))),
      small(u(-48.75), v(63.6)),
      gridAt(
        {
          w: door.w,
          h: door.h,
          cols: [[0, [[0, 'leaf']]]],
          frame: { mat: 'wood', tint: '#5b3526' },
          door: { mat: 'wood', tint: '#5b3526' },
          deep: 0.25,
          side: EDGE,
          sill: null,
        },
        fine,
      )(door.u, door.v),
    ]
  skin(out, f, rect(N, -0.5, L, E), WALL, list, fine, 0, 0.7)
  bump(out, f, N, -0.5, L, E)
  // the wide bands stand between two pillars, a little in front of the house
  const g = shift(f, D),
    band = windows(
      pane(3.3, 1.65, { sashes: [0.25, 0.25, 0.25, 0.25], side: EDGE, sill: EDGE, ledge: [0.06, 0.06, 0.12], deep: 0.22 }),
      fine,
    ),
    bands = [band(N / 2 - 0.05, v(65.45)), band(N / 2 - 0.05, v(62.85))]
  skin(out, g, rect(0, -0.5, N, E - 0.1), WALL, bands, fine, 0, 0.5)
  bump(out, g, 0, -0.5, N, E - 0.1)
  for (const a of [0, N - 0.3]) g.block(m, a, -0.5, a + 0.3, E - 0.1, 0, 0.16, { mat: 'plaster', tint: '#7f7a6e' })
  for (const a of [0, N - 0.3]) g.block(m, a, E - 0.6, a + 0.3, E - 0.1, 0.16, 0.34, { mat: 'plaster', tint: '#7f7a6e' })
  for (const s of [facet(f, [0, 0], [0, D]), facet(f, [N, D], [N, 0])]) {
    skin(out, s.f, rect(0, -0.5, s.L, E - 0.1), WALL, [], fine, 0, 0.4)
    bump(out, s.f, 0, -0.5, s.L, E - 0.1)
  }
  // its roof is the big one drawn forward, a little flatter
  const a = 1.25,
    b = -1.1,
    low = E - 0.12,
    top = E - b * r.tan + 0.05,
    at = (x: number, d: number, h: number) => f.at(x, h, d)
  m.face([at(-0.14, a, low), at(N + 0.2, a, low), at(N + 0.2, b, top), at(-0.14, b, top)], TILE)
  m.face([at(N + 0.2, a, low), at(N + 0.2, a, low - 0.14), at(N + 0.2, b, top - 0.2), at(N + 0.2, b, top)], SOFFIT)
  m.face([at(-0.14, a, low - 0.14), at(-0.14, a, low), at(-0.14, b, top), at(-0.14, b, top - 0.2)], SOFFIT)
  m.face([at(-0.14, a, low - 0.14), at(N + 0.2, a, low - 0.14), at(N + 0.2, a, low), at(-0.14, a, low)], GUTTER)
  m.face([at(-0.14, D, low - 0.14), at(N + 0.2, D, low - 0.14), at(N + 0.2, a, low - 0.14), at(-0.14, a, low - 0.14)], SOFFIT)
  overhang(out, [spot(f, N + 0.2, 0), spot(f, L, 0)], Z + E, 0.4, 0.5, SOFFIT, fine, SOFFIT, GUTTER)
  if (fine) {
    // white edges round the windows, a flat roof over the door
    for (const h of list.slice(0, 8)) surround(m, f, h.u - 0.525, h.v, h.u + 0.525, h.v + 1.55, 0.05, 0.015, EDGE, 0)
    for (const h of bands) surround(m, g, h.u - 1.65, h.v, h.u + 1.65, h.v + 1.65, 0.06, 0.015, EDGE, 0)
    foot(out, f, L, 0.7)
    pipe(out, f, N + 0.3, E - 0.1, 0, 0.32, GUTTER)
    f.block(m, door.u - 0.3, door.v - 0.9, door.u + 1.6, door.v, 0, 1, { mat: 'concrete', tint: '#85827a' })
  }
  f.block(m, u(-50.3), v(63.36), u(-47.8), v(63.46), 0, 1, { mat: 'concrete', tint: '#6d685e' })
  f.block(out.hit, door.u - 0.3, door.v - 0.9, door.u + 1.6, door.v, 0, 1, 'plain')
  const LEAD: Paint = { mat: 'paint', tint: '#4f514c' }
  dormers(r, E, v(68.5), v(69.8), 0.46, LEAD, LEAD, TILE, [
    { u0: u(-53.4), u1: u(-50), at: [-52.6, -51.65, -50.7].map(u), win: pane(0.74, 0.9, { sashes: [0.5, 0.5], bars: [1, 2], e: 0.05 }), sill: v(68.6) },
    { u0: u(-47.1), u1: u(-42.7), at: [-46.4, -45.35, -44.3, -43.25].map(u), win: pane(0.74, 0.9, { sashes: [0.5, 0.5], bars: [1, 2], e: 0.05 }), sill: v(68.6) },
  ], fine) // prettier-ignore
  stack(r, u(-41.1), -4.9, v(73), v(74.75), 1.15, 0.6)
  stack(r, u(-45.5), -5, v(73), v(74.8), 0.6, 0.6)
  stack(r, u(-53.9), -5, v(73), v(74.9), 0.65, 0.6)
  // this roof stands a little above that of no. 40
  m.face([at(L, 0, E - 0.4), at(L, -5.1, 73.1 - Z), at(L, -5.1, 74 - Z), at(L, 0, E)], TILE)
  if (fine) for (const t of [-53.1, -43.3]) roofWindow(out, f, u(t), 3, E, r.tan, 0.5, 0.6)
  return out
}

// ---- nos. 50 to 56: one long roof from Paul-Wulf-Weg to the long house
function no50(fine: boolean) {
  const Z = 60.9,
    GREY: Paint = { mat: 'plaster', tint: '#736c5f' },
    CREAM: Paint = { mat: 'plaster', tint: '#c8c4b6' },
    SIDE: Paint = { mat: 'plaster', tint: '#a5a296' },
    TILE: Paint = { mat: 'roof-tile', tint: '#3f3833' },
    E = 69.3 - Z,
    R = 74.9 - Z,
    r = row(
      {
        id: 'n50',
        z: Z,
        from: -193.2,
        to: -161.5,
        s: -118.85,
        deep: 11.25,
        eave: E,
        ridge: R,
        at: 5.6,
        wall: GREY,
        roof: TILE,
        ends: ['left'],
      },
      fine,
    ),
    { out, f, L, u, v } = r,
    m = out.m,
    C = u(-169.4),
    EDGE: Paint = { mat: 'plaster', tint: '#a79f8d' },
    W = (w: number, h: number, sashes: readonly number[], side = EDGE) =>
      windows(pane(w, h, { sashes, side, sill: side, ledge: [0.04, 0.05, 0.03] }), fine),
    three = W(2.35, 1.45, [0.28, 0.44, 0.28]),
    two = W(1.5, 1.3, [0.5, 0.5]),
    stair = W(1.4, 0.95, [0.5, 0.5]),
    one = W(0.9, 1.3, [1]),
    group = W(2.2, 1.18, [0.27, 0.46, 0.27]),
    grey = [
      ...[-171.15, -181.3, -185.4].map(t => two(u(t), v(67.08))),
      ...[-174.85, -177.75].map(t => stair(u(t), v(67.4))),
      ...[-189, -191].map(t => one(u(t), v(67.08))),
      ...[-171, -181.05, -185.1].map(t => three(u(t), v(64.05))),
      ...[-174.75, -177.65].map(t => group(u(t), v(64.45))),
      two(u(-190), v(64.15)),
    ]
  skin(out, f, rect(0, -0.5, C, E), GREY, grey, fine, 0, 1)
  bump(out, f, 0, -0.5, C, E)
  // old ivy has left darker and paler clouds on the plaster
  const cream = [
    windows(pane(1.25, 1.3, { sashes: [0.5, 0.5], side: CREAM, sill: EDGE }), fine)(u(-167.55), v(67.1)),
    windows(pane(1.5, 2.35, { sashes: [0.5, 0.5], side: CREAM, sill: null }), fine)(u(-163.5), v(66.03)),
    windows(pane(1.3, 1.45, { sashes: [1], side: CREAM, sill: EDGE }), fine)(u(-167.7), v(64.05)),
  ]
  skin(out, f, rect(C, -0.5, L, E), CREAM, cream, fine, 0, 0.4)
  bump(out, f, C, -0.5, L, E)
  // the bay with its row of windows, and the balcony on it
  const B0 = u(-165.4),
    B1 = u(-161.7),
    D = 1.12,
    g = shift(f, D),
    bay = windows(
      pane(3.3, 1.5, {
        sashes: [0.18, 0.18, 0.18, 0.18, 0.28],
        side: CREAM,
        sill: { mat: 'plaster', tint: '#d9d5c4' },
        ledge: [0.04, 0.05, 0.03],
        deep: 0.1,
      }),
      fine,
    )
  skin(out, g, rect(B0, -0.5, B1, v(65.85)), CREAM, [bay((B0 + B1) / 2, v(64))], fine, 0, 0.4)
  bump(out, g, B0, -0.5, B1, v(65.85))
  for (const s of [facet(f, [B0, 0], [B0, D]), facet(f, [B1, D], [B1, 0])]) {
    skin(out, s.f, rect(0, -0.5, s.L, v(65.85)), CREAM, [], fine, 0, 0.4)
    bump(out, s.f, 0, -0.5, s.L, v(65.85))
  }
  f.block(m, B0 - 0.45, v(65.85), B1 + 0.3, v(66), 0, D + 0.25, { mat: 'concrete', tint: '#8c877b' })
  const RAIL = '#8f8d86',
    [l, e, d] = [B0 - 0.4, B1 + 0.25, D + 0.18]
  if (fine) {
    for (const h of [66.2, 66.42, 66.64, 66.86, 67.08])
      tubeAt(out, f, [[l, v(h), 0], [l, v(h), d], [e, v(h), d], [e, v(h), 0]], h > 67 ? 0.025 : 0.013, RAIL, 5) // prettier-ignore
    for (const x of [l, (l + e) / 2, e]) tubeAt(out, f, [[x, v(65.95), d], [x, v(67.08), d]], 0.022, RAIL, 5) // prettier-ignore
  } else f.block(m, l, v(66), e, v(67.08), d - 0.02, d, { mat: 'paint', tint: RAIL })
  // the double windows in the middle have a common ledge above and below
  const M0 = u(-178.95),
    M1 = u(-173.45)
  f.block(m, M0, v(65.7), M1, v(65.82), 0, 0.5, { mat: 'concrete', tint: '#77705f' })
  f.block(m, M0, v(64.22), M1, v(64.38), 0, 0.22, { mat: 'concrete', tint: '#8a8270' })
  overhang(out, [spot(f, 0, 0), spot(f, L, 0)], Z + E, 0.36, 0.5, SOFFIT, fine, SOFFIT, GUTTER)
  if (fine) {
    foot(out, f, L, 0.7)
    for (const t of [-169.6, -183.4]) pipe(out, f, u(t), E - 0.1, 0, 0.3, GUTTER)
  }

  // ---- the gable to Paul-Wulf-Weg
  const s = facet(f, [L, 0], [L, -11.25]),
    at = (x: number) => x + 118.85,
    WIN = (w: number, h: number, n: readonly number[]) => windows(pane(w, h, { sashes: n, side: SIDE, sill: EDGE }), fine),
    attic = WIN(0.95, 1.2, [0.5, 0.5]),
    gable = [
      attic(at(-115.05), v(70.05)),
      attic(at(-112.2), v(70.1)),
      WIN(0.95, 1.3, [0.5, 0.5])(at(-114), v(67.3)),
      WIN(0.5, 1.4, [1])(at(-109), v(64.45)),
    ]
  skin(out, s.f, [[0, -0.5], [s.L, -0.5], [s.L, E], [5.6, R], [0, E]], SIDE, gable, fine, 0, 0.5) // prettier-ignore
  bump(out, s.f, 0, -0.5, s.L, E)
  const p0 = at(-115.5),
    p1 = at(-112.1),
    front = shift(s.f, 0.5)
  skin(out, front, rect(p0, -0.5, p1, v(66.15)), SIDE, [WIN(1.55, 1.25, [0.4, 0.6])(at(-113.55), v(64.4))], fine, 0, 0.4)
  for (const k of [facet(s.f, [p0, 0], [p0, 0.5]), facet(s.f, [p1, 0.5], [p1, 0])])
    skin(out, k.f, rect(0, -0.5, k.L, v(66.15)), SIDE, [], fine, 0, 0.3)
  bump(out, front, p0, -0.5, p1, v(66.15))
  s.f.block(m, p0 - 0.1, v(66.15), p1 + 0.1, v(66.3), 0, 0.68, { mat: 'metal', tint: '#77756d' })
  if (fine) foot(out, s.f, s.L, 0.6)

  // ---- on the roof
  const DARK: Paint = { mat: 'paint', tint: '#45443f' },
    PALE: Paint = { mat: 'roof-slate', tint: '#8f9492' },
    LID: Paint = { mat: 'metal', tint: '#4d4c48' },
    w = pane(1.05, 0.98, { sashes: [0.5, 0.5], e: 0.07 })
  dormers(r, E, v(69.95), v(71.25), 0.24, DARK, DARK, LID, [
    { u0: u(-190.5), u1: u(-184.7), at: [-188.9, -186.1].map(u), win: pane(1.35, 1, { sashes: [0.5, 0.5], e: 0.07 }), sill: v(70.1) },
    { u0: u(-181.4), u1: u(-177.8), at: [-180.25, -178.95].map(u), win: w, sill: v(70.1) },
    { u0: u(-175.6), u1: u(-172), at: [-174.45, -173.15].map(u), win: w, sill: v(70.1) },
  ], fine) // prettier-ignore
  dormers(r, E, v(69.95), v(71.3), 0.24, PALE, DARK, LID, [
    { u0: u(-169.3), u1: u(-165.8), at: [u(-167.5)], win: pane(1.6, 1.05, { sashes: [0.5, 0.5], e: 0.08 }), sill: v(70.1) },
  ], fine) // prettier-ignore
  for (const t of [-179.4, -174]) {
    f.block(m, u(t) - 0.17, v(69.35), u(t) + 0.17, v(71.7), -0.35, -0.01, STEEL)
    f.block(m, u(t) - 0.24, v(71.7), u(t) + 0.24, v(71.76), -0.42, 0.06, STEEL)
  }
  stack(r, u(-189.9), -7.4, v(72.4), v(75.6), 1.25, 0.8, clinker('#8a8070'))
  stack(r, u(-176.6), -7.1, v(72.6), v(75.7), 1.2, 1.25, clinker('#8a8070'))
  return out
}

/** All three, in the block's metres and heights above sea level. */
export const zeile = (fine: boolean) => bond(new Part().put(no40(fine), [0, 0, 0]).put(no42(fine), [0, 0, 0]).put(no50(fine), [0, 0, 0]))
