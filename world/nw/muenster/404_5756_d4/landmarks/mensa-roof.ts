// Mensa am Aasee: the old main hall under its tall hipped roof of red tiles, with the dormers of zinc and the veranda on the terrace.
//
// MEASURED: eaves, kinks, ridge and the lids of all dormers on the surface model (ridge 75.6 m, kink 69.0, eaves 66.4; the back was raised
// later, its eaves lie at 68.8); the five dormers to the lake and the two halves of the roof one sees from the street checked against
// n26a 5, 15 and 17, where the edges lie 0 to 0.3 m off. The windows of the dormers on the back and towards the western hall are on no
// photo: they are drawn like those at the front.
import type { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { type Face, lathe, tube } from '../../../../../kit/shapes.ts'
import { bump, chimney, dormerBox, roofWindow, type Win, windows } from './fronts.ts'
import { P, Q, wall } from './mensa-glas.ts'

const TILE: Paint = { mat: 'roof-tile', tint: '#7d4b3f' },
  HUNG: Paint = { mat: 'roof-tile', tint: '#743d33', uv: 1.15 },
  ZINC: Paint = { mat: 'paint', tint: '#7d8588' },
  LID: Paint = { mat: 'metal', tint: '#959b9c' },
  WHITE: Paint = { mat: 'plaster', tint: '#d8d7d6' },
  SOFFIT: Paint = { mat: 'wood', tint: '#57504a' },
  GUTTER: Paint = { mat: 'metal', tint: '#9fa4a3' }
type G = readonly [s: number, t: number, z: number]
const q = (g: G): V3 => Q(g[0], g[1], g[2])

// the roof in the building's grid
const RE: G = [9.32, 16.81, 75.6],
  RW: G = [26.07, 16.58, 75.6],
  KE: G = [3.85, 11.2, 69],
  KW: G = [32.4, 11.2, 69],
  KE2: G = [3.9, 22.4, 69],
  KW2: G = [33.1, 22.4, 69],
  EE: G = [0.2, 7, 66.37],
  EW: G = [34.7, 7, 66.37],
  EE2: G = [0.6, 26.8, 66.37],
  EW2: G = [35.4, 26.2, 66.37],
  // the veranda: where its roof meets the tiles, and its front edge
  V0 = 6.4,
  V1 = 26.8,
  VT = 8.75,
  VZ = 67.46,
  VE = 6.2,
  VL = 67.15,
  // the raised back
  BE: G = [8.1, 22.2, 70.8],
  BW: G = [28.2, 22.2, 70.8],
  BE2: G = [6.8, 26.6, 68.8],
  BW2: G = [29.4, 26.1, 68.95]

const eave = (m: Mesh, a: G, b: G, fine: boolean) => {
  // a board under the tiles, a level soffit back to the wall and a half-round gutter
  const { f, L } = wall([a[0], a[1]], [b[0], b[1]]),
    z = a[2]
  m.face([f.at(0, z - 0.02, 0), f.at(0, z - 0.02, -0.5), f.at(L, z - 0.02, -0.5), f.at(L, z - 0.02, 0)].reverse(), SOFFIT)
  f.panel(m, 0, z - 0.02, L, z + 0.03, 0, SOFFIT)
  if (fine) tube(m, [f.at(-0.05, z, 0.075), f.at(L + 0.05, z, 0.075)], 0.075, 8, GUTTER, true)
}

export function roof(out: Part, fine: boolean) {
  const m = out.m
  m.solid = false
  m.wear = 0.5
  const tiles = (...g: G[]) => m.face(g.map(q), TILE)
  // towards the lake: below the kink, above it
  tiles(EE, [3.4, 7, 66.37], [V0, VT, VZ], [V1, VT, VZ], [27.6, 7, 66.37], EW, KW, KE)
  tiles(KE, KW, RW, RE)
  // the hips
  tiles(KE, KE2, EE2, EE)
  tiles(RE, KE2, KE)
  tiles(KW, EW, EW2, KW2)
  tiles(RW, KW, KW2)
  // the back as it was, left and right of the part that was raised
  tiles(RE, [8.05, 22.4, 69], KE2)
  tiles(KE2, [8.05, 22.4, 69], [6.8, 26.8, 66.37], EE2)
  tiles(RW, KW2, [28.2, 22.4, 69])
  tiles([28.2, 22.4, 69], KW2, EW2, [29.4, 26.2, 66.37])
  // the raised part and its two sides
  tiles(RE, RW, BW, BE)
  tiles(BE, BW, BW2, BE2)
  m.face([q(RE), q(BE), q([8.05, 22.4, 68.9])], HUNG)
  m.face([q(BE), q(BE2), q([6.8, 26.8, 66.3]), q([8.05, 22.4, 68.9])], HUNG)
  m.face([q(RW), q([28.2, 22.4, 68.9]), q(BW)], HUNG)
  m.face([q(BW), q([28.2, 22.4, 68.9]), q([29.4, 26.2, 66.3]), q(BW2)], HUNG)
  if (fine) {
    const k: Paint = { mat: 'paint', tint: '#7a4335' }
    for (const [a, b] of [
      [RE, RW],
      [RE, KE],
      [KE, EE],
      [RW, KW],
      [KW, EW],
      [RE, KE2],
      [KE2, EE2],
      [RW, KW2],
      [KW2, EW2],
    ]) {
      // ridge tiles: each one laps over the next
      const [x, y] = [q(a), q(b)],
        l = Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]),
        n = Math.round(l / 0.36)
      for (let i = 0; i < n; i++) {
        const at = (w: number, up: number): V3 => [x[0] + (y[0] - x[0]) * w, x[1] + (y[1] - x[1]) * w, x[2] + (y[2] - x[2]) * w + up]
        tube(m, [at(i / n, 0.0), at((i + 1.1) / n, 0.035)], 0.1, 6, { ...k, k: 0.92 + ((i * 7) % 5) * 0.03 })
      }
    }
  }
  // eaves
  eave(m, [EE[0], 7, 66.37], [3.4, 7, 66.37], fine)
  eave(m, [27.6, 7, 66.37], [EW[0], 7, 66.37], fine)
  eave(m, EE2, EE, fine)
  eave(m, EW, EW2, fine)
  eave(m, BW2, BE2, fine)

  // ---- the walls below
  for (const [a, b, top] of [
    [[0.5, 7.4], [V0 - 0.3, 7.4], 66.58],
    [[V1 + 0.3, 7.4], [34.4, 7.4], 66.58],
    [[34.4, 7.4], [35.05, 26], 66.6],
    [[35.05, 26], [29.3, 26], 66.6],
    [[29.3, 26], [6.9, 26.5], 68.9],
    [[6.9, 26.5], [0.85, 26.6], 66.6],
    [[0.85, 26.6], [0.5, 7.4], 66.58],
  ] as const) {
    const { f, L } = wall(a as V2, b as V2)
    f.panel(m, 0, 57.4, L, top, 0, WHITE)
    bump(out, f, 0, 57.4, L, top)
  }

  // the veranda's glass stands a hand before these walls
  for (const [a, b] of [
    [
      [V0 - 0.3, 7.42],
      [V0 - 0.3, 7.18],
    ],
    [
      [V1 + 0.3, 7.18],
      [V1 + 0.3, 7.42],
    ],
  ] as const) {
    const e = wall(a as unknown as V2, b as unknown as V2)
    e.f.panel(m, 0, 62.8, e.L, 66.6, 0, ZINC)
  }
  veranda(out, fine)
  dormers(out, fine)
  const [x, y] = P(14.0, 18.9)
  chimney(out, x, y, 73, 75.95, 1.05, 0.75, 0.72, { mat: 'brick', tint: '#7a4a3c' }, 3)
  if (fine)
    for (const [s, t, z] of [
      [17.5, 18.6, 73.8],
      [18.2, 18.5, 73.9],
      [30.1, 11.9, 69.9],
    ] as const)
      tube(m, [Q(s, t, z - 0.3), Q(s, t, z + 0.45)], 0.07, 8, LID, true)
}

/** A flat lean-to over the terrace: a zinc roof on slim posts, glass doors in the shade behind them. */
function veranda(out: Part, fine: boolean) {
  const m = out.m,
    top: Paint = { mat: 'roof-flat', tint: '#7c8079' }
  m.face([Q(V0, VE, VL), Q(V1, VE, VL), Q(V1, VT, VZ), Q(V0, VT, VZ)], top)
  for (const g of [
    [q([3.4, 7, 66.37]), Q(V0, VE, VL), Q(V0, VT, VZ)],
    [Q(V1, VT, VZ), Q(V1, VE, VL), q([27.6, 7, 66.37])],
  ]) {
    m.face(g, top)
    m.face(
      [...g].reverse().map(([x, y, z]): V3 => [x, y, z - 0.03]),
      SOFFIT,
    )
  }
  const { f, L } = wall([V0, VE], [V1, VE])
  // from the top: gutter, a dark board, the pale beam the posts carry
  f.panel(m, 0, VL - 0.2, L, VL, 0, { mat: 'paint', tint: '#3f3b39' })
  // its underside runs down to the foot of the tiles
  const foot = 66.43
  m.face([f.at(0, VL - 0.2, 0), f.at(0, foot, -1.05), f.at(L, foot, -1.05), f.at(L, VL - 0.2, 0)], {
    mat: 'paint',
    tint: '#4d4947',
  })
  if (fine) tube(m, [f.at(0, VL - 0.02, 0.07), f.at(L, VL - 0.02, 0.07)], 0.07, 8, GUTTER, true)
  f.block(m, 0, VL - 0.42, L, VL - 0.33, -0.34, -0.26, { mat: 'paint', tint: '#c3c5c1' })
  const g = wall([V0 - 0.3, 7.2], [V1 + 0.3, 7.2]),
    n = 14,
    w = g.L / n
  g.f.panel(m, 0, 62.9, g.L, VL, -0.12, { mat: 'plain', tint: '#1b1d1d' })
  for (let i = 0; i < n; i++) {
    const u = i * w
    // it lies deep in the shade of the roof, where no sky is mirrored: dark sheets, not windows
    g.f.panel(m, u + 0.03, 63.05, u + w - 0.03, 66.9, -0.02, { mat: 'lacquer', tint: '#23292a' })
    if (fine) g.f.block(m, u, 65.95, u + w, 66.02, -0.04, 0.03, ZINC)
    if (fine) g.f.block(m, u - 0.04, 62.95, u + 0.04, 66.95, -0.05, 0.05, ZINC)
  }
  // slabs of frosted glass stand across between the posts
  for (let i = 0; i <= n; i++) {
    const u = Math.min(L - 0.04, Math.max(0.04, (i * L) / n))
    f.block(m, u - 0.035, 63, u + 0.035, VL - 0.33, -0.34, -0.26, GUTTER)
    if (fine && i % 2) f.block(m, u - 0.012, 63.15, u + 0.012, 65.9, -0.95, -0.34, { mat: 'paint', tint: '#8c9192' })
  }
}

function dormers(out: Part, fine: boolean) {
  const pair = (w: number, h: number, n = 2): Win => ({
      w,
      h,
      sashes: Array.from({ length: n }, () => 1 / n),
      frame: '#dddcd7',
      e: 0.065,
      deep: 0.07,
      side: ZINC,
      sill: { mat: 'metal', tint: '#c3c6c5' },
      ledge: [0.07, 0.04, 0.02],
      room: 'dark',
    }),
    /** Zinc round the window, tiles hung on the sides, a lid that bends down a little at both ends. */
    one = (
      f: Face,
      u: number,
      w: number,
      v0: number,
      v1: number,
      eave: number,
      tan: number,
      win: ReturnType<typeof windows>,
      lift = 0.1,
    ) => {
      dormerBox(
        out,
        f,
        { u0: u - w / 2, u1: u + w / 2, v0, v1, eave, tan, skin: ZINC, cheek: HUNG, lid: LID, list: [win(u, v0 + lift)], over: 0.17 },
        fine,
      )
      if (!fine) return
      const d = -(v0 - eave) / tan
      // seams on the corners and the raised edge of the lid
      for (const e of [u - w / 2, u + w / 2 - 0.05]) f.block(out.m, e, v0, e + 0.05, v1, d, d + 0.03, { mat: 'paint', tint: '#6d7578' })
      f.block(out.m, u - w / 2 - 0.19, v1 + 0.02, u + w / 2 + 0.19, v1 + 0.1, d + 0.16, d + 0.19, { mat: 'metal', tint: '#7f8688' })
      for (let x = u - w / 2; x <= u + w / 2 + 0.01; x += w / 3)
        f.block(out.m, x - 0.012, v1 + 0.12, x + 0.012, v1 + 0.15, -(v1 - eave) / tan - 0.2, d + 0.16, LID)
    },
    small = windows(pair(1.42, 1.48), fine),
    low = windows(pair(1.42, 1.15), fine),
    wide = windows(pair(3.7, 1.3, 4), fine),
    back = windows(pair(1.42, 0.9), fine)
  // five towards the lake
  const a = wall([KE[0], KE[1]], [KW[0], KW[1]])
  for (const s of [10.45, 13.85, 17.25, 20.65, 24.05]) one(a.f, s - KE[0], 1.9, 69.55, 71.28, 69, 6.6 / 5.5, small, 0.12)
  // the western hip: four above the roof of the hall and a wide one higher up
  const w1 = wall([EW[0], EW[1]], [EW2[0], EW2[1]]),
    w2 = wall([KW[0], KW[1]], [KW2[0], KW2[1]])
  for (const t of [11.3, 14.8, 18.1, 21.4]) one(w1.f, t - 7, 1.9, 67, 68.4, 66.37, 2.63 / 2.33, low)
  one(w2.f, 5.1, 4.2, 70, 71.6, 69, 0.99, wide, 0.12)
  // the eastern one above the foyer
  const e1 = wall([EE2[0], EE2[1]], [EE[0], EE[1]]),
    e2 = wall([KE2[0], KE2[1]], [KE[0], KE[1]])
  for (const t of [13.8, 17.3, 20.5]) one(e1.f, 26.8 - t, 1.9, 67.3, 68.72, 66.37, 2.63 / 3.4, low)
  one(e2.f, 22.4 - 16.95, 4.2, 70.2, 71.85, 69, 1.21, wide, 0.14)
  // two windows lie flat in the lake side, west of the veranda
  if (fine) {
    const lake = wall([EE[0], 7], [EW[0], 7])
    roofWindow(out, lake.f, 29.58 - EE[0], 1.3, 66.37, 2.63 / 4.2, 1.15, 1.3)
    roofWindow(out, lake.f, 32.6 - EE[0], 1.8, 66.37, 2.63 / 4.2, 0.55, 0.75)
    // two white cowls behind the ridge
    for (const s of [20.3, 21.3])
      lathe(
        out.m,
        Q(s, 17.9, 74.4),
        [
          [0.16, 0],
          [0.16, 0.95],
          [0.27, 1],
          [0.27, 1.2],
          [0, 1.28],
        ],
        10,
        { mat: 'paint', tint: '#d5d6d1' },
      )
  }
  // and the back
  const b1 = wall([29.4, 26.6], [6.8, 26.6]),
    b2 = wall([28.2, 22.2], [8.1, 22.2])
  for (const s of [11.45, 14.88, 18.41, 21.6]) one(b1.f, 29.4 - s, 1.9, 70.2, 71.3, 68.8, 0.4545, back, 0.08)
  for (const s of [10.43, 23.1]) one(b2.f, 28.2 - s, 1.9, 72.3, 73.35, 70.8, 0.87, back, 0.06)
}
