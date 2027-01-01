// Am Stadtgraben 13 to 15, a brick house of around 1890: windows of many panes under flat brick arches, others never opened and only laid out
// as niches, a moulded cornice and a steep hipped roof with small dormers. In front of it leans a plastered annexe of one storey.
//
// MEASURED: the west front and the annexe on a frame of March 2025, solved on the corners, 3 pixels off; the patches of other brick come from
// the same picture. Roofs from the survey, which the surface model confirms, dormers from the aerial picture. The north side could not be
// seen behind the trees: its windows stand under the dormers and are otherwise copied from the front.
import { holeOf, stoneWindow, type Opening } from '../../../../../kit/classical.ts'
import { Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, sweep, tube } from '../../../../../kit/shapes.ts'
import {
  arch,
  BARE,
  bump,
  clinker,
  foot,
  house,
  line,
  odd,
  overhang,
  pipe,
  rect,
  skin,
  sunk,
  windows,
  wing,
  ZINC,
  type Slope,
} from './fronts.ts'
import { LEAD, raise } from './graben.ts'
import { PLANS } from './plans.ts'

const BRICK = clinker('#a98471'),
  ODD = ['#8a5a4c', '#966552', '#7d5044', '#9c6b57'],
  RED = clinker('#9a5443'),
  PALE = clinker('#ab9078'),
  ROOF: Paint = { mat: 'roof-tile', tint: '#8f4d39' },
  BROWN: Paint = { mat: 'roof-tile', tint: '#5b4a42' },
  CREAM: Paint = { mat: 'plaster', tint: '#f3ecd6' },
  LOW = 56,
  EAVE = 70.07,
  RISE = 0.1,
  NW: V2 = [44.59, 81.2],
  SW: V2 = [50.88, 70.55]

/** A niche laid out like a window that was never opened. */
function blind(w: number, h: number, fine: boolean): Part {
  const p = new Part(),
    f = new Face([-w / 2, 0, 0], [0, -1, 0])
  if (!fine) return p
  f.panel(p.m, -0.05, -0.05, w + 0.05, h + 0.05, -0.11, { ...BRICK, k: 0.88 })
  sunk(p.m, f, 0, 0, w, h, 0.11, BRICK)
  return p
}

export function amStadtgraben13(fine: boolean) {
  const out = new Part(),
    west = line(NW, SW, 0),
    north = line([65.47, 93.52], NW, 0),
    bay = line([63.54, 92.92], [59.6, 90.59], 0),
    south = line(SW, [65.75, 79.1], 0),
    body = house(
      PLANS.m4,
      {
        ...BARE,
        style: 'altbau-brick',
        wall: BRICK,
        roof: ROOF,
        eave: 0.03,
        verge: 0.03,
        floors: 3,
        bay: 2.9,
        win: { w: 1.15, h: 2.2, arch: RISE },
      },
      [
        [NW, SW],
        [[65.47, 93.52], NW],
        [
          [63.54, 92.92],
          [59.6, 90.59],
        ],
        [SW, [65.75, 79.1]],
      ],
      fine,
    ),
    m = out.m,
    look = { arch: RISE, sashes: 1, fw: 0.085, surround: 0, sill: 0, deep: 0.12, frame: '#edeeec', trim: BRICK, room: 'office' as const },
    high = stoneWindow({ ...look, w: 1.17, h: 1.95, transom: 0.31, bars: [3, 3] }, fine),
    tall = stoneWindow({ ...look, w: 1.17, h: 2.3, transom: 0.27, bars: [3, 3] }, fine),
    low = blind(1.15, 1.95, fine),
    deep = blind(1.15, 2.3, fine),
    at = (part: Part, u: number, v: number, w: number, h: number): Opening => ({ u, v, part, ring: holeOf(w, h, RISE) })
  out.put(body, [0, 0, 0])
  // the wing across its eastern end stands in the yard and is left to the kit
  out.put(
    house(
      PLANS.m5,
      {
        ...BARE,
        style: 'altbau-brick',
        wall: BRICK,
        roof: ROOF,
        eave: 0.3,
        verge: 0.05,
        floors: 3,
        bay: 2.9,
        win: { w: 1.15, h: 2.2, arch: RISE, bars: [3, 3] },
      },
      [[[65.47, 93.52], NW]],
      fine,
    ),
    [0, 0, 0],
  )
  // the arch of upright bricks over a window, its sill of dark brick
  const dress = (f: Face, u: number, v: number, h: number) => {
      const w = 1.17,
        R = ((w / 2) ** 2 + RISE ** 2) / (2 * RISE),
        half = Math.asin(w / 2 / R) + 0.045
      arch(m, f, u, v + h - R, R, R + 0.27, 0.006, '#87503f', Math.PI / 2 - half, Math.PI / 2 + half, 0.078)
      f.block(m, u - w / 2 - 0.1, v - 0.085, u + w / 2 + 0.1, v, 0, 0.045, clinker('#5d4038', true))
    },
    front = (f: Face, L: number, axes: readonly (readonly [number, readonly (0 | 1)[]])[], u0 = 0) => {
      const rows = [
          [58, 2.3, tall, deep],
          [62.45, 2.3, tall, deep],
          [66.65, 1.95, high, low],
        ] as const,
        list = axes.flatMap(([u, open]) => rows.map(([v, h, w, b], i) => (open[i] ? at(w, u, v, 1.17, h) : at(b, u, v, 1.15, h))))
      skin(out, f, rect(u0, LOW, L, EAVE + 0.15), BRICK, list, fine, 0, 0.4)
      bump(out, f, u0, LOW, L, EAVE)
      if (!fine) return
      for (const [u] of axes) for (const [v, h] of rows) dress(f, u, v, h)
      odd(out, f, [u0, 57, L, 69.6], list, 0.5, ODD)
      // a plinth one brick deep and the grey band over the ground floor
      f.block(m, u0, LOW, L, 57.35, 0, 0.05, { ...BRICK, k: 0.86 })
      f.block(m, u0, 61.5, L, 61.64, 0, 0.035, { mat: 'concrete', tint: '#a3a19a' })
      foot(out, f, L, 0.7)
    }
  // ---- west front
  {
    const { f, L } = west
    front(f, L, [
      [1.58, [1, 1, 1]],
      [3.86, [1, 1, 0]],
      [6.2, [0, 0, 1]],
      [8.45, [1, 1, 0]],
      [10.72, [0, 0, 1]],
    ])
    // where the niches and windows of the front stand on other axes than the ones above, the wall was mended: patches of redder and paler brick
    if (fine) {
      const patch = (u: number, v: number, w: number, h: number, p: Paint) =>
        m.face([f.at(u - w / 2, v, 0.004), f.at(u + w / 2, v, 0.004), f.at(u, v + h, 0.004)], p)
      patch(1.55, 65.05, 1.0, 0.85, RED)
      patch(3.9, 65.05, 1.3, 0.85, RED)
      patch(6.2, 68.9, 1.1, 0.9, RED)
      patch(10.75, 68.95, 0.9, 1.0, PALE)
      patch(1.6, 60.6, 0.7, 0.8, PALE)
      patch(8.5, 60.6, 0.9, 0.85, PALE)
      f.panel(m, 7.85, 61.66, 9.1, 62.33, 0.004, RED)
      f.panel(m, 7.1, 60.9, 9.5, 61.48, 0.004, { ...RED, k: 1.06 })
      f.block(m, 5.7, 60.8, 6.7, 61.45, 0, 0.03, { mat: 'stone', tint: '#c9ba93' })
      f.block(m, 2.42, 58.62, 3.18, 59.38, 0, 0.025, { mat: 'paint', tint: '#e3e5e4' })
      f.panel(m, 2.47, 58.67, 3.13, 59.33, 0.027, { mat: 'paint', tint: '#eff0ee' })
      f.block(m, 2.56, 59.14, 3.04, 59.18, 0.02, 0.029, { mat: 'paint', tint: '#5b6570' })
      f.block(m, 2.56, 58.98, 2.9, 59.01, 0.02, 0.029, { mat: 'paint', tint: '#8b939a' })
      // a handrail of steel along the foot of the wall
      tube(m, [f.at(4.9, 57.42, 0.14), f.at(9.4, 57.42, 0.14)], 0.021, 6, ZINC, true)
      for (const u of [5.1, 6.5, 7.9, 9.2]) tube(m, [f.at(u, 57.42, 0), f.at(u, 57.42, 0.14)], 0.012, 5, ZINC)
    }
  }
  // ---- north side, seen on the way south
  const axes = [7.64, 10.14, 12.64, 15.14, 17.64, 20.29]
  {
    const { f, L } = north,
      fore = bay.f,
      b = bay.L
    skin(out, f, rect(0, LOW, 2.05, EAVE + 0.15), BRICK, [], fine)
    front(
      f,
      L,
      [...axes, 22.9].map(u => [u, u > 22 ? ([0, 0, 0] as const) : ([1, 1, 1] as const)] as const),
      6.55,
    )
    front(fore, b, [
      [1.2, [1, 1, 1]],
      [b - 1.2, [1, 1, 1]],
    ])
    // its gable
    const peak = 74.1,
      c = b / 2
    skin(
      out,
      fore,
      [
        [0, EAVE + 0.1],
        [b, EAVE + 0.1],
        [c, peak],
      ],
      BRICK,
      [at(stoneWindow({ ...look, w: 0.8, h: 1.3, bars: [2, 3], transom: 0 }, fine), c, 70.9, 0.8, 1.3)],
      fine,
      0,
      0,
    )
    wing(
      out,
      f,
      { at: 0, eave: EAVE, tan: 1.155 },
      { u0: 1.94, u1: 6.52, d: 0.45, v: EAVE, top: peak, over: 0.14, wall: BRICK, tile: ROOF, soffit: LEAD },
      fine,
    )
  }
  // ---- south side: bare towards the street, then a short wing with a hipped roof
  {
    const { f, L } = south
    front(f, 4.45, [])
    front(
      f,
      L,
      [
        [10.3, [1, 1, 1]],
        [13.2, [1, 1, 1]],
      ],
      8.05,
    )
    const A: V2 = [54.68, 72.73],
      B: V2 = [55.6, 71.13],
      C: V2 = [58.78, 72.97],
      D: V2 = [57.86, 74.57],
      s = line(B, C, 0)
    front(s.f, s.L, [[s.L / 2, [1, 1, 1]]])
    for (const [p, q] of [
      [A, B],
      [C, D],
    ] as const) {
      const e = line(p, q, 0)
      front(e.f, e.L, [])
    }
    wing(
      out,
      f,
      { at: 0, eave: EAVE, tan: 1.155 },
      { u0: 4.42, u1: 8.08, d: 1.84, v: EAVE + 0.1, top: 73, hip: 1.75, over: 0.3, wall: BRICK, tile: ROOF, soffit: LEAD, gutter: LEAD },
      fine,
    )
  }
  // ---- cornice: three courses stepping out, then a gutter as broad as a hand
  for (const path of [
    [
      [63.9, 92.6],
      [65.47, 93.52],
    ].reverse(),
    [[59.45, 89.99], NW, SW, [54.68, 72.73]],
    [
      [57.86, 74.57],
      [65.75, 79.1],
    ],
  ] as V2[][])
    sweep(
      m,
      path,
      fine
        ? [
            [0, 69.72],
            [0.045, 69.72],
            [0.045, 69.8],
            [0.09, 69.8],
            [0.09, 69.9],
            [0.14, 69.96],
            [0.14, 70.02],
            [0.3, 70.02],
            [0.35, 70.08],
            [0.35, 70.22],
            [0.31, 70.22],
            [0.05, 70.2],
          ]
        : [
            [0, 69.8],
            [0.33, 70.02],
            [0.33, 70.22],
            [0, 70.22],
          ],
      0,
      LEAD,
      false,
      true,
    )
  if (fine)
    for (const path of [[NW, SW]] as V2[][])
      sweep(
        m,
        path,
        [
          [0.046, 69.79],
          [0.05, 69.72],
          [0.092, 69.79],
        ],
        0,
        RED,
      )
  // ---- small dormers under hoods of tile
  for (const [f, tan, us] of [
    [west.f, 2.29, [3.78, 6.05, 8.38]],
    [north.f, 1.155, axes],
  ] as const)
    for (const u of us) hood(out, f, { at: 0, eave: EAVE, tan }, u, fine)
  out.put(annexe(fine), [0, 0, 0])
  return out
}

/** A small window in the roof: cheeks of tile, a hood that falls forwards and to both sides. */
function hood(out: Part, f: Face, s: Slope, u: number, fine: boolean) {
  const m = out.m,
    [v0, v1, w] = [71, 72.1, 1.14],
    d = s.at - (v0 - s.eave) / s.tan,
    back = (v: number) => s.at - (v - s.eave) / s.tan,
    [a, b] = [u - w / 2, u + w / 2],
    RIM: Paint = { mat: 'paint', tint: '#b9684c' },
    top = v1 + 0.5,
    e = v1 - 0.02,
    p = (x: number, dd: number, v: number): V3 => f.at(x, v, dd),
    win = windows(
      { w: 0.56, h: 0.98, sashes: [0.5, 0.5], bars: [1, 3], frame: '#eceeec', e: 0.045, deep: 0.03, side: RIM, sill: LEAD, room: 'dark' },
      fine,
    )
  skin(out, f, rect(a, v0, b, v1), RIM, [win(u, v0 + 0.04)], fine, d, 0)
  m.face([p(a, d, v0), p(a, d, v1), p(a, back(v1), v1)], RIM)
  m.face([p(b, d, v0), p(b, back(v1), v1), p(b, d, v1)], RIM)
  const o = 0.07,
    fr = d + 0.13,
    tip = Math.max(back(top) + 0.05, d - 0.45),
    q = {
      a: p(a - o, fr, e),
      b: p(b + o, fr, e),
      A: p(u - 0.16, tip, top),
      B: p(u + 0.16, tip, top),
      c: p(a - o, back(e) - 0.05, e),
      d: p(b + o, back(e) - 0.05, e),
      C: p(u - 0.16, back(top) - 0.1, top),
      D: p(u + 0.16, back(top) - 0.1, top),
    }
  for (const r of [
    [q.a, q.b, q.B, q.A],
    [q.c, q.a, q.A, q.C],
    [q.b, q.d, q.D, q.B],
    [q.A, q.B, q.D, q.C],
  ]) {
    m.face(r, ROOF)
    if (fine)
      m.face(
        [...r].reverse().map(([x, y, z]): V3 => [x, y, z - 0.04]),
        { mat: 'roof-tile', tint: '#7d4434' },
      )
  }
  if (!fine) return
  for (const [x, y] of [
    [q.a, q.b],
    [q.a, q.c],
    [q.b, q.d],
  ])
    tube(m, [x, y], 0.045, 5, { mat: 'roof-tile', tint: '#874631' }, true)
  for (const [x, y] of [
    [q.a, q.A],
    [q.b, q.B],
  ])
    tube(m, [x, y], 0.055, 5, { mat: 'roof-tile', tint: '#9a503a' }, true)
}

/** The library's annexe: one storey, cream plaster, brown pantiles. The mural on its front is left out. */
function annexe(fine: boolean) {
  const A: V2 = [45.08, 67.12],
    B: V2 = [47.97, 62.23],
    C: V2 = [56.63, 67.36],
    D: V2 = [53.72, 72.18],
    at = ([x, y]: V2, z: number): V3 => [x, y, z],
    [E, T] = [62.42, 65.45],
    r0: V2 = [48.15, 65.64],
    r1: V2 = [55.18, 69.77],
    west = line(A, B, 0),
    south = line(B, C, 0),
    north = line(D, A, 0),
    out = house(
      raise(
        'm1',
        LOW,
        [A, B, C, D],
        [
          [at(A, E), at(B, E), at(r0, T)],
          [at(B, E), at(C, E), at(r1, T), at(r0, T)],
          [at(D, E), at(A, E), at(r0, T), at(r1, T)],
        ],
      ),
      {
        ...BARE,
        style: 'house-plaster',
        wall: CREAM,
        roof: BROWN,
        eave: 0.18,
        verge: 0.05,
        floors: 1,
        win: { w: 1, h: 1.3, bars: [2, 3] },
      },
      [
        [A, B],
        [B, C],
        [D, A],
      ],
      fine,
    ),
    m = out.m,
    w = windows(
      {
        w: 1,
        h: 1.3,
        sashes: [1],
        bars: [2, 3],
        frame: '#f0f1ee',
        e: 0.06,
        deep: 0.14,
        side: CREAM,
        sill: { mat: 'concrete', tint: '#a9a79f' },
        room: 'office',
      },
      fine,
    )
  skin(out, west.f, rect(0, LOW, west.L, E), CREAM, [w(2.2, 60.68), w(3.6, 60.68)], fine, 0, 0.25)
  skin(
    out,
    south.f,
    rect(0, LOW, south.L, E),
    CREAM,
    [2, 4.2, 6.4, 8.6].map(u => w(u, 60.68)),
    fine,
    0,
    0.5,
  )
  skin(out, north.f, rect(0, LOW, north.L, E), CREAM, [], fine, 0, 0.3)
  for (const s of [west, south, north]) {
    bump(out, s.f, 0, LOW, s.L, E)
    if (fine) foot(out, s.f, s.L, 0.45)
  }
  overhang(out, [D, A, B, C], E, 0.18, 1.07, { mat: 'paint', tint: '#6d6964' }, fine, LEAD, ZINC)
  if (fine) {
    pipe(out, west.f, 0.14, 62.2, 57, 0.2, ZINC)
    for (const [p, q] of [
      [A, r0],
      [B, r0],
      [r0, r1],
    ] as const)
      tube(m, [at(p, (p === r0 ? T : E) + 0.06), at(q, T + 0.06)], 0.085, 6, { mat: 'roof-tile', tint: '#4f413b' }, true)
    // rails that hold the snow back, a third of the way up
    const k = 0.28,
      up = (p: V2, q: V2): V3 => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, E + (T - E) * k + 0.14]
    tube(m, [up(D, r1), up(A, r0), up(B, r0), up(C, r1)], 0.03, 5, { mat: 'metal', tint: '#6b6560' })
  }
  // the grey container before it
  const t = Math.atan2(west.f.t[1], west.f.t[0]),
    G: Paint = { mat: 'paint', tint: '#6d7375' },
    [cx, cy] = west.f.at(1.75, 0, 1.05)
  box(m, [cx, cy, 56.78], 2, 1.1, 0.95, t, G)
  box(out.hit, [cx, cy, 56.6], 2, 1.1, 1.3, t)
  box(m, [cx, cy, 57.73], 2.08, 1.2, 0.13, t, { mat: 'paint', tint: '#565c5e' }, true)
  if (fine) {
    const [c, s] = [Math.cos(t), Math.sin(t)]
    for (const [a, b] of [
      [-0.8, -0.45],
      [0.8, -0.45],
      [0.8, 0.45],
      [-0.8, 0.45],
    ])
      box(m, [cx + a * c - b * s, cy + a * s + b * c, 56.62], 0.18, 0.06, 0.18, t, { mat: 'paint', tint: '#26282a' })
  }
  return out
}
