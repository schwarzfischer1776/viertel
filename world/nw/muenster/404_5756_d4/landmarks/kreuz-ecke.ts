// The brick house on the corner of Scharnhorststraße 25 and Körnerstraße 10: two towers at the ends of a front that is cut off across the
// corner, a light grey bay between them, ivy on the western one, shops on the ground floor.
//
// MEASURED: outline from the survey; tops of towers, bay and dormers from the surface model (69.4 m); the front to Scharnhorststraße from
// frame n26b/36, the cut corner from n26b/31 to 35, the front to Körnerstraße from s17a/3 to 5, each laid flat: 10 to 20 cm. GUESSED: the
// ground floor behind the café's hedge. The garden side is in kreuz-rear10.ts.
import { Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { Face, prism } from '../../../../../kit/shapes.ts'
import {
  BARE,
  bump,
  chimney,
  clinker,
  flank,
  foot,
  gridAt,
  letters,
  line,
  number,
  pipe,
  rect,
  roofWindow,
  skin,
  windows,
  type Grid,
} from './fronts.ts'
import { ivy } from './ivy.ts'
import { rear10, roofed, TRIM, YARD } from './kreuz-rear10.ts'
import {
  BRICK,
  closed,
  creeper,
  entry,
  FRAME,
  french,
  hung,
  HUNG,
  INNER,
  LID,
  lip,
  oriel,
  PAINT,
  passage,
  PIPE,
  ROOF,
  room,
  slanted,
  snow,
  TAN,
  tee,
  UPRIGHT,
  win,
} from './kreuz-ziegel.ts'
import { PLAN } from './plan-kreuzung.ts'

const Z = 57.5,
  /** Eaves, and the flat tops of towers, bay and dormers. */ E = 9.8,
  TOP = 11.9,
  BAY: Paint = { mat: 'plaster', tint: '#a9aba9' },
  // corners from the west to the south-east
  [A, B, C, D, F, G, H, I, J, K]: V2[] = [
    [163.9, 72.2],
    [178.5, 76.4],
    [179.1, 74.3],
    [181.9, 72.3],
    [182.3, 72.9],
    [186.7, 69.8],
    [186.2, 69.2],
    [188.9, 67.3],
    [191.2, 67.3],
    [191.6, 57.1],
  ]
/** A glazed shop front in white frames with lights above it. */
const shop = (w: number, h: number, cols: Grid['cols'], fine: boolean) =>
  gridAt({ w, h, cols, frame: PAINT, side: INNER, deep: 0.16, e: 0.07, room: 'dark', sill: { mat: 'stone', tint: '#8b8882' } }, fine)
/** The side of a dormer or a tower above the roof, hung with tiles. */
const cheek = (out: Part, a: V2, b: V2, v0: number, v1: number) => {
  const q: V3[] = [
    [a[0], a[1], Z + v0],
    [b[0], b[1], Z + v1],
    [a[0], a[1], Z + v1],
  ]
  out.m.face(q, HUNG)
  out.m.face([...q].reverse(), HUNG)
}
const back = (p: V2, n: readonly number[], d: number): V2 => [p[0] - n[0] * d, p[1] - n[1] * d]

/** The western front, on Scharnhorststraße. */
function west(out: Part, fine: boolean) {
  const { f, L } = line(B, A, Z),
    m = out.m,
    left = [
      french(out, f, fine, 0.15, 4.1, 0.82, 6.0),
      french(out, f, fine, 0.15, 6.65, 0.82, 8.55, 1),
      room(out, f, fine, 2.05, 0.55, 4.0, 3.0, { posts: [0.26, 0.74], door: 1, light: 0.4, inside: 'counter', depth: 2.2, seed: 'a' }),
      passage(out, f, fine, 0.55, -0.1, 1.42, 3.35, 0.9),
    ],
    right = [
      tee(out, f, fine, [8.3, 8.95, 9.57, 10.42], 6.75, 7.4, 8.85, [0, 0, 1]),
      tee(out, f, fine, [8.3, 8.95, 9.57, 10.42], 4.1, 4.75, 6.2, [1, 1, 0]),
      win(out, f, fine, 12.55, 7.45, 13.8, 8.9, { sashes: [1], bars: [2, 2], seed: 3 }, 0.5),
      win(out, f, fine, 12.55, 4.9, 13.8, 6.25, { bars: [2, 2], seed: 4 }),
      room(out, f, fine, 8.3, 0.25, 10.35, 3.1, {
        posts: [0.45],
        door: 1,
        light: 0.4,
        inside: 'counter',
        depth: 2.6,
        kick: 0.95,
        seed: 'b',
      }),
      room(out, f, fine, 12.7, 0.6, 14.05, 3.1, { posts: [], door: -1, light: 0.42, inside: 'counter', depth: 2.6, seed: 'c' }),
    ]
  skin(out, f, rect(0, -0.6, 4.78, E), BRICK, left, fine, 0, 0.15)
  skin(out, f, rect(4.78, 3.6, 7.56, E), BRICK, [], fine, 0, 0)
  skin(out, f, rect(7.56, -0.6, L, E), BRICK, right, fine, 0, 0.15)
  bump(out, f, 0, -0.6, L, E)
  entry(out, f, { u0: 4.78, u1: 7.56, v1: 3.62, door: [6.2, 0.18, 7.22, 2.25], plinth: 0.72, plate: [5.45, 0.9] }, fine)
  oriel(out, f, 4.74, 7.38, 3.62, fine, 1)
  hung(out, f, E, { u0: 4.55, u1: 7.4, top: TOP, wins: [[4.9, 5.72], [6.12, 6.94]], v: [9.55, 11.3], bars: [2, 3] }, fine) // prettier-ignore
  hung(out, f, E, { u0: 8.05, u1: 9.5, top: 11.45, back: 0.3, wins: [[8.38, 9.15]], v: [10.25, 11.1] }, fine)
  hung(out, f, E, { u0: 12.2, u1: 13.5, top: 11.5, back: 0.3, wins: [[12.48, 13.2]], v: [10.25, 11.1], shut: 1 }, fine)
  hung(out, f, E, { u0: 0, u1: 1.9, top: TOP, wins: [[0.25, 1.45]], v: [10.1, 11.25], tower: 'left' }, fine)
  lip(out, f, 1.95, 4.5, E, fine)
  lip(out, f, 7.45, L - 0.05, E, fine)
  snow(out, f, 2.0, 4.4, E, fine)
  snow(out, f, 9.7, 12.0, E, fine)
  const sign: Paint = { mat: 'paint', tint: '#6d2420' }
  f.block(m, 9.8, 3.45, 12.9, 3.92, 0, 0.14, sign)
  letters(out, f, 11.35, 3.69, 1.9, 0.3, 'IMBISS', '#e8c35a', 0.15)
  // a board across the pavement at the western end
  const g = flank(f, 14.3, 0.12, 1.05, 'left').f
  f.block(m, 14.26, 3.62, 14.34, 4.12, 0.12, 1.05, sign)
  m.face([f.at(14.26, 3.62, 0.12), f.at(14.34, 3.62, 0.12), f.at(14.34, 4.12, 0.12), f.at(14.26, 4.12, 0.12)], sign)
  letters(out, g, 0.46, 3.87, 0.8, 0.24, 'IMBISS', '#e8c35a', 0.05)
  letters(out, flank(f, 14.3, 0.12, 1.05, 'right').f, 0.46, 3.87, 0.8, 0.24, 'IMBISS', '#e8c35a', 0.05)
  if (!fine) return
  foot(out, f, L, 0.5)
  for (const [u0, u1, v] of [
    [2.03, 4.02, 3.0],
    [8.28, 10.37, 3.1],
    [12.68, 14.07, 3.1],
  ])
    f.block(m, u0, v, u1, v + 0.3, 0, 0.008, UPRIGHT)
  // dark boards with the dishes, a small window of the cellar, a letter box
  const dark: Paint = { mat: 'paint', tint: '#231c1a' }
  f.block(m, 10.62, 2.0, 11.62, 3.1, 0, 0.03, dark)
  f.block(m, 11.68, 2.0, 12.6, 3.1, 0, 0.03, dark)
  for (const [u, v, w, h, t] of [
    [10.75, 2.55, 0.74, 0.42, '#a8702f'],
    [10.75, 2.1, 0.32, 0.34, '#8c3326'],
    [11.17, 2.1, 0.32, 0.34, '#6d7a34'],
    [11.8, 2.5, 0.68, 0.48, '#b18a3c'],
    [11.8, 2.1, 0.68, 0.3, '#7c2a22'],
  ] as const)
    f.block(m, u, v, u + w, v + h, 0.03, 0.036, { mat: 'paint', tint: t })
  f.block(m, 11.0, 1.45, 11.35, 1.85, 0, 0.11, { mat: 'paint', tint: '#c9cac6' })
  f.block(m, 2.5, 0.1, 3.5, 0.42, 0, 0.012, { mat: 'paint', tint: '#26201f' })
  f.block(m, 2.02, 0.2, 4.03, 0.54, 0, 0.1, clinker('#4d302c', true))
  for (const u of [4.66, 7.68, 14.92]) pipe(out, f, u, E - 0.35, 0.15, 0.36, PIPE)
  number(out, f, 5.45, 1.72, '25')
  // the lit box of the bar on the corner
  f.block(m, 0.02, 3.15, 0.12, 3.62, 0.2, 0.95, { mat: 'paint', tint: '#d9dad6' })
  letters(out, flank(f, 0.07, 0.2, 0.95, 'left').f, 0.37, 3.39, 0.62, 0.24, 'KIOSK', '#1f2124', 0.06)
  letters(out, flank(f, 0.07, 0.2, 0.95, 'right').f, 0.37, 3.39, 0.62, 0.24, 'KIOSK', '#1f2124', 0.06)
}

/** The two towers, the two walls between them and the bay. */
function corner(out: Part, fine: boolean) {
  const m = out.m,
    w = { bars: [1, 2] as [number, number] }
  // western tower
  const t = line(C, B, Z)
  skin(
    out,
    t.f,
    rect(0, -0.6, t.L, TOP),
    BRICK,
    [4.65, 7.35, 10.15].map((v, i) => win(out, t.f, fine, 0.48, v, 1.66, v + [1.25, 1.2, 1.1][i], { bars: [2, 2], seed: 20 + i })),
    fine,
    0,
    0.15,
  )
  bump(out, t.f, 0, -0.6, t.L, TOP)
  // the wall with the glazed front of the bar
  const r = line(D, C, Z)
  skin(out, r.f, rect(0, -0.6, r.L, E), BRICK, [win(out, r.f, fine, 0.85, 4.7, 1.62, 5.95, w), win(out, r.f, fine, 0.85, 7.3, 1.62, 8.55, w), room(out, r.f, fine, 0.12, 0.45, 3.0, 3.05, { posts: [0.18, 0.5, 0.77], door: 1, light: 0.35, inside: 'bar', depth: 3.2, seed: 'd' })], fine, 0, 0.15) // prettier-ignore
  bump(out, r.f, 0, -0.6, r.L, E)
  lip(out, r.f, 0.02, r.L - 0.02, E, fine)
  // its counterpart beside the eastern tower
  const q = line(I, H, Z)
  skin(out, q.f, rect(0, -0.6, q.L, E), BRICK, [win(out, q.f, fine, 1.5, 4.75, 2.15, 6.0, w), win(out, q.f, fine, 1.5, 7.3, 2.15, 8.55, w), room(out, q.f, fine, 0.45, 0.6, 2.95, 3.1, { posts: [0.32, 0.68], door: 1, light: 0.35, inside: 'bar', depth: 3.0, seed: 'e' })], fine, 0, 0.15) // prettier-ignore
  bump(out, q.f, 0, -0.6, q.L, E)
  lip(out, q.f, 0.02, q.L - 0.02, E, fine)
  // eastern tower
  const e = line(J, [188.9, 67.3], Z)
  skin(
    out,
    e.f,
    rect(0, -0.6, e.L, TOP),
    BRICK,
    [
      ...[4.7, 7.3, 10.1].map((v, i) => win(out, e.f, fine, 0.38, v, 1.92, v + 1.2, { sashes: [0.5, 0.5], bars: [1, 2], seed: 30 + i })),
      passage(out, e.f, fine, 0.95, 0.5, 2.05, 3.4, 0.85),
    ],
    fine,
    0,
    0.15,
  )
  bump(out, e.f, 0, -0.6, e.L, TOP)
  // the bay stands 0.7 m before the wall and floats over the glazed ground floor
  const b = line(G, F, Z),
    low = 3.4,
    three = (h: number, seed: number) =>
      windows({ w: 2.1, h, sashes: [0.34, 0.33, 0.33], bars: [1, 2], frame: FRAME, e: 0.06, deep: 0.11, side: BAY, sill: { mat: 'paint', tint: '#cfd0cc' }, ledge: [0.05, 0.05, 0.04], seed }, fine), // prettier-ignore
    small = windows({ w: 0.42, h: 1.15, bars: [1, 2], frame: FRAME, e: 0.05, deep: 0.09, side: BAY, sill: null }, fine),
    rows = [4.75, 7.32, 10.0]
  slanted(
    out,
    b.f,
    0,
    low,
    b.L,
    TOP,
    BAY,
    rows.flatMap((v, i) => [three(i < 2 ? 1.2 : 1.1, i)(1.37, v), three(i < 2 ? 1.2 : 1.1, i + 5)(3.95, v)]),
    fine,
    0.5,
  )
  bump(out, b.f, 0, low, b.L, TOP)
  for (const [x, y] of [
    [[186.2, 69.2] as V2, G],
    [F, D],
  ]) {
    const s = line(x, y, Z)
    slanted(out, s.f, 0, low, s.L, TOP, BAY, rows.map(v => small(s.L / 2, v)), fine, 0.3) // prettier-ignore
  }
  const at = (p: V2, v: number): V3 => [p[0], p[1], Z + v],
    H2: V2 = [186.2, 69.2]
  m.face([at(H2, low), at(G, low), at(F, low), at(D, low)].reverse(), { mat: 'plaster', tint: '#8f908d' })
  // behind it, in line with the wall: glass between two pale piers
  const s = line(H2, D, Z)
  skin(
    out,
    s.f,
    rect(0, -0.6, s.L, low + 0.05),
    BAY,
    [room(out, s.f, fine, 0.2, 0.55, 5.1, 3.1, { posts: [0.24, 0.45, 0.72], door: 1, light: 0.35, inside: 'bar', depth: 3.4, seed: 'f' })],
    fine,
    0,
    0,
  )
  bump(out, s.f, 0, -0.6, s.L, low)
  b.f.block(m, 0.55, 3.52, 1.6, 4.12, 0, 0.1, { mat: 'paint', tint: '#cdbf97' })
  letters(out, b.f, 1.07, 3.82, 0.78, 0.26, 'CAFÉ', '#4a3a22', 0.11)

  // flat tops of the towers and the bay, each running back into the slope behind it
  const nS = line(B, A, Z).f.n,
    nK = line(K, J, Z).f.n,
    S19 = line(B, A, Z).f.at(1.9, 0),
    K80 = line(K, J, Z).f.at(7.9, 0),
    d = (TOP - E) / TAN + 0.15,
    lids: V2[][] = [
      [[S19[0], S19[1]], back([S19[0], S19[1]], nS, d), back(C, r.f.n, d), C, B],
      [J, [188.9, 67.3], back([188.9, 67.3], q.f.n, d), back([K80[0], K80[1]], nK, d), [K80[0], K80[1]]],
      [G, F, D, back(D, s.f.n, d), back(H2, s.f.n, d), H2],
    ]
  for (const lid of lids) {
    let area = 0
    lid.forEach((p, i) => (area += p[0] * lid[(i + 1) % lid.length][1] - p[1] * lid[(i + 1) % lid.length][0]))
    prism(m, area > 0 ? lid : [...lid].reverse(), Z + TOP, Z + TOP + 0.09, LID)
  }
  cheek(out, C, back(C, r.f.n, d), E, TOP)
  cheek(out, [188.9, 67.3], back([188.9, 67.3], q.f.n, d), E, TOP)
  cheek(out, D, back(D, s.f.n, d), E, TOP)
  cheek(out, H2, back(H2, s.f.n, d), E, TOP)
  for (const [u, k] of [
    [0.95, 1.5],
    [2.35, 1.5],
    [1.2, 3.4],
  ])
    roofWindow(out, r.f, u, k, E, TAN, 0.78, 1.0)
  if (!fine) return
  for (const [g, u0, u1] of [
    [r.f, 0.1, 3.24],
    [q.f, 0.43, 2.97],
  ] as [Face, number, number][])
    g.block(m, u0, g === r.f ? 3.05 : 3.1, u1, 3.38, 0, 0.008, UPRIGHT)
  for (const g of [t, e]) g.f.block(m, 0, TOP - 0.26, g.L, TOP, 0, 0.012, UPRIGHT)
  pipe(out, r.f, 3.1, E - 0.35, 0.5, 0.36, PIPE)
  pipe(out, q.f, 0.14, E - 0.35, 0.7, 0.36, PIPE)
  foot(out, r.f, r.L, 0.5)
  foot(out, q.f, q.L, 0.5)
}

/** The eastern front, on Körnerstraße; the pavement there climbs from 0.75 to 1 m above the zero. */
function east(out: Part, fine: boolean) {
  const { f, L } = line(K, J, Z),
    narrow = (u: number, v: number, seed: number) => win(out, f, fine, u, v, u + 0.8, v + 1.42, { bars: [1, 2], seed }),
    wide = shop(2.1, 1.75, [[0, [[1.3, 'glass'], [0, 'glass']]], [0, [[1.3, 'glass'], [0, 'glass']]], [0, [[1.3, 'glass'], [0, 'glass']]]], fine) // prettier-ignore
  skin(out, f, rect(0, -0.6, 3.72, E), BRICK, [narrow(0.9, 4.85, 41), narrow(2.35, 4.85, 42), narrow(0.9, 7.4, 43), narrow(2.35, 7.4, 44), wide(0.95, 1.5)], fine, 0, 0.15) // prettier-ignore
  skin(out, f, rect(3.72, 3.65, 6.25, E), BRICK, [], fine, 0, 0)
  skin(
    out,
    f,
    rect(6.25, -0.6, L, E),
    BRICK,
    [
      french(out, f, fine, 8.85, 4.0, 9.6, 6.05),
      french(out, f, fine, 8.85, 6.65, 9.6, 8.75),
      passage(out, f, fine, 8.25, 0.55, 9.4, 3.4, 0.85),
    ],
    fine,
    0,
    0.15,
  )
  bump(out, f, 0, -0.6, L, E)
  entry(out, f, { u0: 3.72, u1: 6.25, v1: 3.67, door: [5.05, 0.92, 6.05, 3.0], plinth: 1.45, plate: [4.35, 1.75] }, fine)
  oriel(out, f, 3.55, 6.18, 3.67, fine, 2)
  hung(out, f, E, { u0: 3.72, u1: 6.55, top: TOP, wins: [[4.08, 4.88], [5.28, 6.08]], v: [9.55, 11.3], bars: [2, 3] }, fine) // prettier-ignore
  hung(out, f, E, { u0: 1.4, u1: 2.8, top: 11.45, back: 0.3, wins: [[1.72, 2.48]], v: [10.25, 11.1] }, fine)
  hung(out, f, E, { u0: 7.9, u1: L, top: TOP, wins: [[8.3, 9.5]], v: [10.1, 11.25], shut: 1, tower: 'right' }, fine)
  lip(out, f, 0.05, 3.67, E, fine)
  lip(out, f, 6.6, 7.85, E, fine)
  if (!fine) return
  f.block(out.m, 0.93, 3.25, 3.07, 3.55, 0, 0.008, UPRIGHT)
  for (const u of [0.06, 3.6, 6.38]) pipe(out, f, u, E - 0.35, 0.95, 0.36, PIPE)
  number(out, f, 4.35, 2.57, '10')
  foot(out, f, L, 0.5)
}

export function ecke(fine: boolean) {
  const lines: [V2, V2][] = [
      [K, [191.2, 65.6]],
      [[191.2, 65.6], [188.9, 67.3]],
      [[188.9, 67.3], [186.2, 69.2]],
      [[186.2, 69.2], D],
      [D, C],
      [C, [176.8, 75.9]],
      [[176.8, 75.9], A],
    ], // prettier-ignore
    out = closed(
      roofed(PLAN.b0562),
      {
        ...BARE,
        style: 'house-plaster',
        wall: BRICK,
        roof: ROOF,
        eave: 0.01,
        verge: 0.05,
        floors: 3,
        storey: 2.7,
        win: { frame: FRAME, w: 1.25, h: 1.35, sashes: 2, transom: 0, bars: [1, 2] },
      },
      [...lines, ...YARD],
      fine,
      [...lines, ...TRIM],
    )
  west(out, fine)
  corner(out, fine)
  east(out, fine)
  rear10(out, fine)
  chimney(out, 168.6, 69.4, Z + 13.2, Z + 16.1, 0.95, 0.7, 0.28, clinker('#6b3f34'), 0)
  // ivy: the pier on the corner, both faces of the tower, and a few long arms on the walls beside them
  const f = line(B, A, Z).f,
    t = line(C, B, Z).f,
    r = line(D, C, Z).f
  for (const [g, o, seed] of [
    [
      f,
      [
        [0, 0.1],
        [0.6, 0.1],
        [0.55, 3.2],
        [1.5, 3.3],
        [1.75, 3.65],
        [1.0, 4.0],
        [0, 3.95],
      ],
      'a',
    ],
    [
      f,
      [
        [0.92, 3.8],
        [1.6, 3.6],
        [1.75, 5.2],
        [1.95, 6.3],
        [1.8, 7.6],
        [1.5, 8.7],
        [0.95, 8.75],
        [1.1, 6.5],
      ],
      'b',
    ],
    [
      t,
      [
        [0.35, 0.3],
        [2.18, 0.3],
        [2.18, 4.1],
        [1.72, 4.3],
        [1.2, 3.75],
        [0.4, 3.2],
      ],
      'f',
    ],
    [
      t,
      [
        [1.76, 4.0],
        [2.18, 4.0],
        [2.18, 11.0],
        [2.0, 11.5],
        [1.8, 9.0],
        [1.9, 6.6],
      ],
      'g',
    ],
  ] as [Face, V2[], string][])
    // prettier-ignore
    if (!fine || 'af'.includes(seed)) ivy(out, g, o, fine, { seed, thick: 0.32, dense: 66 })
  if (!fine) return out
  for (const [g, o, w, dense] of [
    // the two thick arms up the corner: leaves only, the bricks show between them as in the photo
    [f, [[1.3, 3.6], [1.45, 5.2], [1.6, 6.4], [1.5, 7.6], [1.2, 8.75]], 0.6, 105], // prettier-ignore
    [t, [[1.95, 3.9], [1.98, 7.0], [2.02, 9.4], [2.1, 11.5]], 0.34, 125], // prettier-ignore
    [
      f,
      [
        [1.6, 6.3],
        [2.3, 7.1],
        [3.4, 7.6],
        [4.6, 7.9],
      ],
      0.55,
      60,
    ],
    [
      f,
      [
        [2.2, 7.2],
        [3.0, 7.9],
        [4.3, 8.5],
        [4.55, 8.7],
      ],
      0.4,
      50,
    ],
    [
      f,
      [
        [1.6, 7.6],
        [2.1, 8.6],
        [2.3, 9.6],
      ],
      0.6,
      55,
    ],
    [
      f,
      [
        [2.5, 7.4],
        [2.8, 8.6],
        [3.1, 9.6],
      ],
      0.3,
      60,
    ],
    [
      f,
      [
        [3.3, 8.0],
        [3.5, 8.8],
        [3.9, 9.5],
      ],
      0.25,
      55,
    ],
    [
      f,
      [
        [0.0, 8.95],
        [0.9, 9.1],
        [1.8, 9.4],
        [2.6, 9.6],
      ],
      0.7,
      50,
    ],
    [
      f,
      [
        [1.7, 3.8],
        [2.1, 4.5],
        [2.0, 5.6],
      ],
      0.4,
      40,
    ],
    [
      f,
      [
        [1.5, 3.5],
        [1.7, 2.6],
        [1.65, 1.8],
      ],
      0.3,
      50,
    ],
    [
      t,
      [
        [0, 9.45],
        [0.9, 9.35],
        [1.9, 9.3],
      ],
      0.7,
      60,
    ],
    [
      t,
      [
        [2.0, 6.4],
        [1.2, 6.5],
        [0.2, 6.6],
      ],
      0.3,
      40,
    ],
    [
      r,
      [
        [3.3, 3.2],
        [3.3, 6.0],
        [3.25, 9.6],
      ],
      0.34,
      60,
    ],
    [
      r,
      [
        [3.2, 4.6],
        [2.5, 5.2],
        [2.05, 6.2],
        [2.0, 7.4],
        [2.3, 8.4],
        [3.1, 9.1],
      ],
      0.3,
      60,
    ],
    [
      r,
      [
        [3.2, 3.4],
        [2.6, 3.7],
        [1.9, 3.6],
      ],
      0.35,
      45,
    ],
  ] as [Face, V2[], number, number][])
    // prettier-ignore
    creeper(out, g, o, w, dense, `${o[0]} ${w}`)
  return out
}
