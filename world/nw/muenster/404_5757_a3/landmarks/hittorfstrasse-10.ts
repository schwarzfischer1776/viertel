// Hittorfstraße 10 (about 1910): a villa of cream plaster on a high rough plinth. Below, the windows and the door stand in white round-headed
// fields; above a ledge the upper floor under very wide white eaves, a steep red tent of a roof and a dormer with three small windows.
//
// MEASURED: on photo B of 2019, laid flat on the surveyed corners and levels from the drive, about 4 cm; steps on photos A to C and the aerial
// picture, about 15 cm; the south side on the drive, about 20 cm. GUESSED: the north side, the back.
import type { Paint, V2 } from '../../../../../kit/mesh.ts'
import type { Face } from '../../../../../kit/shapes.ts'
import type { Part } from '../../../../../kit/landmark.ts'
import { bar, BARE, body, box2, bump, chimney, clinker, foot, house, lantern, letters, line, overhang, pipe, rect, roofWindow, skin, windows, type P3, type Win } from './fronts.ts' // prettier-ignore
import { shift, spot, steps } from './plain.ts'
import { bow, cutout, edges, facet, trim } from './stuck.ts'

const Z = 62.03,
  { f, L } = line([205.98, 237.98], [213.17, 226.53], Z),
  CREAM: Paint = { mat: 'plaster', tint: '#cbc1a2' },
  WHITE: Paint = { mat: 'plaster', tint: '#cfcec8' },
  ROUGH: Paint = { mat: 'plaster', tint: '#98979a' },
  LEDGE: Paint = { mat: 'plaster', tint: '#a9a9ab' },
  TILE: Paint = { mat: 'roof-tile', tint: '#a8523f' },
  SLATE: Paint = { mat: 'roof-slate', tint: '#55575b' },
  GUTTER: Paint = { mat: 'metal', tint: '#2f3a36' },
  CAP: Paint = { mat: 'stone', tint: '#7d6f5c' },
  FRAME = '#e0dfd9',
  C = L / 2,
  P = 2.62, // top of the plinth
  E = 9.2 // under the eaves

const arch = (u0: number, v0: number, u1: number, v: number, rise: number, fine: boolean): V2[] => [
  [u0, v0],
  [u1, v0],
  ...bow(u0, u1, rise, fine ? 18 : 6)
    .map(([u, d]): V2 => [u, v + d])
    .reverse(),
]

export function no10(fine: boolean) {
  const q = (u: number, d: number, v: number): P3 => [u, d, v],
    W = L,
    B = -15.42,
    V = 9.55, // the roof leaves the wall here, climbs gently to K and then steeply
    K = 1.3,
    KV = 10.75,
    RV = 16.87,
    R0 = -5.4,
    R1 = -10.1,
    k = 1.1,
    out = house(
      body('h10', f, box2(0, 0, W, B), [
        [q(0, 0, V), q(W, 0, V), q(W - k, -K, KV), q(k, -K, KV)],
        [q(k, -K, KV), q(W - k, -K, KV), q(C, R0, RV)],
        [q(W, 0, V), q(W, B, V), q(W - k, B + K, KV), q(W - k, -K, KV)],
        [q(W - k, -K, KV), q(W - k, B + K, KV), q(C, R1, RV), q(C, R0, RV)],
        [q(W, B, V), q(0, B, V), q(k, B + K, KV), q(W - k, B + K, KV)],
        [q(W - k, B + K, KV), q(k, B + K, KV), q(C, R1, RV)],
        [q(0, B, V), q(0, 0, V), q(k, -K, KV), q(k, B + K, KV)],
        [q(k, B + K, KV), q(k, -K, KV), q(C, R0, RV), q(C, R1, RV)],
      ]),
      {
        ...BARE,
        style: 'altbau-plaster',
        wall: CREAM,
        base: ROUGH,
        baseH: P - 0.1,
        roof: TILE,
        eave: 0.02,
        verge: 0,
        floors: 2,
        lift: 2.7,
        ground: 3.8,
        storey: 3,
        win: { frame: FRAME, w: 1.15, h: 1.75, sashes: 2, transom: 0.68, bars: [2, 2] },
      },
      [[spot(f, 0, 0), spot(f, W, 0)], [spot(f, W, 0), spot(f, W, B)], [spot(f, 0, B), spot(f, 0, 0)]], // prettier-ignore
      fine,
    ),
    m = out.m,
    w: Omit<Win, 'w' | 'h'> = {
      frame: FRAME,
      e: 0.085,
      deep: 0.14,
      side: WHITE,
      sill: WHITE,
      ledge: [0.04, 0.06, 0.04],
      shutter: '#b9b9b2',
    },
    up = windows({ ...w, side: CREAM, w: 1.18, h: 1.78, light: 0.66, lights: [2, 2], bars: [2, 3] }, fine),
    low = windows({ ...w, w: 1.16, h: 1.74, light: 0.68, lights: [2, 2], bars: [2, 3] }, fine),
    cellar = windows({ ...w, side: WHITE, w: 1.08, h: 0.78, bars: [2, 2], deep: 0.1, ledge: [0, 0.05, 0] }, fine),
    AXES = [1.85, 4.0, C, 2 * C - 4.0, 2 * C - 1.85],
    SHUT = [0, 0.3, 0, 0, 0.62]

  /** A wall: plinth, ledge, fields with round heads, a second ledge. `gaps` leaves the ledge out where the door stands. */
  const wall = (g: Face, l: number, low1: readonly number[], up1: readonly number[], base: readonly number[], door: number | null) => {
    const fields = low1.map(u => arch(u - 0.75, P + 0.02, u + 0.75, 4.72, 0.68, fine)),
      port = door === null ? [] : [arch(door - 0.88, 1.43, door + 0.88, 4.6, 0.8, fine)]
    skin(out, g, rect(0, P, l, E), CREAM, [...up1.map(u => up(u, 6.56)), ...[...fields, ...port.map(r => r.map(([u, v]): V2 => [u, Math.max(v, P)]))].map(cutout)], fine, 0, 0.3) // prettier-ignore
    skin(out, g, rect(0, -0.6, l, P), ROUGH, [...base.map(u => cellar(u, 0.36)), ...port.map(r => cutout([r[0], r[1], [r[1][0], P - 0.001], [r[0][0], P - 0.001]]))], fine, 0.07, 0.3) // prettier-ignore
    bump(out, g, 0, -0.6, l, E)
    for (const u of [-0.07, l]) g.block(m, u, -0.6, u + 0.07, P - 0.16, 0, 0.07, ROUGH)
    // the white fields lie a finger deep, the windows deeper
    const deep = shift(g, -0.05)
    fields.forEach((r, i) => {
      skin(out, deep, r, WHITE, [low(low1[i], P + 0.14, SHUT[i % 5])], fine, 0, 0)
      if (fine) edges(m, g, r, 0.05, WHITE)
    })
    const cuts = door === null ? [[0, l]] : [[0, door - 0.9], [door + 0.9, l]] // prettier-ignore
    for (const [a, b] of cuts) {
      trim(out, g, [[a, 0], [b, 0]], P - 0.17, [[0.07, 0], [0.11, 0.02], [0.11, 0.06], [0.16, 0.1], [0.16, 0.15], [0, 0.21]], LEDGE, fine) // prettier-ignore
    }
    trim(out, g, [[0, 0], [l, 0]], 6.27, [[0, 0], [0.04, 0.01], [0.04, 0.07], [0.1, 0.13], [0.1, 0.19], [0, 0.24]], LEDGE, fine) // prettier-ignore
  }
  wall(f, W, [AXES[0], AXES[1], AXES[3], AXES[4]], AXES, [1.85, 4.0, AXES[3], AXES[4]], C)
  const s = facet(f, [W, 0], [W, B]),
    n = facet(f, [0, B], [0, 0])
  wall(s.f, s.L, [6.7, 11.4], [6.7, 9.1, 12], [3, 6.7, 11.4], null)
  wall(n.f, n.L, [3.2, 9.4], [3.2, 6.4, 9.4], [3.2, 9.4], null)

  // ---- the door, deep in its white arch
  {
    const deep = shift(f, -0.3),
      ring = arch(C - 0.88, 1.43, C + 0.88, 4.6, 0.8, fine)
    if (fine) edges(m, f, ring, 0.3, WHITE)
    m.face(ring.map(([u, v]) => deep.at(u, v)), WHITE) // prettier-ignore
    const PAINT: Paint = { mat: 'paint', tint: FRAME },
      look = (ww: number, h: number, bars: [number, number]) => ({
        w: ww,
        h,
        sill: 0,
        sashes: 1,
        transom: 0,
        bars,
        frame: FRAME,
        fw: 0.03,
        deep: 0,
        arch: 0,
        room: 'hall' as const,
      })
    deep.block(m, C - 0.74, 1.43, C + 0.74, 4.5, 0, 0.05, PAINT)
    deep.block(m, C - 0.62, 1.43, C + 0.62, 4.36, 0.05, 0.08, { mat: 'paint', tint: '#d3d2cc' })
    for (const e of [-1, 1])
      out.panes.add(deep, C + (e < 0 ? -0.55 : 0.02), 3.62, C + (e < 0 ? -0.02 : 0.55), 4.28, 0.082, look(0.53, 0.66, [2, 2]), 0.3)
    out.panes.add(deep, C - 0.4, 2.16, C + 0.4, 3.4, 0.082, look(0.8, 1.24, [1, 1]), 0.6)
    if (fine) {
      for (const u of [C - 0.28, C, C + 0.28]) deep.block(m, u - 0.014, 3.62, u + 0.014, 4.28, 0.08, 0.1, PAINT)
      deep.block(m, C - 0.55, 3.94, C + 0.55, 3.965, 0.08, 0.1, PAINT)
      // the grille: a frame, and circles that cut each other
      const [cx, IRON] = [C, { mat: 'paint', tint: '#dcdcd7' } as Paint]
      for (const [a, b] of [[[-0.4, 2.16], [0.4, 2.16]], [[-0.4, 3.4], [0.4, 3.4]], [[-0.4, 2.16], [-0.4, 3.4]], [[0.4, 2.16], [0.4, 3.4]], [[-0.3, 2.26], [0.3, 2.26]], [[-0.3, 3.3], [0.3, 3.3]], [[-0.3, 2.26], [-0.3, 3.3]], [[0.3, 2.26], [0.3, 3.3]], [[0, 2.26], [0, 3.3]], [[-0.15, 2.26], [-0.15, 3.3]], [[0.15, 2.26], [0.15, 3.3]]] as [V2, V2][]) bar(m, deep, [cx + a[0], a[1]], [cx + b[0], b[1]], 0.014, 0.085, 0.1, IRON) // prettier-ignore
      for (const [u, v] of [
        [0, 2.52],
        [0, 2.78],
        [0, 3.04],
        [-0.15, 2.65],
        [0.15, 2.65],
        [-0.15, 2.91],
        [0.15, 2.91],
      ])
        // prettier-ignore
        for (let i = 0; i < 12; i++) {
          const [a, b] = [(i * Math.PI) / 6, ((i + 1) * Math.PI) / 6],
            r = 0.15
          bar(m, deep, [cx + u + Math.cos(a) * r, v + Math.sin(a) * r], [cx + u + Math.cos(b) * r, v + Math.sin(b) * r], 0.014, 0.085, 0.1, IRON)
        }
      for (const [y, e] of [[1.62, 0.32], [1.74, 0.4], [1.86, 0.46]]) deep.block(m, C - e, y, C + e, y + 0.03, 0.08, 0.1, PAINT) // prettier-ignore
      deep.block(m, C - 0.55, 2.4, C - 0.5, 2.7, 0.08, 0.14, { mat: 'metal', tint: '#b89a52' })
    }
    out.hit.face([deep.at(C - 0.9, 1.4), deep.at(C + 0.9, 1.4), deep.at(C + 0.9, 5), deep.at(C - 0.9, 5)], 'plain')
  }
  // ---- the steps between two walls that fall towards the street
  steps(out, f, C - 1.05, C + 1.05, 1.43, 9, 0.35, { mat: 'stone', tint: '#6f6a61' }, -0.5)
  for (const e of [-1, 1]) {
    const [u0, u1] = [C + e * 1.05, C + e * 1.72].sort((a, b) => a - b),
      line2: V2[] = [[0, 2.36], [0.35, 2.36], [1.75, 1.66], [2.25, 1.66]] // prettier-ignore
    for (const [u, side] of [
      [u0, -1],
      [u1, 1],
    ] as const) {
      // prettier-ignore
      const r = [f.at(u, -0.5, 0), ...line2.map(([d, v]) => f.at(u, v, d)), f.at(u, -0.5, 2.25)]
      m.face(side < 0 ? r : r.reverse(), CREAM)
      out.hit.face(side < 0 ? r : r.reverse(), 'plain')
    }
    f.block(m, u0, -0.5, u1, 1.66, 0, 2.25, CREAM)
    f.block(out.hit, u0, -0.5, u1, 1.7, 0, 2.25, 'plain')
    for (let i = 0; i < 3; i++) {
      const [[d0, v0], [d1, v1]] = [line2[i], line2[i + 1]],
        [a, b] = [u0 - 0.07, u1 + 0.07],
        ex = i === 2 ? 0.08 : 0
      m.paint(CAP)
      m.face([f.at(a, v1 + 0.12, d1 + ex), f.at(b, v1 + 0.12, d1 + ex), f.at(b, v0 + 0.12, d0), f.at(a, v0 + 0.12, d0)])
      for (const [u, side] of [
        [a, -1],
        [b, 1],
      ] as const) {
        // prettier-ignore
        const r = [f.at(u, v0, d0), f.at(u, v0 + 0.12, d0), f.at(u, v1 + 0.12, d1 + ex), f.at(u, v1, d1 + ex)]
        m.face(side < 0 ? r.reverse() : r)
      }
      if (i === 2) m.face([f.at(a, v1, d1 + ex), f.at(b, v1, d1 + ex), f.at(b, v1 + 0.12, d1 + ex), f.at(a, v1 + 0.12, d1 + ex)])
    }
  }

  // ---- eaves: white boards, a white front, a dark gutter
  overhang(
    out,
    [spot(f, 0, B), spot(f, 0, 0), spot(f, W, 0), spot(f, W, B)],
    Z + V,
    0.95,
    0.42,
    WHITE,
    fine,
    { mat: 'paint', tint: '#d5d5d0' },
    GUTTER,
  )

  // ---- the dormer over the door
  const DF = -0.45,
    [d0, d1] = [C - 2.05, C + 2.05],
    g = shift(f, DF),
    pane = windows({ ...w, side: WHITE, w: 0.72, h: 0.98, sashes: [1], bars: [3, 3], e: 0.06, deep: 0.1, sill: GUTTER }, fine),
    DV = 12.0
  skin(
    out,
    g,
    rect(d0, 9.7, d1, DV),
    CREAM,
    [-1.2, 0, 1.2].map(u => pane(C + u, 10.5)),
    fine,
    0,
    0,
  )
  if (fine) for (const [a, b] of [[d0, C - 1.62], [C - 0.78, C - 0.42], [C + 0.42, C + 0.78], [C + 1.62, d1]]) g.block(m, a, 10.35, b, DV - 0.3, 0, 0.05, WHITE) // prettier-ignore
  g.block(m, d0 - 0.02, 10.2, d1 + 0.02, 10.36, 0, 0.06, { mat: 'metal', tint: '#5d3b33' })
  for (const [u, side] of [
    [d0, -1],
    [d1, 1],
  ] as const) {
    // prettier-ignore
    const r = [f.at(u, 9.7, DF), f.at(u, DV, DF), f.at(u, DV, -3.2), f.at(u, 9.7, -3.2)]
    m.face(side < 0 ? r : r.reverse(), CREAM)
  }
  {
    const o = 0.42,
      [a, b] = [d0 - o, d1 + o],
      fr = DF + o,
      ridge = 13.75,
      y = DF - 2.0
    m.paint(TILE)
    m.face([f.at(a, DV + 0.16, fr), f.at(b, DV + 0.16, fr), f.at(C, ridge, y)])
    m.face([f.at(b, DV + 0.16, fr), f.at(b, DV + 0.16, -4), f.at(C, ridge, -4), f.at(C, ridge, y)])
    m.face([f.at(a, DV + 0.16, -4), f.at(a, DV + 0.16, fr), f.at(C, ridge, y), f.at(C, ridge, -4)])
    trim(out, f, [[a, -3.4], [a, fr], [b, fr], [b, -3.4]], DV - 0.1, [[-o, 0], [0, 0], [0, 0.24]], { mat: 'paint', tint: '#d5d5d0' }, false) // prettier-ignore
    trim(out, f, [[a, -3.4], [a, fr], [b, fr], [b, -3.4]], DV + 0.08, [[0, 0], [0.1, 0.02], [0.1, 0.11], [0, 0.12]], GUTTER, fine) // prettier-ignore
  }
  // two of slate to the south
  for (const c of [3.45, 12.1]) {
    const t = shift(s.f, -0.7),
      [u0, u1, v0, v1] = [c - 0.95, c + 0.95, 9.9, 12.0]
    skin(out, t, rect(u0, v0, u1, v1), SLATE, [pane(c - 0.42, 10.6), pane(c + 0.42, 10.6)], fine, 0, 0)
    for (const [u, side] of [
      [u0, -1],
      [u1, 1],
    ] as const) {
      // prettier-ignore
      const r = [s.f.at(u, v0, -0.7), s.f.at(u, v1, -0.7), s.f.at(u, v1, -2.9), s.f.at(u, v0, -2.9)]
      m.face(side < 0 ? r : r.reverse(), SLATE)
    }
    s.f.block(m, u0 - 0.2, v1, u1 + 0.2, v1 + 0.14, -3.1, -0.45, SLATE)
  }
  const turn = Math.atan2(f.t[1], f.t[0]),
    [cx, cy] = spot(f, 7.9, -9.1)
  chimney(out, cx, cy, Z + 15, Z + 18, 1.2, 1.5, turn, clinker('#83503f'))
  if (fine) {
    for (const d of [4.6, 7.0]) roofWindow(out, n.f, d + 1.5, 2.2, 9.8, 1.07, 0.7, 0.95)
    for (const e of [-1, 1]) lantern(out, f, C + e * 1.1, 3.55)
    letters(out, f, C + 1.13, 3.12, 0.17, 0.2, '10', '#b9b8b0', 0.02)
    pipe(out, s.f, 0.16, V - 0.45, 0, 0.9, { mat: 'paint', tint: '#57463d' })
    pipe(out, n.f, n.L - 0.16, V - 0.45, 0, 0.9, { mat: 'paint', tint: '#3a322f' })
    for (const x of [f, s.f, n.f]) foot(out, x, x === f ? W : s.L, 0.45)
  }
  return out
}
export type { Part }
