// Hittorfstraße 7 and 9 (about 1930): twins, mirrored at the wall between them. Red clinker, windows in flat frames of pale stone, a tall
// stair window under a shallow arch, the door deep in a white reveal, small dormers with a curved top under a wide eaves.
//
// MEASURED: on the drive of 2026 from two places each, corrected to the surveyed ends of the houses, about 8 cm; dormers and chimneys on the
// aerial picture. GUESSED: the back.
import type { Paint, V2 } from '../../../../../kit/mesh.ts'
import type { Face } from '../../../../../kit/shapes.ts'
import type { Part } from '../../../../../kit/landmark.ts'
import { bar, BARE, body, box2, bump, chimney, clinker, foot, house, line, number, odd, overhang, pipe, rect, roofWindow, skin, tubeAt, windows, type P3, type Slope, type Win } from './fronts.ts' // prettier-ignore
import { open, shift, spot, steps, surround } from './plain.ts'
import { cutout, edges, facet } from './stuck.ts'

const TINT = '#67423b',
  BRICK = clinker(TINT),
  STONE: Paint = { mat: 'stone', tint: '#9a9080' },
  TILE: Paint = { mat: 'roof-tile', tint: '#3c3a37' },
  SLATE: Paint = { mat: 'roof-slate', tint: '#45454a' },
  BOARD: Paint = { mat: 'wood', tint: '#4a3a33' },
  GUTTER: Paint = { mat: 'metal', tint: '#5f5a55' },
  PALE: Paint = { mat: 'plaster', tint: '#b9b2a4' },
  FRAME = '#dfded8',
  W = 11.24

/** An arch that is hardly curved, as a ring for a wall: from the lower left corner round. */
export const flatArch = (u0: number, v0: number, u1: number, v: number, rise: number, n = 8): V2[] => [
  [u0, v0],
  [u1, v0],
  ...Array.from({ length: n + 1 }, (_, i): V2 => {
    const t = i / n
    return [u1 + (u0 - u1) * t, v + rise * 4 * t * (1 - t)]
  }),
]
/** A band of stone round such an opening. */
export function archBand(out: Part, f: Face, ring: readonly V2[], e: number, d: number, p: Paint) {
  const c: V2 = [(ring[0][0] + ring[1][0]) / 2, ring[2][1]],
    o = ring.map(([u, v], i): V2 => [
      u +
        Math.sign(u - c[0]) *
          e *
          (i < 2 || i === 2 || i === ring.length - 1 ? 1 : Math.min(1, Math.abs(u - c[0]) / Math.abs(ring[2][0] - c[0]))),
      i < 2 ? v : v + e,
    ])
  out.m.paint(p)
  for (let i = 1; i < ring.length; i++) {
    const j = (i + 1) % ring.length
    out.m.face([f.at(...ring[i], d), f.at(...o[i], d), f.at(...o[j], d), f.at(...ring[j], d)])
    out.m.face([f.at(...o[i], d), f.at(...o[i], 0), f.at(...o[j], 0), f.at(...o[j], d)])
  }
}
/** A small dormer with a white front under a shallow curve and sides of slate. */
export function curved(
  out: Part,
  f: Face,
  s: Slope,
  u: number,
  v: number,
  w: number,
  h: number,
  rise: number,
  fine: boolean,
  cheek: Paint,
  front: Paint,
  win: Partial<Win> = {},
) {
  const d = s.at - (v - s.eave) / s.tan,
    g = shift(f, d),
    m = out.m,
    ring = flatArch(u - w / 2, v, u + w / 2, v + h, rise, fine ? 8 : 2),
    back = (y: number) => s.at - (y - s.eave) / s.tan - d
  skin(out, g, ring, front, [windows({ w: w - 0.34, h: h - 0.22, sashes: [0.5, 0.5], frame: FRAME, e: 0.05, deep: 0.05, side: front, sill: GUTTER, ...win }, fine)(u, v + 0.14)], fine, 0, 0) // prettier-ignore
  for (const k of [-1, 1]) {
    const e = u + (k * w) / 2,
      q = [g.at(e, v, 0), g.at(e, v + h, 0), g.at(e, v + h, back(v + h))]
    m.face(k < 0 ? q : q.reverse(), cheek)
  }
  const top = ring.slice(2)
  for (let i = 0; i + 1 < top.length; i++) {
    const [a, b] = [top[i], top[i + 1]]
    m.face(
      [
        g.at(a[0], a[1] + 0.03, 0.1),
        g.at(a[0], a[1] + 0.03, back(a[1]) - 0.1),
        g.at(b[0], b[1] + 0.03, back(b[1]) - 0.1),
        g.at(b[0], b[1] + 0.03, 0.1),
      ],
      cheek,
    )
    if (fine) bar(m, g, a, b, 0.07, 0, 0.1, front)
  }
}

function twin(fine: boolean, id: string, f: Face, mirror: boolean): Part {
  // everything is said for no. 9: u from its left end
  const X = (u: number) => (mirror ? W - u : u),
    span = (a: number, b: number): [number, number] => (mirror ? [W - b, W - a] : [a, b]),
    H = mirror ? 0.17 : 0, // no. 7 has its floors higher above its own pavement, which lies lower
    // one roof over both houses: eaves and ridge have one height above the sea
    E = 69.21 - f.o[2],
    R = 75.03 - f.o[2],
    S: Slope = { at: 0, eave: E, tan: (R - E) / 5.98 },
    hip = mirror ? 3.67 : 7.79,
    q = (u: number, d: number, v: number): P3 => [u, d, v],
    back = -11.84,
    roofs: P3[][] = mirror
      ? [
          [q(0, 0, E), q(W, 0, E), q(W, -5.98, R), q(hip, -5.98, R)],
          [q(W, back, E), q(0, back, E), q(hip, -5.98, R), q(W, -5.98, R)],
          [q(0, back, E), q(0, 0, E), q(hip, -5.98, R)],
        ]
      : [
          [q(0, 0, E), q(W, 0, E), q(hip, -5.98, R), q(0, -5.98, R)],
          [q(W, back, E), q(0, back, E), q(0, -5.98, R), q(hip, -5.98, R)],
          [q(W, 0, E), q(W, back, E), q(hip, -5.98, R)],
        ],
    out = house(
      body(id, f, box2(0, 0, W, back), roofs),
      {
        ...BARE,
        style: 'house-brick',
        wall: BRICK,
        roof: TILE,
        eave: 0.02,
        verge: 0,
        floors: 2,
        lift: 1.4,
        ground: 2.9,
        storey: 3.2,
        win: { frame: FRAME, w: 1.3, h: 1.45, sashes: 2, transom: 0, bars: [1, 1] },
      },
      mirror ? [open(f, 0, W, 0), [spot(f, 0, -11.84), spot(f, 0, 0)]] : [open(f, 0, W, 0), [spot(f, W, 0), spot(f, W, -11.84)]],
      fine,
    ),
    m = out.m,
    w: Omit<Win, 'w' | 'h'> = { frame: FRAME, e: 0.06, deep: 0.24, side: STONE, sill: STONE, ledge: [0.03, 0.05, 0] },
    wide = windows({ ...w, w: 1.68, h: 1.42, sashes: [0.33, 0.34, 0.33] }, fine),
    thin = windows({ ...w, w: 0.66, h: 1.45, sashes: [1] }, fine),
    tall = windows({ ...w, w: 0.66, h: 1.72, sashes: [1] }, fine),
    // the wall opens for a whole group; frames and posts of stone stand in it
    [t0, t1] = [1.3, 3.78],
    c = (i: number) => t0 + 0.14 + 0.33 + i * 0.77,
    door = flatArch(span(4.86, 6.52)[0], 0.86 + H, span(4.86, 6.52)[1], 2.72 + H, 0.16, fine ? 10 : 2),
    stair = flatArch(span(5.36, 6.05)[0], 3.62 + H, span(5.36, 6.05)[1], 6.5 + H, 0.07, fine ? 6 : 2),
    list = [
      ...[0, 1, 2].flatMap(i => [thin(X(c(i)), 5.18 + H), tall(X(c(i)), 1.94 + H, 0)]),
      wide(X(8.74), 5.18 + H),
      wide(X(8.74), 2.22 + H),
      cutout(stair),
      cutout(door),
    ]
  skin(out, f, rect(0, -0.6, W, E), BRICK, list, fine, 0, 0.3)
  bump(out, f, 0, -0.6, W, E)
  if (!fine) {
    f.panel(m, door[0][0], door[0][1], door[1][0], door[2][1], 0.02, PALE)
    f.panel(m, stair[0][0], stair[0][1], stair[1][0], stair[2][1], 0.02, { mat: 'plain', tint: '#39424a' })
    for (const [a, b, v0, v1] of [
      [t0, t1, 5.05, 6.72],
      [t0, t1, 1.8, 3.75],
      [7.77, 9.72, 5.05, 6.72],
      [7.77, 9.72, 2.1, 3.75],
    ]) {
      // prettier-ignore
      const [x, y] = span(a, b)
      f.panel(m, x, v0 + H, y, v1 + H, 0.012, STONE)
    }
  } else {
    odd(out, f, [0.05, 0, W - 0.05, E - 0.1], list, 0.13, ['#5b312a', '#8f5546', '#663a33'])
    // ---- frames of stone, flush with the brick, and the posts between three windows
    for (const [v0, v1] of [
      [5.18, 6.63],
      [1.94, 3.66],
    ]) {
      // prettier-ignore
      const [a, b] = span(t0, t1)
      f.block(m, a, v1 + H, b, v1 + H + 0.12, 0, 0.02, STONE)
      f.block(m, a, v0 + H - 0.14, b, v0 + H, 0, 0.025)
      for (const u of [t0 + 0.07, t0 + 0.855, t0 + 1.625, t1 - 0.07]) {
        const e = u < t0 + 0.1 || u > t1 - 0.1 ? 0.07 : 0.055
        f.block(m, X(u) - e, v0 + H, X(u) + e, v1 + H, 0, 0.02)
      }
    }
    for (const v of [5.18, 2.22]) surround(m, f, X(8.74) - 0.84, v + H, X(8.74) + 0.84, v + H + 1.42, 0.13, 0.02, STONE)
    archBand(out, f, stair, 0.13, 0.02, STONE)
    f.block(m, stair[0][0] - 0.13, 3.5 + H, stair[1][0] + 0.13, 3.62 + H, 0, 0.03, STONE)
    edges(m, f, stair, 0.22, STONE)
    archBand(out, f, door, 0.15, 0.03, STONE)
    edges(m, f, door, 0.72, PALE)
    // the stair: three panes one above the other
    const g = shift(f, -0.2),
      [a, b] = [stair[0][0], stair[1][0]]
    for (const [v0, v1] of [
      [3.62, 4.62],
      [4.62, 5.58],
      [5.58, 6.6],
    ]) {
      // prettier-ignore
      out.panes.add(g, a, v0 + H, b, v1 + H, 0, { w: b - a, h: v1 - v0, sill: 0, sashes: 1, transom: 0, bars: [1, 1], frame: FRAME, fw: 0.05, deep: 0, arch: 0, room: 'hall' }, v0 % 1) // prettier-ignore
      g.block(m, a, v0 + H - 0.01, b, v0 + H + 0.07, 0, 0.05, { mat: 'paint', tint: FRAME })
    }
    for (const u of [a, b - 0.05]) g.block(m, u, 3.62 + H, u + 0.05, 6.52 + H, 0, 0.05)
    // the door: white, two lights behind a lattice, under a shallow arch
    const k = shift(f, -0.7),
      WHITE: Paint = { mat: 'paint', tint: '#d9d9d5' },
      [x0, x1] = [door[0][0], door[1][0]],
      v = door[0][1]
    m.face(door.map(([u, y]) => k.at(u, y)), WHITE) // prettier-ignore
    const mid = (x0 + x1) / 2,
      leaf = (p: number, r: number, hand: number) => {
        k.block(m, p, v + 0.02, r, 2.6 + H, 0, 0.045, WHITE)
        const [e0, e1, h0, h1] = [p + 0.14, r - 0.14, v + 0.55, 2.42 + H]
        out.panes.add(k, e0, h0, e1, h1, 0.047, { w: e1 - e0, h: h1 - h0, sill: 0, sashes: 1, transom: 0, bars: [1, 1], frame: FRAME, fw: 0.02, deep: 0, arch: 0, room: 'hall' }, 0.4) // prettier-ignore
        const n = 7,
          IRON: Paint = { mat: 'paint', tint: '#a9abaa' }
        for (let i = 0; i < n; i++)
          for (const s of [1, -1]) {
            const y = h0 + ((i + 0.5) * (h1 - h0)) / n - 0.12
            bar(m, k, [e0, s > 0 ? y : y + 0.24], [e1, s > 0 ? y + 0.24 : y], 0.014, 0.05, 0.062, IRON)
          }
        k.block(m, hand > 0 ? r - 0.09 : p + 0.05, v + 0.95, hand > 0 ? r - 0.05 : p + 0.09, v + 1.15, 0.045, 0.09, {
          mat: 'metal',
          tint: '#3b3b3a',
        })
      }
    const s = mirror ? 1 : -1
    leaf(Math.min(mid - s * 0.02, x0 + 0.05 + (s > 0 ? 0 : 0.62)), s > 0 ? mid + 0.28 : x1 - 0.05, s)
    if (s > 0) leaf(mid + 0.32, x1 - 0.05, -1)
    else leaf(x0 + 0.05, mid - 0.2, 1)
    steps(out, f, x0 - 0.15, x1 + 0.15, v, 4, 0.5, { mat: 'stone', tint: '#8c887e' }, -0.3)
    // an iron lamp beside the door, the number, a pipe at the corner
    const l = X(7.05)
    bar(m, shift(f, 0.01), [l, 2.05 + H], [l, 2.62 + H], 0.03, 0, 0.03, { mat: 'metal', tint: '#2e2c2b' })
    f.block(m, l - 0.17, 2.6 + H, l + 0.17, 2.66 + H, 0.02, 0.36, { mat: 'metal', tint: '#2e2c2b' })
    f.block(m, l - 0.1, 2.36 + H, l + 0.1, 2.6 + H, 0.09, 0.29, { mat: 'plain', tint: '#b9ad8d' })
    number(out, f, X(5.68), 3.3 + H, mirror ? '7' : '9')
    foot(out, f, W, 0.5)
    // an iron rail and boxes with what is left of the summer's flowers
    if (mirror) {
      const [p, r] = span(t0 - 0.05, t1 + 0.05)
      for (const y of [2.12, 2.42]) tubeAt(out, f, [[p, y, 0.2], [r, y, 0.2]], 0.012, '#35302d') // prettier-ignore
      for (const u of [p, (p + r) / 2, r]) f.block(m, u - 0.01, 2.1, u + 0.01, 2.44, 0, 0.21, { mat: 'metal', tint: '#35302d' })
      for (let i = 0; i < 3; i++) f.block(m, X(c(i)) - 0.32, 2.12, X(c(i)) + 0.32, 2.28, 0.04, 0.19, { mat: 'concrete', tint: '#7d4f3b' })
    }
  }
  // ---- the free end
  {
    const g = mirror ? facet(f, [0, -11.84], [0, 0]) : facet(f, [W, 0], [W, -11.84]),
      Y = (u: number) => (mirror ? g.L - u : u), // distance from the street
      small = windows({ ...w, w: 0.5, h: 0.65, deep: 0.12, side: BRICK, sashes: [1] }, fine),
      ROWS = [3.05, 4.35, 5.2, 6.0],
      holes = [...[6.1, 3.0].flatMap(v => ROWS.map(d => small(Y(d), v))), wide(Y(8.6), 5.18 + H), wide(Y(8.6), 2.22 + H)]
    skin(out, g.f, rect(0, -0.6, g.L, E), BRICK, holes, fine, 0, 0.3)
    bump(out, g.f, 0, -0.6, g.L, E)
    if (fine) {
      odd(out, g.f, [0.05, 0, g.L - 0.05, E - 0.1], holes, 0.13, ['#5b312a', '#8f5546', '#663a33'])
      foot(out, g.f, g.L, 0.5)
      // bars before the small windows downstairs
      for (const d of ROWS)
        for (let i = 0; i < 3; i++)
          g.f.block(m, Y(d) - 0.16 + i * 0.16, 3.0, Y(d) - 0.146 + i * 0.16, 3.65, 0.01, 0.024, { mat: 'metal', tint: '#c9c7c0' })
    }
  }
  const round: V2[] = mirror ? [spot(f, 0, back), spot(f, 0, 0), spot(f, W, 0)] : [spot(f, 0, 0), spot(f, W, 0), spot(f, W, back)]
  overhang(out, round, f.o[2] + E, 0.62, S.tan * 0.55, BOARD, fine, BOARD, GUTTER)
  if (fine) pipe(out, f, X(W - 0.14), E - 0.3, 0, 0.6, GUTTER)
  // ---- on the roof
  for (const u of mirror ? [3.85, 8.95] : [2.15, 7.45])
    curved(out, f, S, u, E + 0.83, 1.42, 1.3, 0.22, fine, SLATE, { mat: 'paint', tint: FRAME })
  if (fine) for (const [u, s] of mirror ? [] : ([[5.85, 4.1], [8.9, 1.5], [2.3, 4.1]] as const)) roofWindow(out, f, u, s, E, S.tan, 0.7, 0.95) // prettier-ignore
  const turn = Math.atan2(f.t[1], f.t[0])
  if (mirror) {
    const [x, y] = spot(f, 3.05, -6.05)
    chimney(out, x, y, f.o[2] + 12, f.o[2] + 15.1, 0.95, 0.85, turn, clinker('#6f4a40'))
    const [a, b] = spot(f, 11.2, -6.5)
    chimney(out, a, b, f.o[2] + 12.4, f.o[2] + 14.7, 1.0, 1.3, turn, { mat: 'roof-slate', tint: '#77787a' })
  }
  return out
}
export const no7 = (fine: boolean) => twin(fine, 'h7', line([212.9, 188.79], [207.01, 198.35], 61.52).f, true)
export const no9 = (fine: boolean) => twin(fine, 'h9', line([207.01, 198.35], [201.16, 207.84], 61.74).f, false)
