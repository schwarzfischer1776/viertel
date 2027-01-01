// Hittorfstraße 38 to 44. 38: dark red clinker with sandstone frames, a glass canopy and white dormers on a hipped roof. 40: white plaster and
// red brick behind long white balconies. 42: round white balconies under a barrel roof. 44: a brick cube under a hipped roof.
//
// MEASURED: outlines and roofs from the survey and the surface model; the fronts on two frames each of the drive of 2026, laid flat to scale:
// 38 about 10 cm, 40 and 44 about 25 cm, 42 about 50 cm (it stands far back behind hedges).
import type { Mesh, Paint, V2 } from '../../../../../kit/mesh.ts'
import { tube, type Face } from '../../../../../kit/shapes.ts'
import {
  bar,
  BARE,
  body,
  box2,
  bump,
  chimney,
  clinker,
  dormerBox,
  flank,
  foot,
  gap,
  house,
  letters,
  line,
  number,
  odd,
  overhang,
  pipe,
  railing,
  rect,
  roofWindow,
  skin,
  soldier,
  windows,
  ZINC,
} from './fronts.ts'
import { box, entrance, handrail, hipBack, open, shift, spot, surround } from './plain.ts'
import { bow, facet, trim } from './stuck.ts'

const WHITE = '#e6e6e1',
  PAINT: Paint = { mat: 'paint', tint: '#dcdcd7' },
  SLAB: Paint = { mat: 'stone', tint: '#8c8880' },
  WIN = { frame: '#e6e6e1', w: 1.1, h: 1.4, sashes: 2, transom: 0.7, bars: [1, 1] as [number, number] }

export function no38(fine: boolean) {
  const { f, L } = line([122.79, 121.5], [127.64, 113.99], 62.42),
    TINT = '#674648',
    ROW = '#55393b',
    BRICK = clinker(TINT),
    TILE: Paint = { mat: 'roof-tile', tint: '#814233' },
    SAND: Paint = { mat: 'stone', tint: '#a3927a' },
    BROWN: Paint = { mat: 'paint', tint: '#4b3a34' },
    E = 7.8,
    T = 1.19,
    out = house(
      body('h38', f, box2(0, 0, L, -10.36), hipBack([0, L, 0, -10.36], E, { u: L / 2, d0: -3.45, d1: -6.9, v: 11.9 })),
      {
        ...BARE,
        style: 'house-brick',
        wall: BRICK,
        roof: TILE,
        eave: 0.5,
        verge: 0,
        floors: 2,
        lift: 1,
        ground: 3.3,
        storey: 3.3,
        win: WIN,
      },
      [open(f, 0, L, 0)],
      fine,
    ),
    m = out.m,
    W = { frame: WHITE, e: 0.06, deep: 0.24, side: SAND, sill: null, sashes: [1] },
    up = windows({ ...W, w: 1.02, h: 1.24 }, fine),
    low = windows({ ...W, w: 1.02, h: 1.9, light: 0.46 }, fine),
    slot = windows({ ...W, w: 0.72, h: 1.16, deep: 0.16 }, fine),
    DOOR = [5.0, 0.72, 5.92, 3.18] as const,
    US = [1.75, 3.65, 5.52, 7.42],
    holes = [...US.map(u => up(u, 4.9)), low(1.62, 1.35), low(3.55, 1.35), slot(7.02, 2.02), gap(...DOOR)]
  skin(out, f, rect(0, -0.6, L, E), BRICK, holes, fine, 0, 0.3)
  bump(out, f, 0, -0.6, L, E)
  overhang(out, [spot(f, 0, -10.36), spot(f, 0, 0), spot(f, L, 0), spot(f, L, -10.36)], 62.42 + E, 0.5, T, BROWN, fine, BROWN, {
    mat: 'metal',
    tint: '#3d3a39',
  })
  // two dormers with roofs that swing out like little hats
  for (const u of [3.3, 5.64]) {
    const v = 8.35,
      d = -(v - E) / T + 0.06,
      g = shift(f, d),
      r = 0.56,
      back = (y: number) => -(y - E) / T - 0.1,
      side: Paint = { mat: 'metal', tint: '#7d8183' },
      cap: Paint = { mat: 'roof-slate', tint: '#55585b' }
    skin(
      out,
      g,
      rect(u - r, v, u + r, v + 1.02),
      PAINT,
      [windows({ ...W, w: 0.86, h: 0.84, side: PAINT, deep: 0.05 }, fine)(u, v + 0.1)],
      fine,
      0,
      0,
    )
    for (const s of [-1, 1]) {
      const e = u + s * r,
        q = [f.at(e, v, d), f.at(e, v + 1.02, d), f.at(e, v + 1.02, back(v + 1.02))]
      m.face(s < 0 ? q : [q[0], q[2], q[1]], side)
    }
    const n = fine ? 6 : 2,
      c = (k: number): V2 => {
        // a hollow curve from the eaves up to the point
        const t = k / n
        return [(1 - t) * (r + 0.2), v + 0.98 + 0.72 * t ** 1.9]
      }
    for (let k = 0; k < n; k++) {
      const [a, b] = [c(k), c(k + 1)],
        f0 = d + 0.2
      for (const s of [-1, 1]) {
        const q = [
          f.at(u + s * a[0], a[1], f0),
          f.at(u + s * b[0], b[1], f0 - 0.0),
          f.at(u + s * b[0], b[1], back(b[1])),
          f.at(u + s * a[0], a[1], back(a[1])),
        ]
        m.face(s > 0 ? q.reverse() : q, cap)
        const t = [f.at(u, v + 0.98, f0 - 0.02), f.at(u + s * a[0], a[1], f0 - 0.02), f.at(u + s * b[0], b[1], f0 - 0.02)]
        m.face(s > 0 ? t : t.reverse(), PAINT)
      }
    }
    f.block(m, u - r - 0.2, v + 0.95, u + r + 0.2, v + 1.0, d - 0.3, d + 0.2, cap)
  }
  if (fine) {
    for (const u of US) surround(m, f, u - 0.51, 4.9, u + 0.51, 6.14, 0.17, 0.035, SAND, 0)
    for (const u of [1.62, 3.55]) surround(m, f, u - 0.51, 1.35, u + 0.51, 3.25, 0.17, 0.035, SAND, 0.12)
    surround(m, f, DOOR[0], DOOR[1], DOOR[2], DOOR[3], 0.18, 0.05, SAND, 0)
    surround(m, f, 6.66, 2.02, 7.38, 3.18, 0.09, 0.03, SAND)
    odd(out, f, [0, 0.1, L, 6.9], holes, 0.25, ['#4f3235', '#6a4c53', '#452d30'])
    // a band of bricks and a slab under the upper windows
    f.block(m, 0, 4.7, L, 4.8, 0, 0.06, clinker(ROW, true))
    f.block(m, 0, 4.8, L, 4.86, 0, 0.1, SAND)
    // a white grille of bows before the small window
    const g = shift(f, 0.05)
    for (const u of [6.72, 6.87, 7.02, 7.17, 7.32]) g.block(m, u - 0.008, 2.04, u + 0.008, 3.16, 0, 0.016, PAINT)
    for (const v of [2.1, 2.45, 2.8, 3.1]) g.block(m, 6.66, v, 7.38, v + 0.016, 0, 0.016, PAINT)
    // the door with its diamonds
    const P: Paint = { mat: 'wood', tint: '#6b4127' },
      back = entrance(out, f, ...DOOR, 0.3, SAND, [[0, [[0, 'wood']]]], {
        frame: { mat: 'wood', tint: '#54321f' },
        door: P,
        leaf: 'boards',
      })
    for (const v of [0.55, 1.15, 1.75])
      for (const r of [0.26, 0.17, 0.08]) {
        const q: V2[] = [
          [0.46 - r, v + 0.1],
          [0.46, v + 0.1 - r],
          [0.46 + r, v + 0.1],
          [0.46, v + 0.1 + r],
        ]
        back.panel(m, 0, 0, 0.001, 0.001, 0, P)
        m.face(
          q.map(([x, y]) => back.at(x, y, 0.075 - r * 0.1)),
          r === 0.17 ? { mat: 'wood', tint: '#54321f' } : P,
        )
      }
    // the terrace before the windows, its white rail in bows, steps down on the right
    f.block(m, 2.4, -0.2, 6.1, 0.72, 0, 1.5, clinker(ROW))
    f.block(m, 2.35, 0.72, 6.1, 0.78, 0, 1.55, SLAB)
    for (let i = 0; i < 4; i++) f.block(m, 6.1 + i * 0.3, -0.2, 6.4 + i * 0.3, 0.56 - i * 0.17, 0, 1.45, SLAB)
    const r = shift(f, 1.46)
    handrail(
      m,
      r,
      0,
      [
        [2.4, 1.72],
        [4.75, 1.72],
        [6.1, 1.05],
      ],
      () => 0.78,
      PAINT,
      0.035,
      0.14,
    )
    for (let u = 2.5; u < 4.6; u += 0.28)
      for (let k = 0; k < 6; k++) {
        const t = (i: number): V2 => [u + 0.14 - Math.cos((i / 6) * Math.PI) * 0.14, 1.38 + Math.sin((i / 6) * Math.PI) * 0.26]
        const [a, b] = [t(k), t(k + 1)]
        r.panel(m, Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1]) + 0.014, 0.006, PAINT)
      }
    number(out, f, 6.34, 2.8, '38')
    pipe(out, f, L - 0.12, 7.2, 0, 0.5)
    foot(out, f, L, 0.5)
  }
  f.block(out.hit, 2.4, -0.2, 6.1, 0.72, 0, 1.5, 'plain')
  // the canopy of bent glass on white brackets
  {
    const n = fine ? 10 : 4,
      p = (i: number): V2 => [4.0 + (i / n) * 2.5, 3.42 + Math.sin((i / n) * Math.PI) * 0.42]
    for (let i = 0; i < n; i++) {
      const [a, b] = [p(i), p(i + 1)]
      m.face([f.at(a[0], a[1], 0.05), f.at(a[0], a[1], 1.05), f.at(b[0], b[1], 1.05), f.at(b[0], b[1], 0.05)], {
        mat: 'paint',
        tint: '#a9b5b5',
      })
      m.face([f.at(b[0], b[1], 0.05), f.at(b[0], b[1], 1.05), f.at(a[0], a[1], 1.05), f.at(a[0], a[1], 0.05)], {
        mat: 'paint',
        tint: '#8f9b9b',
      })
      if (fine) for (const d of [0.2, 0.95]) bar(m, shift(f, d), [a[0], a[1] - 0.02], [b[0], b[1] - 0.02], 0.035, 0, 0.03, PAINT)
    }
    if (fine)
      for (const u of [4.15, 6.35])
        for (let k = 0; k < 6; k++) {
          const t = (i: number): V2 => [0.02 + (i / 6) * 0.95, 2.95 + 0.5 * Math.sin((i / 6) * (Math.PI / 2))]
          const [a, b] = [t(k), t(k + 1)]
          tube(m, [f.at(u, a[1], a[0]), f.at(u, b[1], b[0])], 0.014, 5, PAINT)
        }
  }
  const [x, y] = spot(f, L / 2 + 0.5, -6.6)
  chimney(out, x, y, 62.42 + 11.2, 62.42 + 13, 0.6, 0.5, Math.atan2(f.t[1], f.t[0]), BRICK)
  return out
}

/** White boards one above the other between two points, seen from both sides. */
function boards(m: Mesh, f: Face, L: number, v0: number, v1: number, n: number) {
  const s = (v1 - v0) / n
  for (let i = 0; i < n; i++) f.block(m, 0, v0 + i * s + s * 0.16, L, v0 + (i + 1) * s, -0.04, 0, PAINT)
  for (const u of [0.05, L - 0.09]) f.block(m, u, v0, u + 0.04, v1, -0.08, -0.04, { mat: 'metal', tint: '#8f9294' })
}

export function no40(fine: boolean) {
  const { f, L } = line([116.31, 131.54], [122.8, 121.49], 62.32),
    R = 9.8,
    TINT = '#613d36',
    BRICK = clinker(TINT),
    TILE: Paint = { mat: 'roof-tile', tint: '#6b4b41' },
    PLASTER: Paint = { mat: 'plaster', tint: '#dad9d5' },
    SLATE: Paint = { mat: 'roof-slate', tint: '#55504d' },
    BROWN: Paint = { mat: 'paint', tint: '#4b3a34' },
    E = 7.55,
    out = house(
      body(
        'h40',
        f,
        [
          [0, 0],
          [L, 0],
          [L, -13],
          [0, -13],
        ],
        [
          ...hipBack([0, R, 0, -13], E, { u: 4.9, d0: -3.4, d1: -9, v: 12.3 }),
          [
            [R, 0, 6.55],
            [L, 0, 6.55],
            [L, -0.9, 7.35],
            [R, -0.9, 7.35],
          ],
          [
            [R, -0.9, 7.35],
            [L, -0.9, 7.35],
            [L, -13, 7.35],
            [R, -13, 7.35],
          ],
        ],
      ),
      {
        ...BARE,
        style: 'house-plaster',
        wall: PLASTER,
        roof: TILE,
        eave: 0.35,
        verge: 0,
        floors: 2,
        lift: 1,
        ground: 3,
        storey: 2.9,
        win: { frame: WHITE, w: 1.4, h: 1.4, sashes: 2, transom: 0, bars: [1, 1] },
      },
      [open(f, 0, L, 0)],
      fine,
    ),
    m = out.m,
    W = { frame: WHITE, e: 0.08, deep: 0.1, side: PLASTER, sill: null },
    a = windows({ ...W, w: 1.2, h: 2.2, sashes: [0.45, 0.55] }, fine),
    b = windows({ ...W, w: 1.3, h: 2.2, sashes: [0.5, 0.5] }, fine),
    c = windows({ ...W, w: 1.25, h: 1.32, sashes: [0.4, 0.6], sill: PAINT, ledge: [0.06, 0.05, 0.06] }, fine),
    cell = windows({ ...W, w: 1.1, h: 0.45, room: 'dark' }, fine),
    holes = [3.78, 1.02].flatMap(v => [a(1.68, v), b(3.32, v), a(6.78, v), b(8.6, v)])
  skin(out, f, rect(0, -0.6, L, 6.55), PLASTER, [...holes, c(10.95, 4.72), c(10.95, 2.05), cell(2.4, 0.25), cell(7.6, 0.25)], fine, 0, 0.3)
  skin(out, f, rect(0, 6.55, R, E), PLASTER, [], fine, 0, 0)
  bump(out, f, 0, -0.6, L, E)
  for (const [p, q] of [
    [0, 1.02],
    [4.06, 6.12],
    [9.32, R],
  ])
    for (const [v0, v1] of [
      [0.95, 3.5],
      [3.75, 6.5],
    ])
      f.block(m, p, v0, q, v1, 0, 0.05, BRICK)
  overhang(out, [spot(f, 0, -13), spot(f, 0, 0), spot(f, R, 0)], 62.32 + E, 0.35, 1.18, BROWN, fine, BROWN, {
    mat: 'metal',
    tint: '#4a403b',
  })
  f.block(m, R, 6.42, L + 0.1, 6.56, -0.1, 0.3, BROWN)
  // the attic behind three white windows, two more on the flanks of the roof
  const t = shift(f, -0.9),
    v0 = E + 0.9 * 1.3
  {
    const u0 = 0.75,
      u1 = 5.85
    skin(
      out,
      t,
      rect(u0, v0 - 0.3, u1, 10.15),
      SLATE,
      [1.72, 3.3, 4.88].map(u =>
        windows({ ...W, w: 1.36, h: 1.72, sashes: [1], light: 0, side: PAINT, deep: 0.04, e: 0.13 }, fine)(u, v0 - 0.15),
      ),
      fine,
      0,
      0,
    )
    f.block(m, u0 + 0.01, v0 - 0.4, u1 - 0.01, 10.15, -6, -1.1, SLATE)
    for (const u of [u0, u1]) f.block(m, u - 0.005, v0 - 0.3, u + 0.005, 10.15, -1.1, -0.9, SLATE)
    f.block(m, u0 - 0.3, 10.15, u1 + 0.2, 10.3, -6.2, -0.55, { mat: 'metal', tint: '#3a3634' })
  }
  box(m, f, 6.4, 8.5, -8.8, -3.4, 8.6, 10.2, SLATE, { mat: 'metal', tint: '#4a4643' })
  // balconies: closed panels and boards by turns, the right end slants back to the wall
  const way: V2[] = [
    [-0.4, 0],
    [-0.4, 1],
    [1.25, 1],
    [4.05, 1],
    [6.4, 1],
    [8.35, 1],
    [9.25, 0.05],
  ]
  for (const [z, h] of [
    [3.55, 1],
    [0.9, 0.85],
  ]) {
    m.face(
      way.map(([u, d]) => f.at(u, z, d)),
      { mat: 'concrete', tint: '#a6a29a' },
    )
    m.face(way.map(([u, d]) => f.at(u, z + 0.16, d)).reverse(), { mat: 'concrete', tint: '#a6a29a' })
    for (let i = 0; i + 1 < way.length; i++) {
      const g = facet(f, way[i], way[i + 1])
      g.f.block(out.hit, 0, z, g.L, z + 1.2, -0.05, 0, 'plain')
      if (i === 2 || i === 4) g.f.block(m, 0, z, g.L, z + h, -0.1, 0, PAINT)
      else {
        g.f.block(m, 0, z, g.L, z + 0.16, -0.06, 0, PAINT)
        boards(m, g.f, g.L, z + 0.14, z + h, 3)
      }
      if (fine) {
        g.f.block(m, 0, z + h + 0.17, g.L, z + h + 0.21, -0.07, -0.03, PAINT)
        for (let u = 0.1; u < g.L; u += 1.2) g.f.block(m, u, z + h - 0.02, u + 0.03, z + h + 0.18, -0.07, -0.04, PAINT)
      }
    }
  }
  f.block(m, 0, -0.5, 7.5, 0.9, 0, 1.05, { mat: 'plaster', tint: '#c9c8c3' })
  if (fine) {
    odd(out, f, [0, 0.95, 1.02, 6.4], [], 0.001, [TINT])
    pipe(out, f, L - 0.15, 6.4, 0, 0.2, ZINC)
    foot(out, f, L, 0.4)
    letters(out, f, 0.5, 2.75, 0.46, 0.3, '40', '#d8d8d2', 0.07)
  }
  const turn = Math.atan2(f.t[1], f.t[0]),
    [x, y] = spot(f, 5.4, -4.2)
  chimney(out, x, y, 62.32 + 11.4, 62.32 + 13.8, 0.8, 0.5, turn, BRICK)
  return out
}

export function no42(fine: boolean) {
  const { f, L } = line([113.15, 146.61], [118.23, 138.79], 62),
    U = 2.97,
    TINT = '#5f3a33',
    BRICK = clinker(TINT),
    TILE: Paint = { mat: 'roof-tile', tint: '#8a4332' },
    PLASTER: Paint = { mat: 'plaster', tint: '#cfcec9' },
    LEAD: Paint = { mat: 'metal', tint: '#5f625f' },
    A = 5.2,
    V = 12.1,
    out = house(
      body(
        'h42',
        f,
        [
          [U, 0],
          [L, 0],
          [L, -16],
          [0, -16],
          [0, -4],
          [U, -4],
        ],
        [
          [
            [U, 0, 7.55],
            [L, 0, 7.55],
            [L, -4, 7.55],
            [U, -4, 7.55],
          ],
          [
            [0, -4, 8.4],
            [L, -4, 7],
            [A, -6.6, V],
          ],
          [
            [L, -4, 7],
            [L, -16, 7],
            [A, -12.5, V],
            [A, -6.6, V],
          ],
          [
            [L, -16, 7],
            [0, -16, 8.4],
            [A, -12.5, V],
          ],
          [
            [0, -16, 8.4],
            [0, -4, 8.4],
            [A, -6.6, V],
            [A, -12.5, V],
          ],
        ],
      ),
      {
        ...BARE,
        style: 'house-brick',
        wall: BRICK,
        roof: TILE,
        eave: 0.3,
        verge: 0,
        floors: 2,
        lift: 1.3,
        ground: 2.9,
        storey: 2.9,
        win: { frame: WHITE, w: 1.3, h: 1.4, sashes: 2, transom: 0, bars: [1, 1] },
      },
      [open(f, U, L, 0)],
      fine,
    ),
    m = out.m,
    W = { frame: '#d5d6d2', e: 0.08, deep: 0.12, side: BRICK, sill: null },
    glass = windows({ ...W, w: 2.1, h: 2.2, sashes: [0.34, 0.33, 0.33] }, fine),
    holes = [glass(4.5, 4.35), glass(7.6, 4.35), glass(4.5, 1.5), glass(7.6, 1.5)]
  skin(out, f, rect(U, -0.6, L, 7.55), BRICK, holes, fine, 0, 0.3)
  bump(out, f, U, -0.6, L, 7.5)
  // a barrel roof over the upper terrace, glazed to the street
  {
    const c = A + 0.3,
      r = 2.15,
      v0 = 7.5,
      up = 0.75,
      n = fine ? 16 : 7,
      g = shift(f, -1.3),
      at = (i: number, k: number, d: number) =>
        f.at(c + Math.cos((i / n) * Math.PI) * (r + k), v0 + up + Math.sin((i / n) * Math.PI) * (r + k) * 1.05, d),
      ring: V2[] = [
        [c - r, v0],
        [c + r, v0],
        ...Array.from({ length: n + 1 }, (_, i): V2 => [
          c + Math.cos((i / n) * Math.PI) * r,
          v0 + up + Math.sin((i / n) * Math.PI) * r * 1.05,
        ]),
      ]
    skin(
      out,
      g,
      ring,
      PLASTER,
      [windows({ ...W, w: 2.9, h: 2.1, sashes: [0.25, 0.25, 0.25, 0.25], light: 0 }, fine)(c, v0 + 0.05)],
      fine,
      0,
      0,
    )
    for (let i = 0; i < n; i++) {
      m.face([at(i, 0.12, -0.9), at(i + 1, 0.12, -0.9), at(i + 1, 0.12, -7), at(i, 0.12, -7)].reverse(), LEAD)
      m.face([at(i, -0.06, -0.9), at(i, 0.12, -0.9), at(i + 1, 0.12, -0.9), at(i + 1, -0.06, -0.9)], LEAD)
      m.face([at(i, -0.06, -0.9), at(i + 1, -0.06, -0.9), at(i + 1, -0.06, -1.3), at(i, -0.06, -1.3)], LEAD)
    }
    for (const s of [-1, 1]) {
      const q = [
        f.at(c + s * (r + 0.12), v0, -0.9),
        f.at(c + s * (r + 0.12), v0 + up, -0.9),
        f.at(c + s * (r + 0.12), v0 + up, -5.5),
        f.at(c + s * (r + 0.12), v0, -5.5),
      ]
      m.face(s < 0 ? q : q.reverse(), LEAD)
    }
  }
  // round balconies, one above the other, on white columns
  const C = 6,
    plan = (k: number): V2[] => bow(C - 3.3 - k, C + 3.3 + k, 1.95 + k, fine ? 16 : 6),
    GREY: Paint = { mat: 'concrete', tint: '#bdbcb6' }
  for (const z of [3.6, 6.45]) {
    const q = plan(0)
    m.face(q.map(([u, d]) => f.at(u, z, d)).reverse(), GREY)
    m.face(
      q.map(([u, d]) => f.at(u, z + 0.72, d)),
      GREY,
    )
    for (let i = 0; i + 1 < q.length; i++) {
      const g = facet(f, q[i], q[i + 1])
      g.f.panel(m, 0, z, g.L, z + 0.78, 0, GREY)
      g.f.block(out.hit, 0, z, g.L, z + 1.9, -0.05, 0, 'plain')
      if (!fine) continue
      for (const v of [0.88, 1.84]) g.f.block(m, 0, z + v, g.L, z + v + 0.045, -0.05, -0.01, PAINT)
    }
    if (fine)
      for (let i = 0; i + 4 <= 16; i += 2) {
        const g = facet(f, q[i], q[i + 2] ?? q[i + 1])
        g.f.block(m, 0, z + 0.7, 0.05, z + 1.88, -0.06, 0, PAINT)
        // a cross of thin rods in every field
        for (const s of [0, 1])
          bar(
            m,
            g.f,
            [0.03, z + (s ? 1.84 : 0.93)],
            [g.L - 0.03, z + (s ? 0.93 : 1.84)],
            0.022,
            -0.05 + s * 0.012,
            -0.03 + s * 0.012,
            PAINT,
          )
      }
  }
  for (const [u, d] of [
    [3.4, 0.9],
    [5.1, 1.55],
    [7.6, 1.45],
  ]) {
    const [x, y] = spot(f, u, d)
    for (const [z0, z1] of [
      [-0.3, 3.6],
      [4.3, 6.45],
    ])
      tube(
        m,
        [
          [x, y, 62 + z0],
          [x, y, 62 + z1],
        ],
        0.11,
        fine ? 12 : 6,
        PAINT,
      )
  }
  if (fine) {
    number(out, f, 9.1, 5.6, '42')
    foot(out, f, L, 0.4)
  }
  return out
}

export function no44(fine: boolean) {
  const { f, L } = line([104.2, 153.54], [108.87, 146.29], 62.24),
    TINT = '#5b4842',
    ROW = '#4a3934',
    BRICK = clinker(TINT),
    TILE: Paint = { mat: 'roof-tile', tint: '#934736' },
    SOFT: Paint = { mat: 'plaster', tint: '#8b847c' },
    E = 7.95,
    REAR = -11.45,
    TOP = 13.3,
    T = (TOP - E) / (L - 4.33),
    out = house(
      body('h44', f, box2(0, 0, L, REAR), hipBack([0, L, 0, REAR], E, { u: 4.33, d0: -2.95, d1: -8.55, v: TOP })),
      {
        ...BARE,
        style: 'house-brick',
        wall: BRICK,
        roof: TILE,
        eave: 0.55,
        verge: 0,
        floors: 2,
        lift: 1,
        ground: 3,
        storey: 3,
        win: { ...WIN, bars: [2, 2] },
      },
      [open(f, 0, L, 0), [spot(f, L, 0), spot(f, L, REAR)]],
      fine,
    ),
    m = out.m,
    W = {
      frame: WHITE,
      e: 0.06,
      deep: 0.1,
      side: BRICK,
      sill: clinker(ROW, true),
      ledge: [0.05, 0.08, 0.06] as [number, number, number],
      sashes: [0.5, 0.5],
      bars: [1, 2] as [number, number],
    },
    up = windows({ ...W, w: 1.0, h: 1.38 }, fine),
    low = windows({ ...W, w: 1.0, h: 1.5, light: 0.45 }, fine),
    cell = windows({ ...W, w: 0.9, h: 0.45, room: 'dark' }, fine),
    US = [2.35, 5.95],
    holes = [...US.map(u => up(u, 4.95)), ...US.map(u => low(u, 1.95)), ...US.map(u => cell(u, 0.25))]
  skin(out, f, rect(0, -0.6, L, E), BRICK, holes, fine, 0, 0.3)
  bump(out, f, 0, -0.6, L, E)
  // a plastered band under the wide eaves, running round the house
  const path: V2[] = [
    [0, -11.45],
    [0, 0],
    [L, 0],
    [L, -11.45],
  ]
  trim(
    out,
    f,
    path,
    6.72,
    [
      [0, 0],
      [0.06, 0],
      [0.1, 0.06],
      [0.1, 0.14],
      [0.06, 0.2],
      [0.06, 0.7],
      [0, 0.7],
    ],
    SOFT,
    fine,
  )
  overhang(
    out,
    path.map(([u, d]) => spot(f, u, d)),
    62.24 + E,
    0.55,
    T,
    SOFT,
    fine,
    { mat: 'paint', tint: '#3a3532' },
    { mat: 'metal', tint: '#3a3532' },
  )
  roofWindow(out, f, 4, 1.35, E, (TOP - E) / 2.95, 0.8, 1.2)
  if (fine) {
    odd(out, f, [0, 0.1, L, 6.7], holes, 0.15, ['#4a3934', '#695650'])
    for (const u of US) {
      soldier(m, f, u - 0.6, u + 0.6, 3.46, 0.24, 0.012, ROW)
      soldier(m, f, u - 0.55, u + 0.55, 6.34, 0.24, 0.012, ROW)
    }
    f.block(m, 0.35, 3.5, 0.6, 3.72, 0, 0.1, PAINT)
    pipe(out, f, L - 0.1, 7.3, 0, 0.5)
    foot(out, f, L, 0.4)
  }
  // the side towards no. 42: wide windows below, one window and a small balcony above, two dark dormers, four panels under the ridge
  {
    const g = flank(f, L, REAR, 0, 'right'),
      DARK: Paint = { mat: 'metal', tint: '#383736' },
      one = windows({ ...W, w: 1.14, h: 1.4, bars: [2, 2] }, fine),
      broad = windows({ ...W, w: 1.84, h: 1.84, light: 0.45, bars: [2, 2] }, fine),
      door = windows({ ...W, w: 1.12, h: 2.16, sill: null, bars: [2, 3] }, fine),
      wall = [one(2.12, 5), door(5.42, 4.2), one(8.9, 5), broad(3.67, 1.68), broad(8.3, 1.68)]
    skin(out, g.f, rect(0, -0.6, g.L, E), BRICK, wall, fine, 0, 0.3)
    bump(out, g.f, 0, -0.6, g.L, E)
    g.f.block(m, 4.5, 4.06, 6.34, 4.18, 0, 0.72, { mat: 'concrete', tint: '#b9b6ae' })
    if (fine) {
      const rod: Paint = { mat: 'paint', tint: '#dcdbd6' },
        front = shift(g.f, 0.68)
      out.on(front, railing(1.84, 0.96, 'bars', rod, fine, 0), 5.42, 4.18)
      for (const u of [4.5, 6.3]) {
        for (const v of [4.2, 5.12]) g.f.block(m, u, v, u + 0.04, v + 0.036, 0, 0.7, rod)
        for (let d = 0.1; d < 0.66; d += 0.115) g.f.block(m, u + 0.012, 4.2, u + 0.028, 5.13, d, d + 0.018, rod)
      }
      odd(out, g.f, [0, 0.1, g.L, 6.7], wall, 0.15, ['#4a3934', '#695650'])
      for (const u of [2.12, 8.9]) soldier(m, g.f, u - 0.62, u + 0.62, 6.42, 0.24, 0.012, ROW)
      soldier(m, g.f, 4.84, 6, 6.38, 0.24, 0.012, ROW)
      for (const u of [3.67, 8.3]) soldier(m, g.f, u - 0.98, u + 0.98, 3.54, 0.24, 0.012, ROW)
      pipe(out, g.f, 0.12, 7.3, 0, 0.5)
    }
    for (const u of [4.25, 7.45])
      dormerBox(
        out,
        g.f,
        {
          u0: u - 0.84,
          u1: u + 0.84,
          v0: E + 0.34,
          v1: 9.72,
          eave: E,
          tan: T,
          skin: DARK,
          lid: DARK,
          over: 0.2,
          list: [windows({ ...W, w: 1.04, h: 1.02, side: PAINT, sill: null, deep: 0.05, bars: [2, 2] }, fine)(u, 8.48)],
        },
        fine,
      )
    const c = 1 / Math.hypot(1, T),
      GLASS: Paint = { mat: 'metal', tint: '#8f9aa6' },
      up = (u: number, s: number, h: number) => g.f.at(u, E + s * T + h * c, -s + h * T * c)
    for (let i = 0; i < 4; i++) {
      const [a, b] = [3.6 + i * 1.24, 3.6 + i * 1.24 + 1.19],
        ring = (h: number) => [up(a, 2.33, h), up(b, 2.33, h), up(b, 3.85, h), up(a, 3.85, h)],
        [q, r] = [ring(0.14), ring(0.02)]
      m.face(q, GLASS)
      for (let k = 0; k < 4; k++) m.face([r[k], r[(k + 1) % 4], q[(k + 1) % 4], q[k]], DARK)
    }
  }
  const [x, y] = spot(f, 4.33, -3.3)
  chimney(out, x, y, 62.24 + 12.2, 62.24 + 13.86, 0.62, 1.35, Math.atan2(f.t[1], f.t[0]), { mat: 'metal', tint: '#3d3b3a' }, 0)
  return out
}
