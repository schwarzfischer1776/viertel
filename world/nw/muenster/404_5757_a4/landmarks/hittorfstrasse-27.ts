// Hittorfstraße 27: a town house of about 1905 in glazed red brick and white stucco. The ground floor is plastered with fine joints, four
// fluted pilasters run through two floors, every window has its frame with a shell; on the right a small pediment, on the left a slate attic.
//
// MEASURED: outline and flat roof from the survey; everything above 2 m on a photo of 2019 laid flat to scale, about 10 cm.
// ASSUMED: what the hedge hides below 2 m. The letters and years in the pediment are left out.
import type { Paint, V2 } from '../../../../../kit/mesh.ts'
import { Face } from '../../../../../kit/shapes.ts'
import {
  BARE,
  body,
  box2,
  bump,
  chimney,
  dormerBox,
  flush,
  foot,
  gap,
  grid,
  house,
  line,
  pipe,
  plate,
  recess,
  rect,
  roofOver,
  skin,
  windows,
  ZINC,
} from './fronts.ts'
import { arched, bow, bracket, BEAD, CORNICE, curls, fluted, LEDGE, lift, shell, trim } from './stuck.ts'

const Z = 62.41,
  { f, L } = line([139.94, 56.62], [133.53, 66.92], Z),
  A = 0.1,
  RED = flush('#7c463c'),
  WHITE: Paint = { mat: 'plaster', tint: '#dcdbd6' },
  TRIM: Paint = { mat: 'plaster', tint: '#e4e3de' },
  SLATE: Paint = { mat: 'roof-slate', tint: '#3b3e42' },
  BACK = -15.98

export function no27(fine: boolean) {
  const plan = body(
      'h27',
      f,
      box2(A, 0, L, BACK),
      roofOver(
        [A, L, 0, BACK],
        [
          { v: 13.3, in: [0, 0, 0, 0] },
          { v: 15.1, in: [0.95, 0.6, 0, 0] },
        ],
        { from: A, to: L, d: -7, v: 15.25 },
      ),
    ),
    p = (u: number, d: number): V2 => [f.at(u, 0, d)[0], f.at(u, 0, d)[1]],
    out = house(
      plan,
      {
        ...BARE,
        style: 'house-plaster',
        wall: { mat: 'plaster', tint: '#cfccc2' },
        roof: SLATE,
        eave: 0.05,
        verge: 0,
        floors: 4,
        lift: 1.3,
        ground: 3.6,
        storey: 3.6,
        win: { frame: '#e9e9e4', w: 1.05, h: 1.9, sashes: 2, transom: 0.68, bars: [1, 1] },
      },
      [[p(A, 0), p(L, 0)]],
      fine,
    ),
    m = out.m,
    WIN = {
      frame: '#eeeeea',
      e: 0.06,
      deep: 0.2,
      side: TRIM,
      sill: null,
      sashes: [0.5, 0.5],
      bars: [1, 1] as [number, number],
      lights: [1, 1] as [number, number],
    }
  // ground floor
  const low = windows({ ...WIN, w: 1.1, h: 1.75, light: 0.5 }, fine),
    round = arched(
      {
        w: 1.12,
        h: 2.15,
        arch: 0.4,
        surround: 0,
        sill: 0,
        trim: TRIM,
        frame: '#eeeeea',
        sashes: 2,
        transom: 0.7,
        bars: [1, 1],
        deep: 0.2,
        room: 'home',
      },
      fine,
    ),
    cellar = windows({ ...WIN, w: 1, h: 0.55, light: 0, deep: 0.15, room: 'dark' }, fine),
    D0 = 0.95,
    D1 = 2.25,
    below = [round(4.55, 2.75), low(7.92, 2.75), low(10.35, 2.75), cellar(4.55, 0.55), cellar(7.92, 0.55), cellar(10.35, 0.55)],
    door = { u: 0, v: 0, part: gap(D0, 0.35, D1, 4.95).part, ring: (g: Face) => archRing(D0, D1, 0.35, 4.95).map(q => g.at(q[0], q[1])) }
  skin(out, f, rect(A, -0.6, L, 5.05), WHITE, [...below, door], fine, 0, 0.3)
  bump(out, f, A, -0.6, L, 13)
  if (fine) {
    // the niche, steps inside it, the door at its back
    const back = recess(out, f, D0, 0.35, D1, 4.95, 1.25, WHITE, { mat: 'stone', tint: '#8f8c84' })
    for (const [v, d] of [
      [0.35, 0.3],
      [0.52, 0.6],
      [0.69, 0.9],
    ])
      f.block(m, D0, v, D1, v + 0.17, -1.25, -d, { mat: 'stone', tint: '#9a968c' })
    out.on(
      back,
      grid(
        {
          w: D1 - D0,
          h: 3.1,
          cols: [
            [
              0,
              [
                [2.3, 'wood'],
                [0, 'glass'],
              ],
            ],
          ],
          frame: { mat: 'wood', tint: '#4b3323' },
          e: 0.09,
          deep: -0.02,
          side: WHITE,
          door: { mat: 'wood', tint: '#523826' },
          leaf: 'panels',
          room: 'hall',
          hand: 1,
        },
        true,
      ),
      0,
      0.51,
      0,
    )
    f.block(m, D0 - 0.1, 0, D1 + 0.1, 0.35, 0, 0.32, { mat: 'stone', tint: '#96928a' })
    // fine joints in the plaster
    const LINE: Paint = { mat: 'plaster', tint: '#bcbab3' }
    for (let v = 1.75; v < 4.9; v += 0.42)
      for (const [a, b] of [
        [A, D0 - 0.25],
        [D1 + 0.25, 3.55],
        [5.5, 7.05],
        [8.75, 9.5],
        [11.2, L],
      ])
        f.panel(m, a, v, b, v + 0.012, 0.004, LINE)
    // hood moulds
    for (const [c, w] of [
      [4.55, 1.12],
      [(D0 + D1) / 2, D1 - D0],
    ]) {
      const q = bow(c - w / 2 - 0.16, c + w / 2 + 0.16, 0.5, 10)
      for (let i = 0; i + 1 < q.length; i++) {
        const [a, b] = [q[i], q[i + 1]],
          y = c === 4.55 ? 4.6 : 4.62
        for (const [e, h, d] of [
          [0, 0.1, 0.05],
          [0.1, 0.17, 0.1],
        ])
          m.face([f.at(a[0], y + a[1] + e, d), f.at(b[0], y + b[1] + e, d), f.at(b[0], y + b[1] + h, d), f.at(a[0], y + a[1] + h, d)], TRIM)
        m.face([
          f.at(a[0], y + a[1] + 0.17, d2),
          f.at(b[0], y + b[1] + 0.17, d2),
          f.at(b[0], y + b[1] + 0.17, 0),
          f.at(a[0], y + a[1] + 0.17, 0),
        ])
      }
    }
    for (const c of [7.92, 10.35])
      for (const [a, b, d] of [
        [0.55, 0.68, 0.07],
        [0.68, 0.78, 0.04],
      ]) {
        for (const s of [-1, 1])
          f.block(m, Math.min(c + s * a, c + s * b), 2.75, Math.max(c + s * a, c + s * b), 4.5 + b - 0.55, 0, d, TRIM)
        f.block(m, c - a, 4.5 + a - 0.55, c + a, 4.5 + b - 0.55, 0, d, TRIM)
      }
    for (const [c, w] of [
      [4.55, 0.8],
      [7.92, 0.86],
      [10.35, 0.86],
    ])
      trim(
        out,
        f,
        [
          [c - w, 0],
          [c + w, 0],
        ],
        2.6,
        LEDGE,
        TRIM,
        true,
      )
    foot(out, f, L, 0.5)
  }
  trim(
    out,
    f,
    [
      [A, 0],
      [L, 0],
    ],
    1.5,
    LEDGE,
    WHITE,
    fine,
  )
  trim(
    out,
    f,
    [
      [A, 0],
      [L, 0],
    ],
    5.1,
    [
      [0, -0.06],
      [0.06, -0.05],
      [0.08, 0.02],
      [0.2, 0.1],
      [0.2, 0.2],
      [0, 0.24],
    ],
    { mat: 'plaster', tint: '#a9a8a4' },
    fine,
  )

  // two floors of brick
  const cs = [2.15, 4.72, 7.85, 10.4],
    first = windows({ ...WIN, w: 0.96, h: 1.95, light: 0.52 }, fine),
    second = windows({ ...WIN, w: 0.96, h: 1.85, light: 0.5 }, fine),
    PL = [
      [0.12, 0.72],
      [6, 6.6],
      [11.12, 11.72],
    ],
    G0 = 6.0 // the part with the pediment begins here
  skin(out, f, rect(A, 5.05, L, 13.3), RED, [...cs.map(c => first(c, 6.22)), ...cs.map(c => second(c, 9.82))], fine, 0, 0.3)
  if (fine) {
    const surround = (c: number, v: number, h: number, ear: number) => {
      for (const s of [-1, 1]) {
        const k = (a: number, b: number): [number, number] => (s > 0 ? [c + a, c + b] : [c - b, c - a])
        f.block(m, k(0.48, 0.74)[0], v - 0.22, k(0.48, 0.74)[1], v + h + 0.02, 0, 0.07, TRIM)
        f.block(m, k(0.48, 0.55)[0], v, k(0.48, 0.55)[1], v + h, 0.07, 0.11)
        // ears above and little drops below
        f.block(m, k(0.74, 0.84)[0], v + h - ear, k(0.74, 0.84)[1], v + h + 0.02, 0, 0.07)
        f.block(m, k(0.62, 0.8)[0], v - 0.5, k(0.62, 0.8)[1], v - 0.22, 0, 0.06)
        bracket(m, f, c + s * 0.42, v - 0.34, v - 0.13, 0.14, 0.13, TRIM)
      }
      f.block(m, c - 0.84, v + h + 0.02, c + 0.84, v + h + 0.28, 0, 0.08, TRIM)
      // sill and the white block under it
      trim(
        out,
        f,
        [
          [c - 0.72, 0],
          [c + 0.72, 0],
        ],
        v - 0.13,
        [
          [0, 0],
          [0.12, 0.02],
          [0.17, 0.07],
          [0.17, 0.13],
          [0, 0.15],
        ],
        { mat: 'plaster', tint: '#9fa0a0' },
        true,
      )
      f.block(m, c - 0.48, v - 0.78, c + 0.48, v - 0.13, 0, 0.05, TRIM)
      out.stain('sill', f, c - 0.5, v - 1.2, c + 0.5, v - 0.15, 0.4)
    }
    for (const c of cs) {
      surround(c, 6.22, 1.95, 0.5)
      surround(c, 9.82, 1.85, 0.5)
      // below the band: a plain field with a rim
      f.block(m, c - 0.68, 8.5, c + 0.68, 8.88, 0, 0.06, TRIM)
      f.block(m, c - 0.52, 8.58, c + 0.52, 8.8, 0.06, 0.085)
      // the crown: two flat curves and a shell
      const half: V2[] = [
        [0.8, 11.97],
        [0.5, 12.06],
        [0.42, 12.3],
      ]
      m.face([...half.map(([u, v]) => f.at(c + u, v, 0.055)), ...[...half].reverse().map(([u, v]) => f.at(c - u, v, 0.055))], TRIM)
      shell(m, f, c, 12.18, 0.86, 0.74, 0.13, TRIM)
      for (const s of [-1, 1]) f.block(m, c + s * 0.42 - 0.07, 12.08, c + s * 0.42 + 0.07, 12.62, 0, 0.1, TRIM)
    }
    for (const [a, b] of [
      [0.72, 6],
      [6.6, 11.12],
    ])
      trim(
        out,
        f,
        [
          [a, 0],
          [b, 0],
        ],
        8.9,
        [
          [0, 0],
          [0.05, 0.01],
          [0.1, 0.06],
          [0.1, 0.13],
          [0, 0.15],
        ],
        { mat: 'plaster', tint: '#a2a2a1' },
        true,
      )
    for (const [a, b] of [
      [6.6, 7.1],
      [8.6, 9.65],
    ])
      f.block(m, a, 10.95, b, 11.1, 0, 0.05, TRIM)
  }
  for (const [a, b] of PL) {
    const c = (a + b) / 2
    fluted(m, f, a, b, 5.35, 8.55, 0.13, TRIM)
    f.block(m, a - 0.03, 8.55, b + 0.03, 8.98, 0, 0.16, TRIM)
    fluted(m, f, a, b, 8.98, 11.95, 0.13, TRIM)
    f.block(m, a - 0.02, 11.95, b + 0.02, 12.85, 0, 0.14, TRIM)
    if (!fine) continue
    curls(m, lift(f, 0.14), c, 12.5, 0.5, 0.5, 0.12, TRIM)
    shell(m, lift(f, 0.14), c, 12.1, 0.36, 0.34, 0.1, TRIM)
    curls(m, lift(f, 0.16), c, 8.76, 0.34, 0.3, 0.07, TRIM)
    f.block(m, a - 0.04, 5.2, b + 0.04, 5.35, 0, 0.17, TRIM)
    bracket(m, f, c, 4.72, 5.2, 0.5, 0.2, TRIM)
    shell(m, lift(f, 0.1), c, 4.76, 0.52, 0.38, 0.12, TRIM)
  }

  // left: a cornice, slate above it with two dormers
  const DIM: Paint = { mat: 'plaster', tint: '#a8a9a7' }
  trim(
    out,
    f,
    [
      [A, 0],
      [PL[1][0], 0],
    ],
    12.86,
    CORNICE,
    DIM,
    fine,
  )
  for (const [a, b] of [
    [1.75, 3.15],
    [4.15, 5.55],
  ]) {
    dormerBox(
      out,
      f,
      {
        u0: a,
        u1: b,
        v0: 13.75,
        v1: 15.05,
        eave: 13.3,
        tan: 1.9,
        skin: SLATE,
        lid: ZINC,
        list: [windows({ ...WIN, w: 0.66, h: 1.0, light: 0, side: TRIM, sashes: [1], deep: 0.04 }, fine)((a + b) / 2, 13.85)],
      },
      fine,
    )
  }

  // right: the attic storey with its pediment
  const TOP = 15.25,
    g0 = 7.18,
    g1 = 10.32,
    gc = (g0 + g1) / 2,
    slit = windows({ ...WIN, w: 0.5, h: 1.35, light: 0, sashes: [1], deep: 0.18 }, fine)
  skin(out, f, rect(G0, 13.3, L, TOP), WHITE, [slit(8.42, 13.72), slit(9.1, 13.72)], fine, 0.02, 0)
  for (const u of [G0, L]) {
    const q = [f.at(u, 13.3, 0.02), f.at(u, 13.3, -1.1), f.at(u, TOP, -1.1), f.at(u, TOP, 0.02)]
    m.face(u === G0 ? [...q].reverse() : q, WHITE)
  }
  m.face([f.at(G0, TOP, 0.02), f.at(L, TOP, 0.02), f.at(L, TOP + 0.05, -1.1), f.at(G0, TOP + 0.05, -1.1)], ZINC)
  for (const [a, b] of PL.slice(1)) {
    f.block(m, a - 0.04, 12.85, b + 0.04, 15.3, 0, 0.2, TRIM)
    if (fine) {
      curls(m, lift(f, 0.2), (a + b) / 2, 14.72, 0.44, 0.5, 0.1, TRIM)
      shell(m, lift(f, 0.2), (a + b) / 2, 14.2, 0.3, 0.3, 0.08, TRIM)
      trim(
        out,
        f,
        [
          [a - 0.04, 0.2],
          [b + 0.04, 0.2],
        ],
        15.1,
        LEDGE,
        TRIM,
        true,
      )
    }
    out.m.face([f.at(a - 0.2, 15.32, 0.36), f.at(b + 0.2, 15.32, 0.36), f.at(b + 0.2, 15.5, -0.5), f.at(a - 0.2, 15.5, -0.5)], ZINC)
    f.block(m, a - 0.2, 15.24, b + 0.2, 15.32, -0.4, 0.36, ZINC)
  }
  // strips of the gable, the ledges between them
  for (const [a, b] of [
    [g0 + 0.02, g0 + 0.44],
    [g1 - 0.44, g1 - 0.02],
  ])
    f.block(m, a, 13.0, b, TOP, 0, 0.13, TRIM)
  if (fine) {
    for (const [a, b] of [
      [6.6, g0],
      [g1, 11.12],
    ]) {
      trim(
        out,
        f,
        [
          [a, 0.02],
          [b, 0.02],
        ],
        13.45,
        LEDGE,
        TRIM,
        true,
      )
      for (const v of [14.2, 14.4, 14.6]) f.panel(m, a + 0.12, v, b - 0.1, v + 0.02, 0.026, { mat: 'plaster', tint: '#b9b8b2' })
      trim(
        out,
        f,
        [
          [a, 0.02],
          [b, 0.02],
        ],
        15.05,
        LEDGE,
        DIM,
        true,
      )
    }
    for (const c of [8.42, 9.1]) {
      f.block(m, c - 0.32, 13.58, c + 0.32, 13.72, 0, 0.12, TRIM)
      for (const s of [-1, 1]) f.block(m, c + s * 0.3 - 0.05, 13.72, c + s * 0.3 + 0.05, 15.08, 0, 0.07, TRIM)
    }
    trim(
      out,
      f,
      [
        [G0 + 0.6, 0.0],
        [g0, 0],
        [g1, 0],
        [PL[2][0], 0],
      ],
      13.2,
      BEAD,
      DIM,
      true,
    )
  }
  trim(
    out,
    f,
    [
      [g0 - 0.06, 0.08],
      [g1 + 0.06, 0.08],
    ],
    15.14,
    LEDGE,
    TRIM,
    fine,
  )
  // pediment and the little roof behind it
  const PK = 16.85,
    tri = (d: number) => [f.at(g0, 15.3, d), f.at(g1, 15.3, d), f.at(gc, PK, d)]
  m.face(tri(0.06), WHITE)
  m.face([f.at(g1, TOP, -4.5), f.at(g0, TOP, -4.5), f.at(gc, PK, -4.5)], SLATE)
  const t = (PK - 15.3) / (gc - g0)
  for (const s of [-1, 1]) {
    const e = gc + s * (gc - g0 + 0.22),
      v = 15.3 - 0.22 * t,
      q = [
        [e, 0.34, v],
        [gc, 0.34, PK],
        [gc, -4.5, PK],
        [e, -4.5, v],
      ] as [number, number, number][]
    plate(m, f, s > 0 ? [q[0], q[3], q[2], q[1]] : q, ZINC, TRIM, fine, 0.13)
  }
  if (fine) {
    curls(m, lift(f, 0.06), gc, 15.72, 1.9, 0.6, 0.12, TRIM)
    shell(m, lift(f, 0.06), gc, 15.75, 0.6, 0.55, 0.12, TRIM)
  }
  pipe(out, f, L - 0.12, 15, 0, 0.1, { mat: 'paint', tint: '#4a4b4c' })
  const turn = Math.atan2(f.t[1], f.t[0])
  for (const [u, d] of [
    [3, -7.5],
    [11.4, -6.4],
  ]) {
    const [x, y] = f.at(u, 0, d)
    chimney(out, x, y, Z + 14.9, Z + 16.1, 0.9, 0.55, turn, { mat: 'brick', tint: '#674740' })
  }
  return out
}
const d2 = 0.1
const archRing = (a: number, b: number, v0: number, v1: number): V2[] => [
  [a, v0],
  [b, v0],
  ...bow(a, b, 0.42, 8)
    .reverse()
    .map(([u, d]): V2 => [u, v1 - 0.42 + d]),
]
