// Universitätsstraße 29/31, the corner house with the café: a gable of dark brick with fins of sandstone, and between them brick laid as a
// basket weave. Built in the 1950s on the corner of Am Stadtgraben.
//
// MEASURED: the gable on two frames of February 2026 whose cameras were solved on its corners and windows, 1 to 4 pixels off; the north side
// on a third, solved on the gable. The roof is 45° on the surface model (ridge 72.8), the survey's is too flat. Windows further east than
// 13 m stand from a slanting view, about 30 cm. The café's real name and its sign are left out.
import { Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2 } from '../../../../../kit/mesh.ts'
import { Face, lathe, random, tube } from '../../../../../kit/shapes.ts'
import {
  BARE,
  bump,
  clinker,
  coping,
  dormerLean,
  foot,
  gap,
  gridAt,
  house,
  letters,
  line,
  odd,
  overhang,
  plate,
  pipe,
  rect,
  roofWindow,
  skin,
  windows,
  ZINC,
  type Win,
} from './fronts.ts'
import { behind, deep, joints, LEAD, open, raise, SAND, slab, weaveField, WHITE } from './graben.ts'

export const BRICK = clinker('#87655c'),
  ROOF: Paint = { mat: 'roof-tile', tint: '#7a4639' }
/** The wall's own colour is that of the pale joints: half of the bricks lie on it darker. */
const ODD = ['#64433d', '#6e4b45', '#76544d', '#5d3e38'],
  WEAVE = ['#452a27', '#5c3a35'] as const,
  /** Where the slope meets the walls, and the ridge. */ EAVE = 66.85,
  TOP = 72.84,
  LOW = 56.6,
  NW: V2 = [38.04, 190.17],
  NE: V2 = [66.33, 185.74],
  SE: V2 = [63.92, 173.98],
  SW: V2 = [36.98, 178.21]

const cafe = (fine: boolean) => {
  const out = new Part(),
    m = out.m,
    { f, L } = line(NW, SW, 0),
    slope = (u: number) => TOP - Math.abs(u - L / 2) * ((TOP - EAVE) / (L / 2)),
    W: Win = {
      w: 1.13,
      h: 1.28,
      sashes: [1],
      frame: WHITE,
      e: 0.07,
      deep: 0.09,
      side: clinker('#54342f'),
      sill: LEAD,
      ledge: [0.03, 0.03, 0.02],
      shutter: '#d6d5cf',
      room: 'home',
    },
    w = windows(W, fine),
    small = windows({ ...W, h: 1.08 }, fine),
    // the strips between the fins
    strip = [
      [2.37, 3.56],
      [4.42, 5.61],
      [6.46, 7.65],
      [8.5, 9.7],
    ] as const,
    mid = strip.map(([a, b]) => (a + b) / 2),
    shut = [
      [0, 0, 0, 1],
      [0, 1, 1, 0],
      [0, 0, 0, 0],
    ],
    rows = [61.68, 64.38, 67.1],
    SHOP = [1.03, 57.5, 11.07, 60.36] as const,
    list = [
      ...rows.flatMap((v, r) => mid.map((u, i) => w(u, v, shut[r][i]))),
      small(mid[1], 69.72, 0.72),
      small(mid[2], 69.72, 0.72),
      behind(...SHOP),
    ]
  skin(
    out,
    f,
    [
      [0, LOW],
      [L, LOW],
      [L, EAVE],
      [L / 2, TOP],
      [0, EAVE],
    ],
    BRICK,
    list,
    fine,
  )
  bump(out, f, 0, LOW, L, EAVE)
  // ---- fins and weave
  const BAND = 61.02
  strip.forEach(([a, b], i) => {
    for (const u of [a - 0.065, b + 0.065])
      f.block(m, u - 0.065, BAND, u + 0.065, slope(u + (u < L / 2 ? -0.065 : 0.065)) - 0.02, 0, 0.045, SAND)
    const inner = i === 1 || i === 2,
      fields = [
        [BAND, 61.64],
        [63.0, 64.34],
        [65.7, 67.06],
        ...(inner
          ? [
              [68.42, 69.68],
              [70.84, 73],
            ]
          : [[68.42, 73]]),
      ]
    for (const [c, d] of fields) weaveField(m, f, a, c, b, d, fine, WEAVE, u => slope(u) - 0.02)
    if (fine) joints(m, f, finJoints(a, b, slope), 0.045)
  })
  // ---- the string course, and the brick strip with the name
  f.block(m, 0, 60.95, L, 61.03, 0, 0.07, SAND)
  f.block(m, 0, 60.9, L, 60.95, 0, 0.045, LEAD)
  // ---- the shop front of sandstone: five windows far back behind deep jambs
  const glass = fine
      ? pane(1.63, 2.2)
      : deep({ w: 1.63, h: 2.2, cols: [[0, [[0, 'glass']]]], frame: { mat: 'paint', tint: WHITE }, side: SAND, room: 'dark' }, false),
    at = [1.34, 3.24, 5.2, 7.14, 9.08]
  slab(
    out,
    f,
    SHOP,
    0.05,
    SAND,
    at.map(u => glass(u, 57.88)),
    fine,
  )
  if (fine) {
    f.block(m, SHOP[0] - 0.03, 60.24, SHOP[2] + 0.03, 60.36, 0.05, 0.09, SAND)
    f.block(m, SHOP[0] - 0.05, 60.31, SHOP[2] + 0.05, 60.38, 0.05, 0.12, SAND)
    // a dark red strip runs along the foot of the glass
    salon(out, f)
    const jamb = [SHOP[0], ...at.slice(1).map((u, i) => (u + at[i] + 1.63) / 2), SHOP[2]]
    joints(
      m,
      f,
      [
        ...jamb.slice(1, -1).map(u => [u, 57.6, u, 60.24] as const),
        ...at.flatMap((u, i) =>
          [58.35, 58.9, 59.45].flatMap(v => [[i ? jamb[i] : SHOP[0], v, u, v] as const, [u + 1.63, v, jamb[i + 1], v] as const]),
        ),
        [SHOP[0], 57.88, at[0], 57.88],
      ],
      0.05,
    )
    letters(out, f, 6.3, 60.64, 4.9, 0.38, 'CAFÉ  KORN & KRUSTE', '#ece6d8', 0.05)
    odd(out, f, [0, 57.8, L, 66.8], [...list, ...strip.map(([a, b]) => gap(a - 0.13, 60.9, b + 0.13, 73))], 0.52, ODD)
    foot(out, f, 1, 0.6)
    out.stain('ledge', f, 0, 60, 1, 60.9, 0.5)
  }
  // ---- verge: a strip of sheet metal, on corbels of sandstone
  const E = 0.16
  coping(
    out,
    f,
    [
      [-E, EAVE - E + 0.02],
      [L / 2, TOP + 0.02],
      [L + E, EAVE - E + 0.02],
    ],
    -0.34,
    0.08,
    0.13,
    { mat: 'metal', tint: '#b9bcbb' },
  )
  for (const [a, b] of [
    [-0.36, 0.3],
    [L - 0.3, L + 0.36],
  ]) {
    f.block(m, a, 66.5, b, 67.1, -0.35, 0.05, SAND)
    f.block(m, a + (a < 0 ? 0.16 : 0), 66.36, b - (a < 0 ? 0 : 0.16), 66.5, -0.35, 0.03, SAND)
  }
  return out
}
/** A shop window one can look through: a stone reveal, a white frame and clear glass, with a dark red strip along its foot. */
function pane(w: number, h: number) {
  const part = new Part(),
    m = part.m,
    f = new Face([0, 0, 0], [0, -1, 0]),
    D = 0.46,
    P: Paint = { mat: 'paint', tint: WHITE }
  m.solid = false
  m.paint(SAND)
  m.face([f.at(0, 0, 0), f.at(0, 0, -D), f.at(0, h, -D), f.at(0, h, 0)])
  m.face([f.at(w, 0, -D), f.at(w, 0, 0), f.at(w, h, 0), f.at(w, h, -D)])
  m.face([f.at(0, h, -D), f.at(w, h, -D), f.at(w, h, 0), f.at(0, h, 0)])
  f.block(m, 0, -0.06, w, 0, -D, 0.02, SAND)
  for (const [a, b, c, d] of [
    [0, 0, w, 0.055],
    [0, h - 0.055, w, h],
    [0, 0.055, 0.055, h - 0.055],
    [w - 0.055, 0.055, w, h - 0.055],
  ])
    f.block(m, a, b, c, d, -D - 0.05, -D + 0.02, P)
  // no pane: the kit's clear glass is made for glasshouses in the open and lays a grey veil over a dark room
  const E = -D - 0.02
  f.panel(m, 0.06, 0.07, w - 0.06, 0.4, E + 0.008, { mat: 'paint', tint: '#6d1d24' })
  for (let i = 0; i < 9; i++) f.panel(m, 0.06 + i * 0.17, 0.07, 0.14 + i * 0.17, 0.4, E + 0.01, { mat: 'paint', tint: '#571319' })
  return (u: number, v: number) => open({ u, v, part, ring: (g, u, v) => rect(u, v, u + w, v + h).map(q => g.at(q[0], q[1])) })
}
/** The room behind the five windows: dark panelling, a counter with bread behind it, small tables and three clusters of lamps. */
function salon(out: Part, f: Face) {
  const m = out.m,
    [u0, u1, v0, v1, d0, d1] = [0.5, 11.5, 57.8, 60.22, -0.52, -5.2],
    a = (u: number, v: number, d: number) => f.at(u, v, d),
    WOOD: Paint = { mat: 'wood', tint: '#6a4a35' },
    WALL: Paint = { mat: 'plaster', tint: '#94755c' },
    OAK: Paint = { mat: 'wood', tint: '#946a45' },
    BREAD: Paint = { mat: 'plaster', tint: '#c98d4e' },
    r = random('salon')
  m.face([a(u0, v0, d0), a(u1, v0, d0), a(u1, v0, d1), a(u0, v0, d1)], WOOD)
  m.face([a(u0, v1, d1), a(u1, v1, d1), a(u1, v1, d0), a(u0, v1, d0)], { mat: 'plaster', tint: '#8d7763' })
  m.face([a(u0, v0, d1), a(u1, v0, d1), a(u1, v1, d1), a(u0, v1, d1)], WALL)
  m.face([a(u0, v0, d0), a(u0, v0, d1), a(u0, v1, d1), a(u0, v1, d0)], WALL)
  m.face([a(u1, v0, d1), a(u1, v0, d0), a(u1, v1, d0), a(u1, v1, d1)], WALL)
  f.block(m, u0, v0, u1, v0 + 1.1, d1, d1 + 0.04, WOOD)
  // a second shell round it, or the sun draws bright lines along the corners
  const [p0, p1, q0, q1, e0, e1] = [u0 - 0.15, u1 + 0.15, v0 - 0.15, v1 + 0.15, d0 + 0.08, d1 - 0.15]
  for (const ring of [
    [a(p0, q0, e0), a(p1, q0, e0), a(p1, q0, e1), a(p0, q0, e1)],
    [a(p0, q1, e0), a(p1, q1, e0), a(p1, q1, e1), a(p0, q1, e1)],
    [a(p0, q0, e1), a(p1, q0, e1), a(p1, q1, e1), a(p0, q1, e1)],
    [a(p0, q0, e0), a(p0, q0, e1), a(p0, q1, e1), a(p0, q1, e0)],
    [a(p1, q0, e0), a(p1, q0, e1), a(p1, q1, e1), a(p1, q1, e0)],
  ]) {
    m.face(ring, { mat: 'plain', tint: '#1d1b19' })
    m.face([...ring].reverse())
  }
  // counter, and the shelves with loaves behind it
  f.block(m, 5.4, v0, 10.9, v0 + 1.02, d1 + 1.15, d1 + 1.75, OAK)
  f.block(m, 5.35, v0 + 1.02, 10.95, v0 + 1.07, d1 + 1.1, d1 + 1.8, { mat: 'stone', tint: '#6e675c' })
  for (const v of [1.15, 1.5, 1.85]) {
    f.block(m, 5.6, v0 + v, 10.6, v0 + v + 0.03, d1 + 0.04, d1 + 0.38, OAK)
    for (let u = 5.75; u < 10.4; u += r.range(0.24, 0.42))
      f.block(m, u, v0 + v + 0.03, u + r.range(0.14, 0.24), v0 + v + r.range(0.12, 0.2), d1 + 0.1, d1 + 0.32, {
        ...(BREAD as object),
        k: r.range(0.7, 1.2),
      } as Paint)
  }
  // tables by the windows
  for (const u of [2.15, 4.05, 6.0, 7.95, 9.9]) {
    lathe(
      m,
      a(u, v0, -1.45),
      [
        [0.2, 0],
        [0.03, 0.03],
        [0.03, 0.7],
        [0.34, 0.71],
        [0.34, 0.74],
        [0, 0.74],
      ],
      12,
      OAK,
    )
    for (const s of [-0.62, 0.62]) {
      f.block(m, u + s - 0.19, v0 + 0.42, u + s + 0.19, v0 + 0.47, -1.64, -1.26, WOOD)
      f.block(m, u + s * 1.28 - 0.02, v0 + 0.02, u + s * 1.28 + 0.02, v0 + 0.92, -1.62, -1.28, WOOD)
    }
  }
  // lamps: a ball of little bulbs
  const bulb = new Part()
  lathe(
    bulb.m,
    [0, 0, -0.035],
    [
      [0, 0],
      [0.03, 0.012],
      [0.036, 0.035],
      [0.03, 0.058],
      [0, 0.07],
    ],
    6,
    { mat: 'glow', tint: '#ffbf6a' },
  )
  const cluster = new Part()
  for (let i = 0; i < 16; i++) {
    const t = i * 2.39996,
      z = 1 - (2 * (i + 0.5)) / 16,
      q = Math.sqrt(1 - z * z) * 0.24,
      to: [number, number, number] = [Math.cos(t) * q, Math.sin(t) * q, z * 0.24]
    cluster.put(bulb, to)
    tube(cluster.m, [[0, 0, 0], to], 0.004, 3, { mat: 'metal', tint: '#8a6a34' })
  }
  tube(
    cluster.m,
    [
      [0, 0, 0.2],
      [0, 0, 0.62],
    ],
    0.008,
    4,
    { mat: 'paint', tint: '#2a2522' },
  )
  for (const [u, d] of [
    [2.4, -1.7],
    [6.05, -2.1],
    [9.6, -1.8],
    [4.2, -3.6],
    [8, -3.7],
  ])
    out.put(cluster, a(u, v0 + 1.8, d))
  // a warm shade over the counter
  for (const u of [6.6, 8.2, 9.8])
    f.block(m, u - 0.14, v0 + 1.72, u + 0.14, v0 + 1.76, d1 + 1.3, d1 + 1.58, { mat: 'glow', tint: '#ffc069' })
}
/** Joints of the fins, every 1.1 m and not at the same height on both sides. */
const finJoints = (a: number, b: number, slope: (u: number) => number) =>
  [a - 0.13, b].flatMap((u, k) =>
    Array.from({ length: 11 }, (_, i) => 61.9 + i * 1.12 + k * 0.4)
      .filter(v => v < slope(u) - 0.3)
      .map(v => [u, v, u + 0.13, v] as const),
  )

export function universitaetsstrasse29(fine: boolean) {
  const ridgeW: V2 = [(NW[0] + SW[0]) / 2, (NW[1] + SW[1]) / 2],
    ridgeE: V2 = [(NE[0] + SE[0]) / 2, (NE[1] + SE[1]) / 2],
    at = ([x, y]: V2, z: number) => [x, y, z] as [number, number, number],
    south = line(SW, [41.94, 177.43], 0),
    north = line(NE, NW, 0),
    out = house(
      raise(
        'n3',
        LOW,
        [NW, NE, SE, [53.23, 175.65], [41.94, 177.43], SW],
        [
          [at(NE, EAVE), at(NW, EAVE), at(ridgeW, TOP), at(ridgeE, TOP)],
          [at(SW, EAVE), at(SE, EAVE), at(ridgeE, TOP), at(ridgeW, TOP)],
        ],
      ),
      {
        ...BARE,
        style: 'town-brick',
        wall: BRICK,
        roof: ROOF,
        eave: 0.42,
        verge: 0,
        floors: 3,
        bay: 2.9,
        win: { frame: WHITE, w: 1.2, h: 1.3, sashes: 2 },
      },
      [
        [NW, SW],
        [NE, NW],
        [SW, [41.94, 177.43]],
        [
          [41.94, 177.43],
          [53.23, 175.65],
        ],
      ],
      fine,
    ),
    m = out.m,
    tan = (TOP - EAVE) / 5.99
  out.put(cafe(fine), [0, 0, 0])

  // ---- north side, to Universitätsstraße. Its zero is the far, eastern corner
  {
    const { f, L } = north,
      W: Win = {
        w: 1.95,
        h: 1.28,
        sashes: [0.5, 0.5],
        frame: WHITE,
        e: 0.065,
        deep: 0.13,
        side: BRICK,
        sill: clinker('#5a3a34', true),
        ledge: [0.04, 0.07, 0.04],
        lintel: clinker('#5f3e38', true),
        shutter: '#d6d5cf',
      },
      two = windows(W, fine),
      one = windows({ ...W, w: 1.12, sashes: [1] }, fine),
      cellar = windows({ ...W, w: 1.12, h: 1.05, sashes: [1], room: 'dark' }, fine),
      A = [L - 11.7, 57.4, L - 8.0, 60.36] as const,
      D = [L - 7.6, 57.4, L - 5.35, 60.36] as const,
      B = [L - 4.85, 57.4, L - 1.25, 60.36] as const,
      list = [
        ...[61.6, 64.2].flatMap((v, r) => [
          ...[25.55, 22.15, 18.85].map((u, i) => two(u, v, r === 1 && i === 2 ? 0.6 : 0)),
          ...[14.5, 12.7, 10.95, 9.25].map((u, i) => one(u, v, r === 0 && i === 1 ? 1 : 0)),
          two(7.2, v),
          two(3.1, v),
        ]),
        ...[12.45, 10.9, 9.25].map(u => cellar(u, 59)),
        two(7.1, 58.95),
        gridAt(
          {
            w: 1.3,
            h: 2.3,
            cols: [[0, [[0, 'wood']]]],
            frame: { mat: 'wood', tint: '#3d2a22' },
            door: { mat: 'wood', tint: '#4a3228' },
            side: BRICK,
            e: 0.07,
            deep: 0.28,
            hand: -1,
          },
          fine,
        )(13.55, 57.62),
        behind(...A),
        behind(...D),
        behind(...B),
      ]
    skin(out, f, rect(0, LOW, L, EAVE), BRICK, list, fine)
    bump(out, f, 0, LOW, L, EAVE)
    const sheet = (w: number) =>
      deep(
        {
          w,
          h: 2.15,
          cols: [[0, [[0, 'glass']]]],
          frame: { mat: 'paint', tint: WHITE },
          e: 0.055,
          deep: 0.3,
          side: SAND,
          sill: SAND,
          ledge: [0.02, 0.06, 0],
          room: 'dark',
        },
        fine,
      )
    for (const [u0, v0, u1, v1] of [A, B]) {
      const w = (u1 - u0 - 0.9) / 2
      slab(out, f, [u0, v0, u1, v1], 0.05, SAND, [sheet(w)(u0 + 0.3, 58.0), sheet(w)(u0 + 0.6 + w, 58.0)], fine)
      if (fine) {
        f.block(m, u0 - 0.04, 60.28, u1 + 0.04, 60.38, 0.05, 0.11, SAND)
        joints(
          m,
          f,
          [
            [u0 + 0.45 + w, 57.7, u0 + 0.45 + w, 60.28],
            ...[58.0, 58.7, 59.4].flatMap(v => [[u0, v, u0 + 0.3, v] as const, [u1 - 0.3, v, u1, v] as const]),
          ],
          0.05,
        )
      }
    }
    // the door to the flats, in a frame of slabs with the letter boxes beside it
    slab(
      out,
      f,
      D,
      0.05,
      SAND,
      [
        deep(
          {
            w: 1.2,
            h: 2.35,
            cols: [
              [
                0,
                [
                  [2.02, 'leaf'],
                  [0, 'glass'],
                ],
              ],
            ],
            frame: { mat: 'paint', tint: '#5a5c5c' },
            deep: 0.55,
            side: SAND,
            room: 'hall',
          },
          fine,
        )(D[0] + 0.32, 57.72),
      ],
      fine,
    )
    if (fine) {
      f.block(m, D[0] - 0.04, 60.28, D[2] + 0.04, 60.38, 0.05, 0.11, SAND)
      f.block(m, D[0] + 1.66, 58.75, D[2] - 0.18, 59.55, 0.05, 0.08, { mat: 'metal', tint: '#9a9da0' })
      for (let i = 0; i < 4; i++)
        f.panel(m, D[0] + 1.69, 58.8 + i * 0.185, D[2] - 0.21, 58.93 + i * 0.185, 0.084, { mat: 'metal', tint: '#7d8184' })
      letters(out, f, (D[0] + D[2]) / 2, 60.63, 1.9, 0.2, 'KORN & KRUSTE', '#e6dfcf', 0.04)
      odd(out, f, [0, 57.7, L, 66.4], list, 0.45, ODD)
      foot(out, f, L, 0.5)
      for (const u of [L - 13.4, 0.25]) pipe(out, f, u, 66.4, 57.5, 0.4, { mat: 'paint', tint: '#57585a' })
    }
    f.block(m, L - 13.3, 60.95, L, 61.03, 0, 0.07, SAND)
    f.block(m, L - 13.3, 60.9, L, 60.95, 0, 0.045, LEAD)
    // the long flat dormers
    for (const [a, b, n] of [
      [23.5, 26.9, 3],
      [19.9, 23.1, 3],
      [16.3, 19.3, 3],
      [9.8, 13.4, 3],
    ]) {
      const w = (b - a - 0.5) / n
      dormerLean(
        out,
        f,
        { at: 0, eave: EAVE, tan },
        {
          u0: a,
          u1: b,
          v0: 67.08,
          v1: 68.3,
          rise: 0.55,
          front: { mat: 'roof-slate', tint: '#3c3e41' },
          cheek: { mat: 'roof-slate', tint: '#3c3e41' },
          tile: { mat: 'roof-tile', tint: '#6b564b' },
          soffit: LEAD,
          over: 0.2,
          list: Array.from({ length: n }, (_, i) =>
            windows({ ...W, w: w - 0.18, h: 0.82, lintel: undefined, sill: LEAD, deep: 0.04, sashes: [1], side: LEAD }, fine)(
              a + 0.25 + (i + 0.5) * w,
              67.27,
            ),
          ),
        },
        fine,
      )
    }
  }
  // ---- south side: a short piece of wall before the next house begins
  {
    const { f, L } = south,
      W: Win = {
        w: 0.92,
        h: 1.05,
        sashes: [1],
        frame: WHITE,
        deep: 0.12,
        side: BRICK,
        sill: LEAD,
        ledge: [0.04, 0.04, 0.03],
      },
      w = windows(W, fine),
      list = [w(1.35, 64.7), w(1.35, 62.02), windows({ ...W, h: 1, room: 'dark' }, fine)(1.45, 59.05)]
    skin(out, f, rect(0, LOW, L, EAVE), BRICK, list, fine)
    bump(out, f, 0, LOW, L, EAVE)
    f.block(m, 0, 60.95, L, 61.03, 0, 0.07, SAND)
    f.block(m, 0, 60.9, L, 60.95, 0, 0.045, LEAD)
    if (fine) {
      f.block(m, 3.3, 59.7, 3.72, 60.05, 0, 0.03, SAND)
      odd(out, f, [0, 57.8, L, 66.4], list, 0.5, ODD)
      foot(out, f, L, 0.5)
    }
    // the little roof terrace: glass front between white posts, glass before it
    const G: Paint = { mat: 'paint', tint: '#dfe2e2' }
    dormerLean(
      out,
      f,
      { at: 0, eave: EAVE, tan },
      {
        u0: 0.7,
        u1: 3.55,
        v0: 67.25,
        v1: 68.75,
        rise: 0.5,
        front: G,
        cheek: clinker('#6a4640'),
        tile: ROOF,
        soffit: G,
        over: 0.25,
        list: [0, 1, 2].map(i => windows({ ...W, w: 0.82, h: 1.25, side: G, sill: null, deep: 0.03 }, fine)(1.2 + i * 0.92, 67.38)),
      },
      fine,
    )
    if (fine) {
      for (let i = 0; i <= 3; i++) f.block(m, 0.72 + i * 0.93, 66.9, 0.76 + i * 0.93, 67.85, 0.02, 0.06, G)
      f.block(m, 0.72, 67.83, 3.55, 67.87, 0.01, 0.07, G)
      out.clear.face([f.at(0.76, 66.98, 0.04), f.at(3.5, 66.98, 0.04), f.at(3.5, 67.8, 0.04), f.at(0.76, 67.8, 0.04)], {
        mat: 'lacquer',
        tint: '#a9bdbb',
      })
    }
    roofWindow(out, f, 1.6, 3.9, EAVE, tan, 0.5, 0.8)
  }
  // ---- gutters under the long sides
  for (const p of [
    [NE, NW],
    [SW, [41.94, 177.43] as V2],
    [[53.3, 175.64] as V2, SE],
  ] as V2[][])
    overhang(out, p, EAVE, 0.42, tan, { mat: 'paint', tint: '#6a5a50' }, fine, { mat: 'paint', tint: '#4d4741' }, ZINC)
  // the kit gives no overhang to a wall that is partly shared: on the south side the last tiles are laid by hand, down to the gutter
  for (const [a, b] of [
    [SW, [41.94, 177.43]],
    [[53.3, 175.64], SE],
  ] as [V2, V2][]) {
    const { f, L } = line(a, b, 0),
      v = (d: number) => EAVE + 0.145 - d * tan
    plate(
      m,
      f,
      [
        [0.02, 0.44, v(0.44)],
        [L, 0.44, v(0.44)],
        [L, -0.3, v(-0.3)],
        [0.02, -0.3, v(-0.3)],
      ],
      ROOF,
      { mat: 'paint', tint: '#4d4741' },
      fine,
      0.05,
    )
  }
  return out
}
