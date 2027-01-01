// Hittorfstraße 46, 46a and 52. 46 and 46a are two long clinker houses in a garden, under slate roofs that swing out over the wall: grooved
// corners, white windows with narrow panes, shutters, pointed dormers. 52 is a plain block of flats of the 1950s.
//
// MEASURED: outlines, ridge and eaves from the survey and the surface model, chimneys and dormers from the aerial photo; the axes of the
// windows on two photos of 2019, laid flat to scale: nine axes, the door in the middle one, about 15 cm.
import type { Paint, V2 } from '../../../../../kit/mesh.ts'
import type { Face } from '../../../../../kit/shapes.ts'
import type { Part } from '../../../../../kit/landmark.ts'
import {
  bar,
  BARE,
  body,
  box2,
  bump,
  chimney,
  clinker,
  foot,
  gap,
  house,
  leaf,
  line,
  number,
  odd,
  overhang,
  pipe,
  plate,
  railing,
  rect,
  roofOver,
  shutters,
  skin,
  soldier,
  windows,
} from './fronts.ts'
import { box, entrance, open, shift, spot, steps } from './plain.ts'
import { facet, trim } from './stuck.ts'

const WHITE = '#e4e4df',
  PAINT: Paint = { mat: 'paint', tint: '#dededa' },
  COPPER: Paint = { mat: 'metal', tint: '#61706a' },
  SLATE: Paint = { mat: 'roof-slate', tint: '#54515a' },
  CHEEK: Paint = { mat: 'roof-slate', tint: '#3f3e45' },
  EARTH: Paint = { mat: 'wood', tint: '#41352f' }

/** Corners with a groove every sixth row. */
function grooves(out: Part, f: Face, u0: number, u1: number, v1: number, p: Paint, fine: boolean) {
  if (fine) for (let v = 0.3; v + 0.42 < v1; v += 0.52) f.block(out.m, u0, v, u1, v + 0.42, 0, 0.035, p)
}

/** A pointed dormer hung with slate. d is the depth of its front behind the eaves, v its sill. */
function dormer(
  out: Part,
  f: Face,
  u: number,
  d: number,
  v: number,
  w: number,
  h: number,
  top: number,
  back: (v: number) => number,
  fine: boolean,
  glass: number,
  tall: number,
) {
  const m = out.m,
    r = w / 2,
    g = shift(f, d)
  skin(
    out,
    g,
    [
      [u - r, v],
      [u + r, v],
      [u + r, v + h],
      [u, v + top],
      [u - r, v + h],
    ],
    CHEEK,
    [
      windows({ w: glass, h: tall, sashes: [0.5, 0.5], bars: [1, 3], frame: WHITE, e: 0.05, deep: 0.04, side: PAINT, sill: PAINT }, fine)(
        u,
        v + 0.1,
      ),
    ],
    fine,
    0,
    0,
  )
  for (const s of [-1, 1]) {
    const e = u + s * r,
      o = u + s * (r + 0.2),
      y = v + h - (0.2 * (top - h)) / r,
      c = [f.at(e, v, d), f.at(e, v + h, d), f.at(e, v + h, back(v + h)), f.at(e, v, Math.min(d - 0.05, back(v)))]
    m.face(s < 0 ? c : c.reverse(), CHEEK)
    const q = [
      [o, d + 0.16, y],
      [u, d + 0.16, v + top + 0.04],
      [u, back(v + top) - 0.15, v + top + 0.04],
      [o, back(y) - 0.15, y],
    ] as [number, number, number][]
    plate(m, f, s > 0 ? [...q].reverse() : q, SLATE, CHEEK, fine, 0.07)
  }
}

/** A chimney in a coat of slate under a broad lid. */
function stack(out: Part, f: Face, u: number, d: number, v0: number, v1: number) {
  box(out.m, f, u - 0.62, u + 0.62, d - 0.42, d + 0.42, v0, v1, CHEEK, { mat: 'concrete', tint: '#6f6a66' }, 0.16)
}

export function no46(fine: boolean) {
  // the long side, seen from the lawn in the north-west
  const Z = 62.05,
    { f, L } = line([121.43, 195.92], [92.8, 177.4], Z),
    D = 11.3,
    BRICK = clinker('#5a4742'),
    ROW = '#493934',
    E = 6.62,
    K = 7.55,
    TOP = 14.25,
    T = (TOP - K) / (D / 2 - 1.05),
    back = (v: number) => (v < K ? (-(v - E) * 1.05) / (K - E) : -1.05 - (v - K) / T),
    levels = [
      { v: E, in: [0, 0, 0, 0] as const },
      { v: K, in: [1.05, 1.05, 1.05, 1.05] as const },
    ],
    out = house(
      body('h46', f, box2(0, 0, L, -D), roofOver([0, L, 0, -D], levels, { from: 5.1, to: L - 5.1, d: -D / 2, v: TOP })),
      {
        ...BARE,
        style: 'house-brick',
        wall: BRICK,
        roof: SLATE,
        eave: 0.02,
        verge: 0,
        floors: 2,
        lift: 1.5,
        ground: 2.9,
        storey: 3,
        win: { frame: WHITE, w: 1.15, h: 1.5, sashes: 2, transom: 0, bars: [1, 3] },
      },
      [open(f, 0, L, 0), [spot(f, L, 0), spot(f, L, -D)]],
      fine,
    ),
    m = out.m,
    W = { frame: WHITE, e: 0.06, side: BRICK, sill: PAINT, ledge: [0.05, 0.05, 0.05] as [number, number, number] },
    up = windows({ ...W, w: 1.16, h: 1.44, sashes: [0.5, 0.5], bars: [1, 4], deep: 0.06 }, fine),
    low = windows({ ...W, w: 1.16, h: 1.74, sashes: [0.5, 0.5], light: 0.5, bars: [1, 2], lights: [1, 2], deep: 0.08 }, fine),
    cell = windows({ ...W, w: 0.7, h: 0.34, deep: 0.1, room: 'dark' }, fine),
    US = [5.8, 8.4, 11, 13.6, 20.5, 23.1, 25.7, 28.3],
    c = L / 2,
    DOOR = [c - 0.72, 0.15, c + 0.72, 3.3] as const,
    holes = [...[...US, c].map(u => up(u, 4.62)), ...US.map(u => low(u, 1.68)), ...US.map(u => cell(u, 0.35)), gap(...DOOR)]
  skin(out, f, rect(0, -0.5, L, E), BRICK, holes, fine, 0, 0.3)
  bump(out, f, 0, -0.5, L, E)
  const pale = leaf(0.62, 1.8, { mat: 'paint', tint: '#d3cfc2' }, fine, 0),
    dull = leaf(0.62, 1.8, { mat: 'paint', tint: '#6f675c' }, fine, 0)
  for (const u of US) shutters(out, f, u - 0.58, u + 0.58, 1.64, u < c ? dull : pale, 0.62, 0.02, 0.03, 0.03)
  const around: V2[] = [spot(f, 0, 0), spot(f, L, 0), spot(f, L, -D)]
  overhang(out, around, Z + E, 0.5, 0.88, EARTH, fine, EARTH, COPPER)
  grooves(out, f, 0, 1.0, 6.1, BRICK, fine)
  grooves(out, f, L - 1.0, L, 6.1, BRICK, fine)
  if (fine) {
    odd(out, f, [1.1, 0.1, L - 1.1, 6], holes, 0.14, ['#493934', '#6a564f'])
    for (const u of [...US, c]) soldier(m, f, u - 0.65, u + 0.65, 6.08, 0.24, 0.012, ROW)
    for (const u of US) soldier(m, f, u - 0.65, u + 0.65, 3.44, 0.24, 0.012, ROW)
    f.block(m, 0, 6.3, L, 6.38, 0, 0.05, BRICK)
    f.block(m, 0, 6.38, L, 6.62, 0, 0.1, clinker(ROW))
    pipe(out, f, 1.25, E, 0, 0.5, COPPER)
    pipe(out, f, L - 1.6, E, 0, 0.5, COPPER)
    // the door of dark bars in a frame of stone, a diamond beside it on each floor
    const STONE: Paint = { mat: 'stone', tint: '#5d5349' }
    entrance(out, f, ...DOOR, 0.28, STONE, [[0, [[0, 'glass']]]], { frame: { mat: 'paint', tint: '#2f2d2a' } })
    for (const [a, b, e, h] of [
      [DOOR[0] - 0.28, 0, DOOR[0], DOOR[3]],
      [DOOR[2], 0, DOOR[2] + 0.28, DOOR[3]],
      [DOOR[0] - 0.28, DOOR[3], DOOR[2] + 0.28, DOOR[3] + 0.28],
    ])
      f.block(m, a, b, e, h, 0, 0.06, STONE)
    const g = shift(f, -0.14)
    for (let k = -3; k < 9; k++)
      for (const s of [-1, 1]) {
        const v = 0.5 + k * 0.42
        bar(m, g, [c - 0.7, s > 0 ? v : v + 0.9], [c + 0.7, s > 0 ? v + 0.9 : v], 0.02, 0, 0.02, { mat: 'paint', tint: '#23221f' })
      }
    steps(out, f, c - 1.2, c + 1.2, 0.15, 1, 0.8, { mat: 'sett', tint: '#8a8580' })
    for (const u of [c - 1.75, c + 1.75])
      for (const v of [2.2, 5.3]) {
        m.face([f.at(u, v - 0.42, 0.01), f.at(u + 0.2, v, 0.01), f.at(u, v + 0.42, 0.01), f.at(u - 0.2, v, 0.01)], {
          mat: 'plain',
          tint: '#1d2226',
        })
        for (const [a, b] of [
          [
            [u - 0.24, v],
            [u, v + 0.5],
          ],
          [
            [u, v + 0.5],
            [u + 0.24, v],
          ],
          [
            [u + 0.24, v],
            [u, v - 0.5],
          ],
          [
            [u, v - 0.5],
            [u - 0.24, v],
          ],
          [
            [u - 0.12, v - 0.25],
            [u + 0.12, v + 0.25],
          ],
          [
            [u + 0.12, v - 0.25],
            [u - 0.12, v + 0.25],
          ],
        ] as [V2, V2][])
          bar(m, f, a, b, 0.04, 0.01, 0.05, { mat: 'paint', tint: '#a9a79e' })
      }
    foot(out, f, L, 0.5)
  }
  // five pointed dormers and the small gables above them, on both slopes
  const s = new Map<number, Face>([[1, f]])
  {
    const r = line([92.8 + 6.1, 177.4 - 9.5], [121.43 + 6.1, 195.92 - 9.5], Z)
    s.set(-1, r.f)
  }
  for (const [side, g] of s)
    for (const u of [9.5, 13.2, 17, 20.8, 24.5]) {
      const x = side > 0 ? u : L - u
      dormer(out, g, x, -1.25, 7.85, 1.15, 1.0, 1.95, back, fine, 0.8, 0.86)
      if (fine && u < 24) dormer(out, g, x + side * 1.85, -2.9, 10.15, 0.6, 0.1, 0.75, back, false, 0.2, 0.05)
    }
  for (const u of [5.9, 11.3, 17.6, 24.8, 29.2]) stack(out, f, u, -D / 2 + 0.25, 13.2, 15.3)

  // the end towards the street, with the glazed garden room and its terrace
  const w = line([92.8, 177.4], [98.9, 167.9], Z + 0.15),
    triple = windows({ ...W, w: 1.62, h: 1.42, sashes: [0.33, 0.34, 0.33], bars: [1, 4], deep: 0.06 }, fine),
    doors = windows({ ...W, w: 2.6, h: 1.95, sashes: [0.25, 0.25, 0.25, 0.25], bars: [1, 4], deep: 0.06, sill: null }, fine),
    list = [triple(2.95, 4.48), doors(7.4, 3.98), low(2.95, 1.6)]
  skin(out, w.f, rect(0, -0.6, w.L, E - 0.15), BRICK, list, fine, 0, 0.3)
  bump(out, w.f, 0, -0.6, w.L, E)
  grooves(out, w.f, 0, 1.0, 5.9, BRICK, fine)
  grooves(out, w.f, w.L - 1.0, w.L, 5.9, BRICK, fine)
  if (fine) {
    w.f.block(m, 0, 6.24, w.L, 6.47, 0, 0.1, clinker(ROW))
    soldier(m, w.f, 2.95 - 0.9, 2.95 + 0.9, 5.94, 0.24, 0.012, ROW)
    number(out, w.f, 0.5, 2.2, '46')
  }
  dormer(out, w.f, 4.1, -1.25, 7.7, 1.15, 1.0, 1.95, back, fine, 0.7, 0.86)
  const ring: V2[] = [
      [4.9, 0],
      [4.9, 2.1],
      [5.75, 2.95],
      [9.6, 2.95],
      [10.6, 1.95],
      [10.6, 0],
    ],
    SAND: Paint = { mat: 'plaster', tint: '#c9a877' },
    R = 3.55
  for (let i = 0; i + 1 < ring.length; i++) {
    const q = facet(w.f, ring[i], ring[i + 1]),
      n = Math.max(1, Math.round(q.L / 1.28)),
      pane = windows(
        {
          ...W,
          w: q.L / n - 0.2,
          h: 2.2,
          sashes: q.L / n > 1 ? [0.5, 0.5] : [1],
          light: 0.28,
          bars: [1, 4],
          lights: [1, 1],
          deep: 0.05,
          sill: null,
        },
        fine,
      )
    skin(
      out,
      q.f,
      rect(0, 0.68, q.L, R - 0.28),
      PAINT,
      Array.from({ length: n }, (_, k) => pane(((k + 0.5) * q.L) / n, 0.86)),
      fine,
      0,
      0,
    )
    skin(out, q.f, rect(0, -0.6, q.L, 0.68), BRICK, [], fine, 0, 0.2)
    bump(out, q.f, 0, -0.6, q.L, R)
    out.on(q.f, railing(q.L, 0.95, 'bars', { mat: 'paint', tint: '#232725' }, fine, 0.02, 0.12), q.L / 2, R + 0.05, -0.1)
  }
  trim(
    out,
    w.f,
    ring,
    R - 0.3,
    [
      [0, 0],
      [0.05, 0],
      [0.08, 0.12],
      [0.34, 0.2],
      [0.36, 0.33],
      [0, 0.35],
    ],
    SAND,
    fine,
  )
  m.face(
    ring.map(([u, d]) => w.f.at(u, R, d)),
    { mat: 'paving-red', tint: '#8d6a5c' },
  )
  // the flat annexe with a terrace at the other side of the house
  {
    const g = s.get(-1)!
    box(m, g, 19.6, 24.1, 0, 4, -0.5, 3.0, BRICK, { mat: 'paving', tint: '#b5ada0' }, 0.06)
    if (fine)
      for (const [a, b, e] of [[19.6, 24.1, 3.9]])
        out.on(shift(g, e), railing(b - a, 0.95, 'bars', { mat: 'paint', tint: '#232725' }, fine, 0.02, 0.12), (a + b) / 2, 3.02)
  }
  return out
}

export function no46a(fine: boolean) {
  const Z = 61.95,
    { f, L } = line([123.37, 216.23], [131.96, 195.96], Z),
    D = 10.05,
    BRICK = clinker('#675049'),
    ROW = '#533f39',
    E = 6.6,
    K = 7.45,
    TOP = 13.75,
    T = (TOP - K) / (D / 2 - 0.95),
    back = (v: number) => (v < K ? (-(v - E) * 0.95) / (K - E) : -0.95 - (v - K) / T),
    levels = [
      { v: E, in: [0, 0, 0, 0] as const },
      { v: K, in: [0.95, 0.95, 0.95, 0.95] as const },
    ],
    out = house(
      body('h46a', f, box2(0, 0, L, -D), roofOver([0, L, 0, -D], levels, { from: 4.6, to: L - 4.6, d: -D / 2, v: TOP })),
      {
        ...BARE,
        style: 'house-brick',
        wall: BRICK,
        roof: SLATE,
        eave: 0.02,
        verge: 0,
        floors: 2,
        lift: 1.5,
        ground: 2.9,
        storey: 3,
        win: { frame: WHITE, w: 1.15, h: 1.5, sashes: 2, transom: 0, bars: [1, 3] },
      },
      [open(f, 0, L, 0), [spot(f, L, 0), spot(f, L, -D)]],
      fine,
    ),
    m = out.m,
    W = { frame: WHITE, e: 0.06, side: BRICK, sill: PAINT, ledge: [0.05, 0.05, 0.05] as [number, number, number], sashes: [0.5, 0.5] },
    up = windows({ ...W, w: 1.16, h: 1.44, bars: [1, 3], deep: 0.06 }, fine),
    low = windows({ ...W, w: 1.16, h: 1.74, light: 0.5, bars: [1, 2], lights: [1, 2], deep: 0.06 }, fine),
    big = windows({ ...W, w: 1.75, h: 1.9, light: 0.5, bars: [1, 2], lights: [1, 2], deep: 0.06 }, fine),
    dim = windows({ ...W, w: 1, h: 1.2, bars: [1, 1], deep: 0.12, frame: '#6d6455', room: 'hall' }, fine),
    US = [2.4, 5.2, 8.4, 13.7, 16.9, 19.7],
    holes = [...US.map(u => up(u, 4.5)), up(11, 4.5), ...[2.4, 5.2, 16.9, 19.7].map(u => low(u, 1.6)), big(8.4, 1.5), dim(13.7, 2.1)]
  skin(out, f, rect(0, -0.5, L, E), BRICK, holes, fine, 0, 0.3)
  bump(out, f, 0, -0.5, L, E)
  const g = line([131.96, 195.96], [141.2, 199.88], Z),
    side = [big(3, 1.5), up(3, 4.5), low(6.6, 1.6), up(6.6, 4.5)]
  skin(out, g.f, rect(0, -0.5, g.L, E), BRICK, side, fine, 0, 0.3)
  bump(out, g.f, 0, -0.5, g.L, E)
  overhang(out, [spot(f, 0, 0), spot(f, L, 0), spot(f, L, -D)], Z + E, 0.45, 0.88, EARTH, fine, EARTH, COPPER)
  for (const [q, l] of [
    [f, L],
    [g.f, g.L],
  ] as const) {
    grooves(out, q, 0, 0.9, 6, BRICK, fine)
    grooves(out, q, l - 0.9, l, 6, BRICK, fine)
    if (fine) {
      q.block(m, 0, 6.3, l, 6.38, 0, 0.05, BRICK)
      q.block(m, 0, 6.38, l, 6.6, 0, 0.1, clinker(ROW))
      for (const u of q === f ? [2.4, 5.2, 16.9, 19.7] : [3, 6.6]) soldier(m, q, u - 0.65, u + 0.65, 3.38, 0.24, 0.012, ROW)
      foot(out, q, l, 0.5)
    }
  }
  if (fine) {
    odd(out, f, [1, 0.1, L - 1, 6], holes, 0.14, ['#533f39', '#78615a'])
    pipe(out, f, L - 1.15, E, 0, 0.45, COPPER)
    pipe(out, f, 1.15, E, 0, 0.45, COPPER)
    number(out, f, 12.6, 2.4, '46a')
  }
  for (const u of [6.6, 9.6, 12.6]) dormer(out, f, u, -1.15, 7.75, 1.15, 0.95, 1.8, back, fine, 0.78, 0.8)
  dormer(out, g.f, g.L / 2, -1.15, 7.75, 1.15, 0.95, 1.8, back, fine, 0.95, 0.85)
  const r = line([141.2, 199.88], [132.6, 220.2], Z)
  for (const u of [5.2, 8.6, 12, 15.4]) dormer(out, r.f, u, -1.15, 7.75, 1.15, 0.95, 1.8, back, fine, 0.78, 0.8)
  for (const u of [5.3, 13.9]) stack(out, f, u, -D / 2, 12.8, 14.6)
  return out
}

export function no52(fine: boolean) {
  const Z = 62.5,
    { f, L } = line([100.27, 242.66], [98.99, 225.31], Z),
    BRICK = clinker('#6f4a42'),
    TILE: Paint = { mat: 'roof-tile', tint: '#6b5c56' },
    E = 9.15,
    D = 10.95,
    out = house(
      body(
        'h52',
        f,
        box2(0, 0, L, -D),
        roofOver(
          [0, L, 0, -D],
          [
            { v: E, in: [0, 0, 0, 0] },
            { v: E + 0.6, in: [1, 1, 1, 1] },
          ],
          { from: 5.3, to: L - 5.3, d: -D / 2, v: 12.2 },
        ),
      ),
      {
        ...BARE,
        style: 'house-brick',
        wall: BRICK,
        roof: TILE,
        eave: 0.55,
        verge: 0,
        floors: 3,
        lift: 0.6,
        ground: 2.9,
        storey: 2.9,
        win: { frame: WHITE, w: 1.3, h: 1.45, sashes: 2, transom: 0, bars: [1, 1] },
      },
      [open(f, 0, L, 0), [spot(f, L, 0), spot(f, L, -D)]],
      fine,
    ),
    m = out.m,
    W = {
      frame: WHITE,
      e: 0.08,
      deep: 0.1,
      side: BRICK,
      sill: { mat: 'concrete', tint: '#b7b1a5' } as Paint,
      ledge: [0.08, 0.08, 0.07] as [number, number, number],
    },
    wide = windows({ ...W, w: 2.9, h: 1.55, sashes: [0.3, 0.4, 0.3] }, fine),
    mid = windows({ ...W, w: 2.1, h: 1.55, sashes: [0.34, 0.33, 0.33] }, fine),
    stair = windows({ ...W, w: 0.85, h: 2.0, sashes: [1], light: 0.5, room: 'hall' }, fine),
    DOOR = [10.75, 0.1, 11.85, 2.15] as const,
    holes = [
      ...[6.3, 3.45, 0.6].flatMap(v => [wide(2.25, v), mid(7.5, v), mid(15.2, v)]),
      stair(11.3, 5.05),
      stair(11.3, 2.55),
      gap(...DOOR),
    ]
  skin(out, f, rect(0, -0.5, L, E), BRICK, holes, fine, 0, 0.3)
  bump(out, f, 0, -0.5, L, E)
  const g = line([98.99, 225.31], [109.9, 224.5], Z)
  skin(
    out,
    g.f,
    rect(0, -0.5, g.L, E),
    BRICK,
    [
      windows({ ...W, frame: '#4d4a45', w: 1.9, h: 2.1, sashes: [0.5, 0.5], room: 'hall' }, fine)(1.9, 0.25),
      windows({ ...W, frame: '#4d4a45', w: 0.95, h: 1.15, sashes: [1], room: 'hall' }, fine)(7.3, 6.9),
    ],
    fine,
    0,
    0.3,
  )
  bump(out, g.f, 0, -0.5, g.L, E)
  overhang(out, [spot(f, 0, 0), spot(f, L, 0), spot(f, L, -D)], Z + E, 0.55, 0.45, { mat: 'paint', tint: '#8b8378' }, fine, EARTH, {
    mat: 'metal',
    tint: '#4a4d4f',
  })
  if (fine) {
    odd(out, f, [0, 0.1, L, 8.8], holes, 0.12, ['#5d3d37', '#835b52'])
    odd(out, g.f, [0, 0.1, g.L, 8.8], [], 0.1, ['#5d3d37', '#835b52'])
    entrance(out, f, ...DOOR, 0.3, BRICK, [[0, [[0, 'glass']]]], { frame: PAINT, door: PAINT })
    f.block(m, 10.3, 2.2, 12.3, 2.34, 0, 0.9, { mat: 'concrete', tint: '#a8a297' })
    steps(out, f, 10.5, 12.1, 0.1, 1, 0.8, { mat: 'concrete', tint: '#a8a297' })
    number(out, f, 12.15, 1.8, '52')
    pipe(out, f, 0.2, E, 0, 0.5, COPPER)
    pipe(out, f, L - 0.2, E, 0, 0.5, COPPER)
    foot(out, f, L, 0.4)
    foot(out, g.f, g.L, 0.4)
  }
  const turn = Math.atan2(f.t[1], f.t[0])
  for (const u of [7.2, 9.6]) {
    const [x, y] = spot(f, u, -7.4)
    chimney(out, x, y, Z + 10.6, Z + 12.9, 0.6, 0.5, turn, BRICK)
  }
  return out
}
