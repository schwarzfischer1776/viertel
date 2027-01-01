// Hittorfstraße 31: pale stucco of about 1905. Two shallow round bays through both floors, each with three windows; the cornice swings with
// them; above it an attic storey between two scrolls under a round pediment.
//
// MEASURED: outline, ridge and back from the survey and the surface model; the front on a photo of 2019 and on the drive of 2026, laid flat to
// scale; the depth of the bays from both together, about 10 cm.
import type { Paint, V2 } from '../../../../../kit/mesh.ts'
import { Face } from '../../../../../kit/shapes.ts'
import {
  BARE,
  body,
  box2,
  bump,
  chimney,
  foot,
  gap,
  grid,
  house,
  lantern,
  line,
  number,
  pipe,
  recess,
  rect,
  skin,
  windows,
  type Win,
} from './fronts.ts'
import { bow, BEAD, CORNICE, facet, jointed, LEDGE, oculus, scroll, section, trim } from './stuck.ts'

const Z = 62.4,
  { f, L } = line([129.03, 74.15], [124.37, 81.63], Z),
  WALL: Paint = { mat: 'plaster', tint: '#b4b7b9' },
  TRIM: Paint = { mat: 'plaster', tint: '#c6c9ca' },
  TILE: Paint = { mat: 'roof-tile', tint: '#3c3a3b' },
  DARK: Paint = { mat: 'metal', tint: '#4a4d4f' },
  BACK = -15.9,
  BAYS: readonly V2[] = [
    [0.98, 4.1],
    [4.94, 8.06],
  ],
  S = 0.36

export function no31(fine: boolean) {
  const p = (u: number, d: number): V2 => [f.at(u, 0, d)[0], f.at(u, 0, d)[1]],
    out = house(
      body(
        'h31',
        f,
        box2(0, 0, L, BACK),
        section(0, L, [
          [0, 13.5],
          [-1, 15.9],
          [-4.8, 18.9],
          [-6.3, 17.8],
          [-13.2, 17.1],
          [BACK, 13.4],
        ]),
      ),
      {
        ...BARE,
        style: 'house-plaster',
        wall: WALL,
        roof: TILE,
        eave: 0.02,
        verge: 0,
        floors: 4,
        lift: 1.2,
        ground: 3.7,
        storey: 3.8,
        win: { frame: '#e9e9e4', w: 1.1, h: 2, sashes: 2, transom: 0.72, bars: [1, 1] },
      },
      [[p(0, 0), p(L, 0)]],
      fine,
    ),
    m = out.m,
    W: Omit<Win, 'w' | 'h'> = {
      frame: '#efefec',
      e: 0.06,
      deep: 0.16,
      side: TRIM,
      sill: null,
      sashes: [0.5, 0.5],
      bars: [1, 1],
      lights: [1, 1],
    },
    /** A window in a moulded frame. */
    framed = (c: number, v: number, w: number, h: number, e: number, g: Face = f) => {
      if (!fine) return
      for (const [a, b, d] of [
        [0, e * 0.55, 0.05],
        [e * 0.55, e, 0.09],
      ]) {
        for (const s of [-1, 1])
          g.block(
            m,
            Math.min(c + s * (w / 2 + a), c + s * (w / 2 + b)),
            v,
            Math.max(c + s * (w / 2 + a), c + s * (w / 2 + b)),
            v + h + b,
            0,
            d,
            TRIM,
          )
        g.block(m, c - w / 2 - a, v + h + a, c + w / 2 + a, v + h + b, 0, d, TRIM)
      }
    },
    DOOR = [0.36, 1.1, 0.35, 3.75] as const
  // ground floor
  const one = windows({ ...W, w: 0.98, h: 2.0, light: 0.62, deep: 0.2 }, fine),
    wide = windows({ ...W, w: 1.56, h: 2.0, light: 0.62, sashes: [0.26, 0.48, 0.26], deep: 0.2 }, fine),
    cellar = windows({ ...W, w: 1, h: 0.5, light: 0, room: 'dark', deep: 0.14 }, fine)
  skin(
    out,
    f,
    rect(0, -0.6, L, 5.1),
    WALL,
    [one(3.02, 2.52), wide(6.42, 2.52), cellar(3.02, 0.6), cellar(6.42, 0.6), gap(DOOR[0], DOOR[2], DOOR[1], DOOR[3])],
    fine,
    0,
    0.3,
  )
  skin(out, f, rect(0, 5.1, L, 13.5), WALL, [], fine, 0, 0.3)
  bump(out, f, 0, -0.6, L, 13.4)
  trim(
    out,
    f,
    [
      [1.36, 0],
      [L, 0],
    ],
    1.6,
    LEDGE,
    WALL,
    fine,
  )
  if (fine) {
    const JOINT: Paint = { mat: 'plaster', tint: '#9c9fa1' }
    for (let v = 2.05; v < 4.9; v += 0.42)
      for (const [a, b] of [
        [1.38, 2.3],
        [3.74, 5.4],
        [7.44, L],
      ])
        f.panel(m, a, v, b, v + 0.012, 0.004, JOINT)
    framed(3.02, 2.52, 0.98, 2, 0.24)
    framed(6.42, 2.52, 1.56, 2, 0.26)
    for (const [c, w] of [
      [3.02, 0.82],
      [6.42, 1.14],
    ])
      trim(
        out,
        f,
        [
          [c - w, 0],
          [c + w, 0],
        ],
        2.34,
        LEDGE,
        TRIM,
        true,
      )
    // door: a frame with an oval light over a lintel
    const back = recess(out, f, DOOR[0], DOOR[2], DOOR[1], DOOR[3], 0.7, TRIM, { mat: 'stone', tint: '#8f8c84' })
    f.block(m, DOOR[0], 0.35, DOOR[1], 0.52, -0.7, -0.3, { mat: 'stone', tint: '#9a968c' })
    out.on(
      back,
      grid(
        {
          w: DOOR[1] - DOOR[0],
          h: 3.23,
          cols: [[0, [[0, 'wood']]]],
          frame: { mat: 'wood', tint: '#5d3a26' },
          e: 0.06,
          deep: -0.02,
          side: TRIM,
          door: { mat: 'wood', tint: '#6b4027' },
          leaf: 'panels',
          room: 'hall',
          hand: 1,
        },
        true,
      ),
      0,
      0.17,
      0,
    )
    for (const [a, b] of [
      [0.08, 0.36],
      [1.1, 1.38],
    ]) {
      f.block(m, a, 0.2, b, 4.72, 0, 0.1, TRIM)
      f.block(m, a + 0.06, 0.5, b - 0.06, 4.6, 0.1, 0.14, TRIM)
    }
    f.block(m, 0.36, 3.75, 1.1, 4.72, 0, 0.06, TRIM)
    trim(
      out,
      f,
      [
        [0.36, 0.06],
        [1.1, 0.06],
      ],
      3.74,
      BEAD,
      TRIM,
      true,
    )
    trim(
      out,
      f,
      [
        [0.06, 0],
        [1.4, 0],
      ],
      4.72,
      [
        [0, 0],
        [0.12, 0.02],
        [0.2, 0.1],
        [0.2, 0.17],
        [0, 0.2],
      ],
      TRIM,
      true,
    )
    oculus(out, new Face(f.at(0, 0, 0.062), f.n, f.t), 0.73, 4.24, 0.7, 0.46, 0.06, 0.03, TRIM, true)
    f.block(m, 0.06, 0.1, 1.4, 0.35, 0, 0.34, { mat: 'stone', tint: '#96928a' })
    f.block(m, 0.06, -0.2, 1.4, 0.1, 0, 0.66, { mat: 'stone', tint: '#928e86' })
    lantern(out, f, 1.78, 2.55)
    number(out, f, 1.72, 3.45, '31')
    foot(out, f, L, 0.5)
    pipe(out, f, 0.04, 13.3, 0, 0.3, DARK)
  }

  // the two bays
  const side = windows({ ...W, w: 0.66, h: 2.12, light: 0.66 }, fine),
    mid = windows({ ...W, w: 0.8, h: 2.12, light: 0.66 }, fine)
  for (const [a, b] of BAYS) {
    const c = (a + b) / 2,
      k = 0.56,
      ring: V2[] = [
        [a, 0],
        [c - k, S],
        [c + k, S],
        [b, 0],
      ]
    for (let i = 0; i < 3; i++) {
      const g = facet(f, ring[i], ring[i + 1]),
        w = i === 1 ? mid : side,
        x = i === 1 ? g.L / 2 : i ? g.L / 2 - 0.02 : g.L / 2 + 0.02
      skin(out, g.f, rect(0, 5.1, g.L, 13.2), WALL, [w(x, 6.22), w(x, 10.0)], fine, 0, 0.25)
      bump(out, g.f, 0, 5.1, g.L, 13.2)
      if (!fine) continue
      for (const v of [6.22, 10.0]) {
        const e = i === 1 ? 0.4 : 0.33
        for (const s of [-1, 1]) {
          const [q, r] = [x + s * e, x + s * (g.L / 2 - 0.02)]
          g.f.block(m, Math.min(q, r), v, Math.max(q, r), v + 2.2, 0, 0.05, TRIM)
          const z = (q + r) / 2
          for (const o of [-0.045, 0.025]) g.f.block(m, z + o, v + 0.1, z + o + 0.02, v + 2.05, 0.05, 0.068, TRIM)
        }
      }
    }
    // everything level follows a true curve
    const q = bow(a - 0.02, b + 0.02, S + 0.05, fine ? 12 : 4)
    for (const v of [5.98, 9.76])
      trim(
        out,
        f,
        q,
        v,
        [
          [-0.3, 0],
          [0.02, 0],
          [0.06, 0.03],
          [0.12, 0.09],
          [0.14, 0.14],
          [0.14, 0.2],
          [-0.3, 0.24],
        ],
        TRIM,
        fine,
      )
    for (const v of [8.42, 12.2])
      trim(
        out,
        f,
        q,
        v,
        [
          [-0.3, 0],
          [0.03, 0],
          [0.05, 0.12],
          [0.11, 0.18],
          [0.11, 0.26],
          [-0.3, 0.3],
        ],
        TRIM,
        fine,
      )
    if (fine)
      trim(
        out,
        f,
        bow(a - 0.02, b + 0.02, S + 0.03, 12),
        5.3,
        [
          [-0.3, 0],
          [0, 0],
          [0.02, 0.3],
          [0, 0.66],
          [-0.3, 0.66],
        ],
        WALL,
        true,
      )
  }
  const wave = (s: number, n: number): V2[] => [
      [0, 0],
      ...bow(BAYS[0][0] - 0.1, BAYS[0][1] + 0.1, s, n),
      ...bow(BAYS[1][0] - 0.1, BAYS[1][1] + 0.1, s, n),
      [L, 0],
    ],
    path = wave(S + 0.06, fine ? 12 : 4)
  trim(
    out,
    f,
    path,
    5.04,
    [
      [-0.3, 0],
      [0.04, 0],
      [0.08, 0.08],
      [0.18, 0.14],
      [0.2, 0.26],
      [-0.3, 0.3],
    ],
    { mat: 'plaster', tint: '#a5a8aa' },
    fine,
  )
  for (const [a, b] of [
    [0.1, 0.86],
    [4.2, 4.84],
    [8.16, 8.78],
  ]) {
    jointed(m, f, a, b, 5.32, 12.45, 0.09, TRIM, fine ? 0.33 : 3, 0.03)
    f.block(m, a - 0.03, 12.45, b + 0.03, 12.75, 0, 0.13, TRIM)
    if (fine)
      for (let k = 0; k < 3; k++) f.block(m, (a + b) / 2 - 0.15 + k * 0.11, 12.55, (a + b) / 2 - 0.07 + k * 0.11, 12.63, 0.13, 0.16, TRIM)
  }
  trim(
    out,
    f,
    path,
    12.78,
    [
      [-0.4, 0],
      [0.04, 0],
      [0.07, 0.12],
      [0.16, 0.2],
      [0.18, 0.28],
      [0.3, 0.36],
      [0.38, 0.4],
      [0.4, 0.52],
      [-0.4, 0.62],
    ],
    TRIM,
    fine,
  )
  trim(
    out,
    f,
    path,
    13.3,
    [
      [0.4, 0],
      [0.43, 0.02],
      [0.43, 0.07],
      [-0.5, 0.2],
    ],
    DARK,
    fine,
  )
  if (fine)
    // teeth under the cornice
    for (let i = 0; i + 1 < path.length; i++) {
      const g = facet(f, path[i], path[i + 1]),
        n = Math.floor(g.L / 0.12)
      for (let k = 0; k < n; k++) g.f.block(m, 0.03 + k * 0.12, 12.99, 0.09 + k * 0.12, 13.07, 0, 0.2, TRIM)
    }

  // attic
  const U0 = 1.42,
    U1 = 7.98,
    up = windows({ ...W, w: 0.84, h: 1.42, light: 0.46 }, fine),
    cs = [2.8, 4.72, 6.64],
    TOP = 15.7,
    g = new Face(f.at(0, 0, -0.06), f.n, f.t)
  skin(
    out,
    g,
    rect(U0, 13.3, U1, TOP),
    WALL,
    cs.map(c => up(c, 13.62)),
    fine,
    0,
    0,
  )
  for (const u of [U0, U1]) {
    const q = [f.at(u, 13.3, -0.06), f.at(u, 13.3, -1.2), f.at(u, TOP, -1.2), f.at(u, TOP, -0.06)]
    m.face(u === U0 ? [...q].reverse() : q, WALL)
  }
  for (const [a, b] of [
    [U0, U0 + 0.48],
    [3.5, 3.98],
    [5.44, 5.92],
    [U1 - 0.48, U1],
  ])
    jointed(m, g, a, b, 13.35, 15.35, 0.07, TRIM, fine ? 0.3 : 3, 0.03)
  for (const c of cs) {
    framed(c, 13.62, 0.84, 1.42, 0.17, g)
    if (fine)
      trim(
        out,
        g,
        [
          [c - 0.62, 0],
          [c + 0.62, 0],
        ],
        13.46,
        LEDGE,
        TRIM,
        true,
      )
  }
  trim(
    out,
    g,
    [
      [U0 - 0.02, -0.8],
      [U0 - 0.02, 0],
      [U1 + 0.02, 0],
      [U1 + 0.02, -0.8],
    ],
    15.5,
    CORNICE,
    TRIM,
    fine,
  )
  // the round pediment, a little roof of zinc behind it
  const R = bow(1.62, 7.78, 1.95, fine ? 18 : 6),
    V = 15.95,
    back = -3
  m.face(R.map(([u, s]) => g.at(u, V + s, 0)).reverse(), WALL)
  for (let i = 0; i + 1 < R.length; i++) {
    const [a, b] = [R[i], R[i + 1]]
    for (const [e, h, d, d1] of [
      [-0.34, -0.14, 0.08, 0],
      [-0.14, 0.04, 0.2, 0.08],
      [0.04, 0.12, 0.3, 0.2],
    ]) {
      const k = (q: V2, t: number): V2 => {
        const [cx, cy] = [4.7, V + 1.95 - 3.41],
          [x, y] = [q[0] - cx, V + q[1] - cy],
          l = Math.hypot(x, y)
        return [cx + (x * (l + t)) / l, cy + (y * (l + t)) / l]
      }
      const [A, B, C, D] = [k(a, e), k(b, e), k(b, h), k(a, h)]
      m.face([g.at(...A, d), g.at(...B, d), g.at(...C, d), g.at(...D, d)], TRIM)
      m.face([g.at(...B, d1), g.at(...B, d), g.at(...A, d), g.at(...A, d1)], TRIM)
      if (h > 0.1) m.face([g.at(...D, 0.34), g.at(...C, 0.34), g.at(C[0], C[1], back), g.at(D[0], D[1], back)], DARK)
    }
  }
  if (fine) {
    oculus(out, g, 4.72, 16.75, 0.4, 0.72, 0.13, 0.08, TRIM, true)
    for (const [a, b, t] of [
      [3.5, 3.95, 17.25],
      [5.47, 5.92, 17.25],
    ])
      jointed(m, g, a, b, 15.97, t, 0.05, TRIM, 0.3, 0.03)
  }
  for (const [u, t] of [
    [0.94, -1],
    [8.42, 1],
  ] as const) {
    scroll(m, f, u, 13.98, 0.46, -0.1, 0.06, TRIM, t, fine)
    f.block(m, Math.min(u, t < 0 ? U0 : U1), 13.4, Math.max(u, t < 0 ? U0 : U1), 13.9, -0.1, 0.02, TRIM)
  }
  const [x, y] = f.at(0.9, 0, -4)
  chimney(out, x, y, Z + 17, Z + 19.9, 1, 0.55, Math.atan2(f.t[1], f.t[0]), { mat: 'brick', tint: '#674740' })
  return out
}
