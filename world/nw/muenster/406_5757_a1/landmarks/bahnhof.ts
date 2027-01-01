// Münster (Westf) Hauptbahnhof, the building of 2017 on the city side: a tall glass hall under a canopy 110 m long, a glass front with a soft
// bend north of it, and the brick wing of the 1950s that was kept in the south.
//
// MEASURED: outlines from the survey; heights of roofs, eaves, canopy and skylight from the official height model (1 m). The brick wing from three
// street photos solved together with the survey's corners (28 windows above 18, 1.284 and 1.921 m apart, all levels; residuals 1 to 2 px,
// about 0.05 m), the hall from the same camera and from the head-on Commons photo (nine bays of 2.84 m, columns 8.52 m apart and 4 m in front
// of the glass, clock, letters; about 0.15 m).
// ASSUMED: the side towards the tracks, the yard in the south, what stands on the roof in its exact shape, the offices behind the glass in
// the north. What one sees inside the hall is in halle.ts.
// LEFT OUT: the logo beside the name and the names of shops, which are brands.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, prism, random, tube } from '../../../../../kit/shapes.ts'
import { bond, bump, clinker, foot, gap, gridAt, rect, skin, windows } from './fronts.ts'
import { hallway } from './halle.ts'
import { ALU, BLACK, CONCRETE, curtain, even, face, hoop, PALE, post, SAND, standing, STEEL, WHITE } from './teile.ts'

const Z = 59.35,
  BRICK = clinker('#c27f60'),
  SOFFIT = { mat: 'paint' as const, tint: '#a9adae' },
  FASCIA: Paint = { mat: 'metal', tint: '#b4b8ba' },
  ROOF: Paint = { mat: 'roof-flat', tint: '#85837e' },
  SEDUM: Paint = { mat: 'gravel', tint: '#6b5a4b' },
  BAND: Paint = { mat: 'lacquer', tint: '#56625f' },
  BAND_UP: Paint = { mat: 'lacquer', tint: '#98a5a3' }

// ---- the long line of the hall: u runs south along its glass, d towards the city
const H0: V2 = [179.3, 117.3],
  H1: V2 = [174.36, 92.21],
  hall = face(H0, H1, Z),
  at = (u: number, v: number, d = 0) => hall.f.at(u, v, d),
  flat = (u: number, d: number): V2 => {
    const q = at(u, 0, d)
    return [q[0], q[1]]
  },
  OUT = 2.99, // so far the northern part stands before the hall
  SOUTH = 26.6,
  NORTH = -84.3,
  EDGE = 6,
  TOP = 13.85, // upper edge of the canopy
  FOLD = [3.95, 12.68] as const,
  GLASS = 12.3
/** How far the glass stands before the line of the hall. It swings out north of the hall and back at the far end. */
const swing = (u: number) => {
  const s = (t: number) => t * t * (3 - 2 * t),
    c = (t: number) => Math.max(0, Math.min(1, t))
  return OUT * Math.min(s(c((-u - 1.2) / 7.4)), s(c((u + 71.9) / 3.7)))
}

/** The canopy: panels of sheet metal that rise to a thin edge. Seams between them every half bay. */
function canopy(out: Part, fine: boolean) {
  const m = out.m,
    P = 1.42,
    r = random('soffit'),
    n = Math.round((SOUTH - NORTH) / P),
    lip = TOP - 0.27,
    step = fine ? 1 : 8
  for (let i = 0; i < n; i += step) {
    const [a, b] = [NORTH + (i * (SOUTH - NORTH)) / n, NORTH + (Math.min(n, i + step) * (SOUTH - NORTH)) / n],
      [ga, gb] = [swing(a), swing(b)],
      // in front of the hall it has a fold over the columns, in front of the northern part it is one plane
      fold = (u: number, g: number): [number, number] => {
        const k = Math.max(0, Math.min(1, g / OUT)),
          d = FOLD[0] * (1 - k) + (g + 0.35) * k
        return [d, FOLD[1] * (1 - k) + (GLASS + 0.08) * k]
      },
      [da, va] = fold(a, ga),
      [db, vb] = fold(b, gb),
      q = [at(a, lip, EDGE - 0.05), at(b, lip, EDGE - 0.05), at(b, vb, db), at(a, va, da)],
      i2 = [at(a, va, da), at(b, vb, db), at(b, GLASS, gb - 0.12), at(a, GLASS, ga - 0.12)],
      k = r.range(0.95, 1.04)
    m.face([...q].reverse(), { ...SOFFIT, k })
    m.face([...i2].reverse(), { ...SOFFIT, k: k * 0.94 })
    if (fine) {
      // the dark of the joint
      m.paint({ mat: 'plain', tint: '#1b1c1d' })
      m.face(
        [
          at(b - 0.011, lip - 0.012, EDGE - 0.05),
          at(b + 0.011, lip - 0.012, EDGE - 0.05),
          at(b + 0.011, vb - 0.012, db),
          at(b - 0.011, vb - 0.012, db),
        ].reverse(),
      )
      m.face(
        [
          at(b - 0.011, vb - 0.012, db),
          at(b + 0.011, vb - 0.012, db),
          at(b + 0.011, GLASS - 0.012, gb - 0.12),
          at(b - 0.011, GLASS - 0.012, gb - 0.12),
        ].reverse(),
      )
      // the smoke vents one sees in it
      if (i % 9 === 4) {
        const w = (v: number, d: number, s: number) => at((a + b) / 2 + s, v, d)
        const t = (lip - va) / (EDGE - 0.05 - da),
          h = (d: number) => va + (d - da) * t - 0.012
        m.face([w(h(4.75), 4.75, -0.2), w(h(4.75), 4.75, 0.2), w(h(4.55), 4.55, 0.2), w(h(4.55), 4.55, -0.2)], {
          mat: 'plain',
          tint: '#141516',
        })
      }
    }
  }
  // its edge, a thin band of bright metal, and its lid
  const rim: V2[] = [flat(NORTH, -3), flat(NORTH, EDGE), flat(SOUTH, EDGE), flat(SOUTH, -1.5)]
  for (let i = 0; i < 3; i++) {
    const { f, L } = face(rim[i], rim[i + 1], Z)
    f.block(m, 0, lip - 0.02, L, TOP, -0.06, 0, FASCIA)
    if (fine) for (let u = 4.26; u < L - 1; u += 4.26) f.panel(m, u - 0.005, lip - 0.02, u + 0.005, TOP, 0.004, BLACK)
    m.face([f.at(0, TOP, -0.0), f.at(L, TOP, 0), f.at(L, TOP + 0.02, -0.3), f.at(0, TOP + 0.02, -0.3)], FASCIA)
  }
  m.face([at(NORTH, TOP - 0.005, -3), at(NORTH, TOP - 0.005, EDGE), at(SOUTH, TOP - 0.005, EDGE), at(SOUTH, TOP - 0.005, -1.5)], ROOF)
  // the two ends under the lid
  for (const [u, s] of [
    [NORTH, 1],
    [SOUTH, -1],
  ]) {
    const g = Math.max(0, swing(u)),
      ring = [at(u, lip, EDGE - 0.03), at(u, FOLD[1], FOLD[0]), at(u, GLASS - 0.15, g - 0.3), at(u, TOP, g - 0.3), at(u, TOP, EDGE - 0.03)],
      // seen from both sides: from the street under it, and as what closes the roof to the sun
      back = ring.map(([x, y, z]): V3 => [x + hall.f.t[0] * s * 0.03, y + hall.f.t[1] * s * 0.03, z]).reverse()
    for (const q of [ring, back]) m.face(s > 0 ? q : [...q].reverse(), FASCIA)
  }
  // columns: round steel, slim for their height
  const COLUMN: Paint = { mat: 'paint', tint: '#a5a6a8' }
  for (const u of [0.2, 8.72, 17.24, 25.76, -69.75, -74, -78.3, -82.5]) {
    const [x, y] = flat(u, FOLD[0])
    post(out, x, y, Z - 0.3, 0.215, FOLD[1] + 0.35, COLUMN, fine ? 20 : 6)
    if (fine) {
      post(out, x, y, Z - 0.3, 0.25, 0.32, { mat: 'metal', tint: '#7d8182' }, 20)
      for (const v of [2.55, 6.9]) hoop(m, new Face([x, y - 0, Z + v], [0, -1, 0]), 0, 0, 0.01, 0.005, 0, 0.01, COLUMN, 3)
    }
  }
}

/** The name of the station on its frame. */
function name(out: Part, fine: boolean) {
  const m = out.m,
    P: Paint = { mat: 'metal', tint: '#c3c7c9' },
    d = EDGE - 0.75,
    [u0, v0, W] = [5.3, 14.62, 18.9]
  if (!fine) {
    out.signs.push({
      text: 'Münster (Westf) Hauptbahnhof',
      at: at(u0 + W / 2, v0 + 0.5, d),
      bearing: 281,
      w: W,
      h: 1.35,
      kind: 'letters',
      fg: '#b3b7b9',
    })
    return
  }
  standing(m, hall.f, u0, v0, 'Münster (Westf) Hauptbahnhof', 1.08, W, d - 0.16, d, P, 0.15)
  for (const v of [v0 + 0.18, v0 + 0.66]) hall.f.block(m, u0 - 0.1, v - 0.025, u0 + W, v + 0.025, d - 0.24, d - 0.18, ALU)
  for (let u = u0 + 0.3; u < u0 + W; u += 1.68) {
    tube(m, [at(u, TOP, d - 0.2), at(u, v0 + 0.95, d - 0.2)], 0.025, 5, ALU)
    tube(m, [at(u, TOP, d - 1.1), at(u, v0 + 0.5, d - 0.2)], 0.02, 5, ALU)
  }
}

/** The clock on the glass: a ring of twelve bars without a face. */
function clock(out: Part, u: number, v: number) {
  const f = new Face(at(u, v, 0.06), hall.f.n, hall.f.t),
    m = out.m,
    hand = (deg: number, l: number, e: number, back: number, d: number) => {
      const a = ((90 - deg) * Math.PI) / 180,
        [c, s] = [Math.cos(a), Math.sin(a)],
        q = (x: number, y: number, k: number) => f.at(x * c - y * s, x * s + y * c, k)
      m.face([q(-back, -e, d), q(l, -e, d), q(l, e, d), q(-back, e, d)], BLACK)
      m.face([q(-back, -e, d - 0.05), q(l, -e, d - 0.05), q(l, -e, d), q(-back, -e, d)])
      m.face([q(-back, e, d), q(l, e, d), q(l, e, d - 0.05), q(-back, e, d - 0.05)])
    }
  hoop(m, f, 0, 0, 1.2, 0.045, 0, 0.1, BLACK, 48)
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6,
      [c, s] = [Math.cos(a), Math.sin(a)],
      w = i % 3 ? 0.045 : 0.06,
      q = (x: number, y: number, k: number) => f.at(x * c - y * s, x * s + y * c, k)
    m.face([q(0.93, -w, 0.13), q(1.24, -w, 0.13), q(1.24, w, 0.13), q(0.93, w, 0.13)], BLACK)
    m.face([q(0.93, -w, 0.02), q(1.24, -w, 0.02), q(1.24, -w, 0.13), q(0.93, -w, 0.13)])
    m.face([q(0.93, w, 0.13), q(1.24, w, 0.13), q(1.24, w, 0.02), q(0.93, w, 0.02)])
    m.face([q(0.93, w, 0.02), q(0.93, -w, 0.02), q(0.93, -w, 0.13), q(0.93, w, 0.13)])
  }
  hand(278, 1.0, 0.045, 0.28, 0.2)
  hand(126, 0.66, 0.06, 0.25, 0.26)
  hoop(m, f, 0, 0, 0.1, 0.1, 0.1, 0.28, BLACK, 12)
}

const RAILS: (readonly [number, number])[] = [
  [0.06, 0.12],
  [2.68, 0.07],
  [3.95, 0.05],
  [4.85, 0.09],
  [5.4, 0.09],
  [8.1, 0.05],
  [9.02, 0.09],
  [9.6, 0.09],
  [GLASS - 0.04, 0.1],
]
/** Sliding doors with their two pale stripes, and lamps over them. */
function doors(out: Part, f: Face, list: readonly number[], w: number, fine: boolean) {
  const m = out.m
  for (const u of list) {
    if (!fine) continue
    for (const k of [0, 1, 2]) f.block(m, u + (k * w) / 2 - 0.035, 0, u + (k * w) / 2 + 0.035, 2.66, -0.06, 0.03, STEEL)
    for (const [v, h] of [
      [0.92, 0.12],
      [1.46, 0.09],
    ])
      f.panel(m, u + 0.05, v, u + w - 0.05, v + h, -0.075, WHITE)
    f.block(m, u + 0.05, 2.5, u + w - 0.05, 2.66, -0.06, 0.06, STEEL)
    f.block(m, u + w / 2 - 0.13, 2.74, u + w / 2 + 0.13, 2.84, 0, 0.12, WHITE)
  }
}

/** The hall: nine bays, behind them columns and the white galleries. */
function glasshall(out: Part, fine: boolean) {
  const { f, L } = hall,
    posts = even(0, L, 9)
  curtain(
    out,
    f,
    posts,
    [
      { v0: 0, v1: 2.66, mirror: '#2c2c26', open: true, sky: true },
      { v0: 2.66, v1: 4.85, mirror: '#2b3535', open: true, sky: true },
      { v0: 4.85, v1: 5.4, mirror: '#4d6668' },
      { v0: 5.4, v1: 9.02, mirror: '#344446', open: true, sky: true },
      { v0: 9.02, v1: 9.6, mirror: '#6d9295' },
      { v0: 9.6, v1: GLASS, mirror: '#4c686e', open: true, sky: true },
    ],
    fine,
    { rails: RAILS, seed: 'hall' },
  )
  if (fine) hallway(out, f, L)
  doors(out, f, posts.slice(1, 9), L / 9, fine)
  bump(out, f, 0, 0, L, GLASS)
  // above the glass it is dark up to the canopy
  f.panel(out.m, -0.5, GLASS, L + 0.5, TOP, -0.14, BLACK)
  if (fine) clock(out, 21.9, 10.95)
}

/** The bend and the long northern part: three panes and a narrow dark flap in turn, closed bands at the two floors. */
function north(out: Part, fine: boolean) {
  const rows = [
      { v0: 0, v1: 3.95, room: 'shop' as const, mirror: '#20292a', mix: 0.55, sky: true },
      { v0: 3.95, v1: 4.85, mirror: '#232e2f', sky: true },
      { v0: 4.85, v1: 5.4, panel: BAND },
      { v0: 5.4, v1: 8.1, room: 'office' as const, mirror: '#2b393b', mix: 0.8, sky: true },
      { v0: 8.1, v1: 9.02, room: 'office' as const, mirror: '#38494c', mix: 0.8, sky: true },
      { v0: 9.02, v1: 9.6, panel: BAND_UP },
      { v0: 9.6, v1: GLASS, mirror: '#4a676e', sky: true },
    ],
    m = out.m,
    bend = (a: number, b: number, n: number) => {
      const p = Array.from({ length: n + 1 }, (_, i) => flat(b + ((a - b) * (n - i)) / n, swing(b + ((a - b) * (n - i)) / n)))
      // from north to south, as seen from the city from left to right
      for (let i = 0; i < n; i++) {
        const { f, L } = face(p[i + 1], p[i], Z)
        curtain(out, f, [0, L], i % 2 || !fine ? rows : rows, fine, { rails: RAILS, post: i % 2 ? 0.03 : 0.055, seed: `bend ${a} ${i}` })
        bump(out, f, 0, 0, L, GLASS)
        f.panel(m, 0, GLASS, L, TOP, -0.14, BLACK)
      }
    }
  bend(0, -8.6, fine ? 10 : 4)
  bend(-68.2, -71.9, fine ? 8 : 3)
  // straight
  const a = flat(-68.2, OUT),
    b = flat(-8.6, OUT),
    { f, L } = face(a, b, Z),
    unit = L / 14,
    posts = Array.from({ length: 14 }, (_, i) => [0, 0.34, 0.34 + (unit - 0.34) / 3, 0.34 + ((unit - 0.34) * 2) / 3].map(u => i * unit + u))
      .flat()
      .concat(L)
  curtain(out, f, posts, rows, fine, { rails: RAILS, seed: 'north' })
  bump(out, f, 0, 0, L, GLASS)
  f.panel(m, 0, GLASS, L, TOP, -0.14, BLACK)
  for (let i = 0; i < 14; i++) {
    const u = i * unit
    for (const [v0, v1] of [
      [5.45, 8.06],
      [9.66, GLASS - 0.1],
    ])
      f.block(m, u + 0.03, v0, u + 0.31, v1, -0.1, 0.015, STEEL)
  }
  if (fine) {
    // doors of the shops, and boards with names nobody knows
    for (const u of [7.2, 20.1, 33, 46.1, 54.5]) {
      f.block(m, u - 0.06, 0, u, 2.66, -0.06, 0.05, STEEL)
      f.block(m, u + 1.1, 0, u + 1.16, 2.66, -0.06, 0.05, STEEL)
      f.block(m, u, 2.56, u + 1.1, 2.66, -0.06, 0.05, STEEL)
    }
    const n: [number, number, string, number, string][] = [
      [51.4, 4.42, 'Brathuhn', 0.5, '#e6efe6'],
      [40.6, 3.4, 'KAFFEE AM GLEIS', 0.42, '#d7dfd2'],
      [33.3, 3.4, 'BLUMEN', 0.36, '#e9d9c8'],
      [22.6, 3.4, 'Apotheke', 0.4, '#d8453c'],
      [10.2, 3.4, 'Backstube', 0.4, '#e4d3a8'],
    ]
    for (const [u, v, text, h, fg] of n)
      out.signs.push({ text, at: f.at(u, v, 0.05), bearing: 281, w: text.length * h * 0.62, h, kind: 'letters', fg })
  }
  // the last piece stands back in line with the hall
  const e = face([195.32, 198.57], flat(-71.9, 0), Z)
  curtain(out, e.f, even(0, e.L, fine ? 8 : 3), rows.slice(0, 2).concat(rows.slice(2)), fine, { rails: RAILS, seed: 'end' })
  bump(out, e.f, 0, 0, e.L, GLASS)
  e.f.panel(m, 0, GLASS, e.L, TOP, -0.14, BLACK)
}

/** Three storeys of brick from the 1950s: large windows in frames of pale stone, a row of smaller ones close under a wide flat roof, and
 *  a ground floor of stone piers. `from`: the first large window, `list` of ground floor openings left out. */
function brick(out: Part, a: V2, b: V2, big: readonly number[], small: readonly number[], fine: boolean, shop = true) {
  const { f, L } = face(a, b, Z),
    m = out.m,
    FRAME = { e: 0.19, foot: 0.19, d: 0.045, p: SAND },
    large = windows(
      {
        w: 1.106,
        h: 1.85,
        deep: 0.1,
        side: SAND,
        sill: ALU,
        ledge: [0.05, 0.03, 0.0],
        stone: FRAME,
        frame: '#f6f7f5',
        e: 0.105,
        room: 'office',
      },
      fine,
    ),
    little = windows(
      {
        w: 0.7,
        h: 1.33,
        deep: 0.14,
        side: SAND,
        sill: ALU,
        ledge: [0.03, 0.03, 0.0],
        stone: { ...FRAME, e: 0.168, foot: 0.168 },
        frame: '#f6f7f5',
        e: 0.085,
        room: 'office',
      },
      fine,
    ),
    list = [...big.flatMap(u => [large(u, 4.68), large(u, 7.81)]), ...small.map(u => little(u, 11.24))]
  skin(out, f, rect(0, shop ? 4.1 : 0, L, 13.4), BRICK, list, fine, 0, 0.25)
  f.block(m, 0, 10.78, L, 11.02, 0, 0.04, SAND)
  bump(out, f, 0, 0, L, 13.4)
  if (fine)
    // two thin bars before the lower pane of each large window
    for (const u of big)
      for (const v of [4.68, 7.81])
        for (const h of [0.3, 0.47]) tube(m, [f.at(u - 0.55, v + h, -0.045), f.at(u + 0.55, v + h, -0.045)], 0.011, 4, ALU)
  if (!shop) return { f, L }
  // the ground floor
  const way = gridAt(
      {
        w: 1.26,
        h: 3.3,
        cols: [
          [
            0,
            [
              [2.62, 'glass'],
              [0, 'glass'],
            ],
          ],
        ],
        frame: { mat: 'paint', tint: '#e2e4e2' },
        e: 0.085,
        deep: 0.13,
        side: SAND,
        room: 'office',
        seed: 3,
      },
      fine,
    ),
    holes = big.map(u => way(u - 0.63, 0.14))
  skin(out, f, rect(0, 0, L, 4.1), SAND, holes, fine, 0.05, 0.3)
  f.panel(m, 0, 4.1, L, 4.12, 0.03, SAND)
  if (fine) {
    for (const u of big) f.block(m, u - 0.66, 0, u + 0.66, 0.14, -0.13, 0.06, CONCRETE)
    // joints between the slabs of the frieze and of the piers
    for (const u of big) f.panel(m, u - 0.965, 3.45, u - 0.957, 4.1, 0.056, { mat: 'plain', tint: '#8f816a' })
    f.panel(m, 0, 3.452, L, 3.458, 0.057, { mat: 'plain', tint: '#a08f74' })
    foot(out, new Face(f.at(0, 0, 0.055), f.n, f.t), L, 0.5)
  }
  return { f, L }
}

function wing(out: Part, fine: boolean) {
  const m = out.m,
    NW: V2 = [174.22, 91.68],
    SW: V2 = [166.84, 54.16],
    SE: V2 = [184.3, 50.7],
    { f, L } = brick(
      out,
      NW,
      SW,
      Array.from({ length: 18 }, (_, i) => 3.03 + i * 1.921),
      Array.from({ length: 28 }, (_, i) => 2.678 + i * 1.284),
      fine,
    )
  brick(
    out,
    SW,
    SE,
    Array.from({ length: 8 }, (_, i) => 1.6 + i * 2.08),
    Array.from({ length: 12 }, (_, i) => 1.5 + i * 1.35),
    fine,
  )
  // joints that let the long wall work, with a pipe in the second
  if (fine) {
    for (const u of [13.55, 28.9]) f.panel(m, u - 0.012, 4.1, u + 0.012, 13.3, 0.004, { mat: 'plain', tint: '#4a3029' })
    // what stands before the stone: a rail for letters, and the case of an awning
    for (const v of [3.78, 3.95]) f.block(m, 13.4, v - 0.02, 20.1, v + 0.02, 0.08, 0.13, { mat: 'metal', tint: '#6f7476' })
    for (let u = 13.9; u < 20; u += 1.5) f.block(m, u, 3.74, u + 0.03, 4, 0.05, 0.1, { mat: 'metal', tint: '#6f7476' })
    out.signs.push({ text: 'Kiepenkerl', at: f.at(16.9, 3.92, 0.16), bearing: 281, w: 2.7, h: 0.46, kind: 'letters', fg: '#3d4f9e' })
    f.block(m, 28.5, 3.62, L + 0.15, 4.02, 0.05, 0.42, { mat: 'metal', tint: '#8d9296' })
  }
  // the grey pier where the hall begins
  const g = face([174.36, 92.21], NW, Z)
  g.f.block(m, 0, 0, g.L + 0.1, 13.2, -0.5, 0.35, { mat: 'metal', tint: '#6d7375' })
  const p = face(H0, H1, Z)
  p.f.block(m, p.L - 0.05, 0, p.L + 0.62, TOP, -0.8, 0.28, { mat: 'metal', tint: '#747a7c' })
  // its roof stands out more than a metre, thin and white
  const over: V2[] = [
    [175.35, 91.5],
    [173.05, 91.95],
    [165.3, 52.95],
    [184.2, 49.2],
    [184.6, 51.9],
  ]
  for (let i = 0; i + 1 < over.length; i++) {
    const e = face(over[i], over[i + 1], Z)
    e.f.block(m, 0, 13.38, e.L, 13.82, -0.1, 0, { mat: 'paint', tint: '#dcdedd' })
  }
  m.face(over.map(([x, y]): V3 => [x, y, Z + 13.38]).reverse(), { mat: 'paint', tint: '#b9b6ae' })
  // it falls a little towards its middle
  m.face(
    [...over, [188, 91] as V2].filter((_, i) => i !== 4).map(([x, y]): V3 => [x, y, Z + 13.8]),
    { mat: 'metal', tint: '#9a9e9f' },
  )
}

/** What lies on top. */
function roofs(out: Part, fine: boolean) {
  const m = out.m,
    R = 14,
    main: V2[] = [
      [174.3, 91.6],
      [180, 91],
      [172.6, 54],
      [196.5, 48.41],
      [206.83, 100.87],
      [215.38, 144.3],
      [214.42, 144.47],
      [220.3, 174.4],
      [221.27, 174.21],
      [224.99, 193.07],
      [195.95, 198.86],
      [191.5, 176],
    ]
  m.face(
    main.map(([x, y]): V3 => [x, y, Z + R - 0.1]),
    ROOF,
  )
  const way = (s: number, d: number): V2 => {
    // s from 0 in the south to 110 in the north along the skylight, d to the east
    const t = [0.1796, 0.98374]
    return [184 + t[0] * s + t[1] * d, 73.6 + t[1] * s - t[0] * d]
  }
  const turn = Math.atan2(0.98374, 0.1796) - Math.PI / 2
  // sedum in fields between paths of slabs
  for (const [s, d, w, l] of [
    [12, -6.6, 6, 15],
    [30, -6.4, 6, 17],
    [12, 9, 8, 20],
    [34, 9.5, 8, 16],
    [104, -6, 7, 14],
    [117, 6, 22, 9],
    [96, 13, 5, 12],
  ]) {
    const [x, y] = way(s, d)
    box(m, [x, y, Z + R - 0.1], w, l, 0.06, turn, SEDUM)
  }
  // the long skylight: blue-grey glass on dark bars, a little higher in the west
  const [a, b] = [0, 110.5],
    q = (s: number, d: number, v: number): V3 => {
      const [x, y] = way(s, d)
      return [x, y, Z + v]
    },
    W = 2.15
  const [s0, s1, s2, s3] = [way(a, -W), way(b, -W), way(b, W), way(a, W)]
  prism(m, [s0, s3, s2, s1], Z + R - 0.1, Z + 14.95, { mat: 'metal', tint: '#8e9395' }, false)
  m.face([q(a, -W, 15.3), q(a, W, 15), q(b, W, 15), q(b, -W, 15.3)], { mat: 'lacquer', tint: '#3f6175' })
  m.face([q(b, -W, 14.95), q(a, -W, 14.95), q(a, -W, 15.3), q(b, -W, 15.3)], { mat: 'metal', tint: '#8e9395' })
  if (fine) {
    out.clear.face([q(a, -W, 15.34), q(a, W, 15.04), q(b, W, 15.04), q(b, -W, 15.34)], 'plain')
    for (let s = a; s <= b + 0.01; s += 2.302)
      m.face([q(s - 0.05, -W, 15.36), q(s - 0.05, W, 15.06), q(s + 0.05, W, 15.06), q(s + 0.05, -W, 15.36)], STEEL)
  }
  // screens of slats along the front, and machines and ducts behind them
  const SLAT: Paint = { mat: 'metal', tint: '#a8adaf' }
  for (const [u0, u1, d] of [
    [-60, -33, -2.6],
    [-32, -12, -2.6],
  ]) {
    const f = new Face(at(u0, 0, d), hall.f.n, hall.f.t)
    for (let v = 14.05; v < 16.2; v += fine ? 0.215 : 1.1) f.block(m, 0, v, u1 - u0, v + (fine ? 0.15 : 1.05), -0.05, 0, SLAT)
    if (fine) for (let u = 0; u <= u1 - u0; u += 3) f.block(m, u, 13.9, u + 0.07, 16.3, -0.16, -0.06, ALU)
  }
  const r = random('plant')
  for (let s = 33; s < 104; s += fine ? 5.2 : 12)
    for (const d of [-7.2, 8.4]) {
      const [x, y] = way(s + r.range(-1, 1), d + r.range(-0.8, 0.8)),
        [w, l, h] = [r.range(2, 3.4), r.range(2.6, 4.4), r.range(1, 2.3)]
      box(m, [x, y, Z + R - 0.05], w, l, h, turn, { mat: 'metal', tint: r.pick(['#a3a8a9', '#8f9496', '#b4b8b8']) })
      if (!fine) continue
      for (const k of [-0.7, 0.7]) {
        const [p, o] = way(s + k, d)
        tube(
          m,
          Array.from({ length: 9 }, (_, i): V3 => [p + Math.cos(i * 0.785) * 0.42, o + Math.sin(i * 0.785) * 0.42, Z + R + h + 0.03]),
          0.03,
          4,
          BLACK,
        )
      }
      // a duct to the next machine
      const [p, o] = way(s + 2.6, d + (d < 0 ? 2 : -2)),
        [p2, o2] = way(s + 2.6, d)
      box(m, [p, o, Z + R + 0.25], 0.75, 5.4, 0.65, turn, { mat: 'metal', tint: '#b9bdbe' }, true)
      box(m, [(p + p2) / 2, (o + o2) / 2, Z + R + 0.25], 2.4, 0.7, 0.6, turn, { mat: 'metal', tint: '#b0b4b5' }, true)
    }
  const [x, y] = way(29, 6.5)
  box(m, [x, y, Z + R - 0.05], 6, 9, 3.3, turn, { mat: 'metal', tint: '#c2c5c4' })
}

/** Towards the tracks: nobody has a free photo of it, so panels and bands of windows as they are usual there. */
function back(out: Part, fine: boolean) {
  const m = out.m,
    PANEL: Paint = { mat: 'metal', tint: '#8b9092' },
    path: V2[] = [
      [196.5, 48.41],
      [206.83, 100.87],
      [215.38, 144.3],
      [214.42, 144.47],
      [220.3, 174.4],
      [221.27, 174.21],
      [224.99, 193.07],
      [195.95, 198.86],
    ]
  path.slice(1).forEach((b, i) => {
    const { f, L } = face(path[i], b, Z)
    f.panel(m, 0, -0.3, L, 14.1, 0, PANEL)
    bump(out, f, 0, -0.3, L, 14)
    f.block(m, 0, 13.85, L, 14.15, -0.2, 0.05, FASCIA)
    if (L < 3) return
    const n = Math.max(2, Math.round(L / 2.84)),
      w = L / n
    for (let k = 0; k < n; k++)
      for (const [v, h] of [
        [5.3, 1.7],
        [9.6, 1.9],
      ]) {
        if (fine)
          out.panes.add(
            f,
            k * w + 0.08,
            v,
            (k + 1) * w - 0.08,
            v + h,
            0.03,
            { w, h, sill: 0, sashes: 2, transom: 0, bars: [1, 1], frame: '#3b4144', fw: 0.05, deep: 0.05, arch: 0, room: 'office' },
            ((k * 37 + i * 11) / 97) % 1,
          )
      }
    if (!fine)
      for (const [v, h] of [
        [5.3, 1.7],
        [9.6, 1.9],
      ])
        f.panel(m, 0.1, v, L - 0.1, v + h, 0.03, BLACK)
    else for (let u = w; u < L - 0.5; u += w) f.panel(m, u - 0.008, -0.3, u + 0.008, 13.85, 0.005, STEEL)
  })
  // the yard in the south between the wing and the tracks
  brick(out, [184.3, 50.7], [196.5, 48.41], [2, 4.2, 6.4, 8.6, 10.6], [1.8, 3.2, 4.6, 6, 7.4, 8.8, 10.2], fine)
}

export default landmark({
  title: 'Münster (Westf) Hauptbahnhof',
  sources: [
    'https://commons.wikimedia.org/wiki/File:Bahnhof_M%C3%BCnster_(Westf)_Hbf_1910030911.jpg',
    'https://commons.wikimedia.org/wiki/File:Bahnhof_M%C3%BCnster_(Westf)_Hbf_1910030913.jpg',
    'https://commons.wikimedia.org/wiki/File:Bahnhof_M%C3%BCnster_(Westf)_Hbf_1910030914.jpg',
    'https://www.mapillary.com/app/?pKey=617663220067070',
    'Geobasis NRW: building models, aerial picture, height models (dl-de/zero-2-0)',
  ],
  at: [185, 120],
  bearing: 180, // the program works in the block's own axes
  z: Z,
  build({ fine }) {
    const out = new Part()
    out.hit.solid = true
    canopy(out, fine)
    name(out, fine)
    glasshall(out, fine)
    north(out, fine)
    wing(out, fine)
    roofs(out, fine)
    back(out, fine)
    return bond(new Part().put(out, [-185, -120, -Z]))
  },
})
