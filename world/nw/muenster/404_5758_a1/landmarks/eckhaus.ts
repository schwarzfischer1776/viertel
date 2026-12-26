// Hittorfstraße 57, the clinker house on the corner of Rottendorffweg: three storeys under level eaves, a part of four storeys beside the neighbour
// with a steep skirt of tiles, a bay with a balcony on top, two flat dormers. The survey's roof slopes along its eaves, so this one follows the height
// model. The street fronts were unrolled from street pictures with solved cameras; the garden side was read from an aerial photo.
//
// The house is drawn straight: zero is its north-eastern corner on the pavement, x runs east, y north. The west side lies at x = -14.5.
import { Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, prism, sweep, tube } from '../../../../../kit/shapes.ts'
import { DARK, far, PANE, plain, quad, side } from './bauteile.ts'

/** Where it stands in the block, and how far it is turned (radians). */
export const CORNER: { at: V2; z: number; turn: number } = { at: [79.62, 15.26], z: 62.29, turn: -0.1369 }

const CLINKER: Paint = { mat: 'brick', tint: '#5a4741', uv: 1.27 },
  ROLL: Paint = { mat: 'brick', tint: '#4e3d38', uv: 1.27 },
  JOINT: Paint = { mat: 'concrete', tint: '#6f655e' },
  WHITE: Paint = { mat: 'paint', tint: '#d9dad5' },
  LIME: Paint = { mat: 'plaster', tint: '#cfccc2', uv: 1.6 },
  TILE: Paint = { mat: 'roof-tile', tint: '#97543f' },
  GUTTER: Paint = { mat: 'metal', tint: '#3a3b3b' },
  LEAD: Paint = { mat: 'metal', tint: '#74777a' },
  SLATE: Paint = { mat: 'roof-flat', tint: '#55534f' },
  CAST: Paint = { mat: 'concrete', tint: '#a5a29a' }
const FRAME = '#e6e7e3',
  /** Clinkers one by one. */ BURNT = ['#5a4540', '#4a3733', '#634a43', '#3f3230'],
  /** Floors of the four storeys. */ FLOOR = [1, 4.17, 7.34, 10.51],
  SOFFIT = 10.5,
  /** The boards under the eaves rise from the wall to the gutter. */ [LIP, TRIM] = [10.3, 10.62],
  EAVE = 10.75,
  /** The roof planes: height over the eaves, a metre further in. */ [NORTH, EAST] = [1.3168, 1.031],
  OUT = 0.65

/** A window in a broad white frame that stands out of the clinker a little, `w` by `h` over all. */
function framed(w: number, h: number, sashes: number, fine: boolean): Part {
  const p = new Part(),
    m = p.m,
    f = new Face([0, 0, 0], [0, -1, 0]),
    b = 0.18
  if (!fine) {
    m.face(quad(f, 0, 0, w, h, 0.02), WHITE)
    p.panes.add(f, b, b, w - b, h - b, 0.04, { ...PANE, sashes, frame: FRAME, fw: 0.09, room: 'home' }, 0.4)
    return p
  }
  for (const [u0, v0, u1, v1] of [
    [0, 0, b, h],
    [w - b, 0, w, h],
    [b, h - b, w - b, h],
    [b, 0, w - b, b * 0.8],
  ])
    f.block(m, u0, v0, u1, v1, -0.24, 0.045, WHITE)
  p.panes.add(f, b, b * 0.8, w - b, h - b, -0.22, { ...PANE, sashes, frame: FRAME, fw: 0.065, room: 'home' }, 0.4)
  p.stain('sill', f, 0, -0.75, w, -0.02, 0.45)
  return p
}

export function corner(fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    kept = new Map<string, Part>(),
    keep = (k: string, make: () => Part) => kept.get(k) ?? (kept.set(k, make()), kept.get(k)!),
    big = (w: number, h: number, sashes = 2) => keep(`f${w} ${h}`, () => framed(w, h, sashes, fine)),
    bare = (w: number, h: number) =>
      keep(`p${w} ${h}`, () => {
        const p = plain(w, h, { frame: FRAME, fw: 0.07, room: 'home', deep: 0.13 }, fine, CLINKER)
        // the sill is a row of bricks on edge
        if (fine) new Face([0, 0, 0], [0, -1, 0]).block(p.m, -0.07, -0.11, w + 0.07, 0.016, -0.12, 0.056, ROLL)
        return p
      })
  /** A wall with its holes; [middle, lower edge, part, width, height, whether the wall is cut open behind it]. */
  type Hole = [u: number, v: number, p: Part, w: number, h: number]
  const front = (a: V2, b: V2, v0: number, v1: number, p: Paint, holes: Hole[] = []) => {
    const f = side(a, b),
      L = far(a, b)
    m.face(quad(f, 0, v0, L, v1), p, fine ? holes.map(([u, v, , w, h]) => quad(f, u - w / 2, v, u + w / 2, v + h)) : [])
    for (const [u, v, q, w] of holes) out.on(f, q, u - w / 2, v)
    return f
  }

  // ---- the street front, from the south: four storeys, the bay with its balcony, three storeys
  const [S, N] = [-12.58, -8.42],
    tall = front(
      [0, S],
      [0, N],
      -0.5,
      13.46,
      CLINKER,
      FLOOR.map((z): Hole => [2.1, z + 0.95, big(2.07, 1.93), 2.07, 1.93]),
    )
  front([0, N], [0, -4.07], 7.2, SOFFIT, CLINKER, [[2.19, 7.4, big(2.25, 2.77), 2.25, 2.77]])
  const last = front(
    [0, -4.07],
    [0, 0],
    -0.5,
    SOFFIT,
    CLINKER,
    FLOOR.slice(0, 3).map((z): Hole => [2.02, z + 0.95, big(2.07, 1.93), 2.07, 1.93]),
  )
  const B = 1.04
  for (const [a, b, w, n] of [
    [[0, N], [B, N], 0.62, 1],
    [[B, N], [B, -4.07], 2.12, 2],
    [[B, -4.07], [0, -4.07], 0.62, 1],
  ] as [V2, V2, number, number][])
    front(
      a,
      b,
      -0.5,
      8.15,
      CLINKER,
      FLOOR.slice(0, 2).map((z): Hole => [far(a, b) / 2, z + 0.95, big(w, 1.9, n), w, 1.9]),
    )
  // the balcony on it stands behind a parapet of clinker with a white coping and a low rail
  const edge: V2[] = [
      [0, N],
      [B, N],
      [B, -4.07],
      [0, -4.07],
    ],
    inner: V2[] = [
      [0, N + 0.24],
      [B - 0.24, N + 0.24],
      [B - 0.24, -4.31],
      [0, -4.31],
    ]
  m.face(
    [...inner].map(([x, y]): V3 => [x, y, 7.3]),
    SLATE,
  )
  for (let i = 0; i < 3; i++) front(inner[i + 1], inner[i], 7.3, 8.15, CLINKER)
  sweep(
    m,
    edge,
    [
      [0, 8.15],
      [0.05, 8.15],
      [0.05, 8.28],
      [-0.29, 8.28],
      [-0.29, 8.15],
      [-0.24, 8.15],
    ],
    0,
    WHITE,
  )
  if (fine)
    for (let i = 0; i < 3; i++) {
      const k = 0.1,
        [a, b] = [edge[i], edge[i + 1]].map(([x, y]): V2 => [x === B ? B - k : x, y === N ? N + k : -4.07 - k]),
        n = Math.max(1, Math.round(far(a, b) / 1.05))
      for (const z of [8.36, 8.47])
        tube(
          m,
          [
            [...a, z],
            [...b, z],
          ],
          0.014,
          5,
          WHITE,
        )
      for (let j = i ? 1 : 0; j <= n; j++) {
        const q: V2 = [a[0] + ((b[0] - a[0]) * j) / n, a[1] + ((b[1] - a[1]) * j) / n]
        tube(
          m,
          [
            [...q, 8.28],
            [...q, 8.47],
          ],
          0.014,
          5,
          WHITE,
        )
      }
    }

  // ---- the front to Rottendorffweg, from the corner: a blank wall, the staircase that stands out a hand, the rest
  front([0, 0], [-4.33, 0], -0.5, SOFFIT, CLINKER)
  const [e, w] = [-4.33, -9.2]
  if (fine)
    for (const [a, b] of [
      [
        [e, 0],
        [e, 0.2],
      ],
      [
        [w, 0.2],
        [w, 0],
      ],
    ] as [V2, V2][])
      front(a, b, -0.5, SOFFIT, CLINKER)
  const stair = front([e, 0.2], [w, 0.2], -0.5, SOFFIT, CLINKER, [
    ...FLOOR.slice(0, 3).map((z): Hole => [1.6, z + 0.9, bare(0.95, 1.72), 0.95, 1.72]),
    [4.2, 0.75, keep('door', () => door(fine)), 1.05, 2.1],
  ])
  const rest = front([w, 0], [-14.5, 0], -0.5, SOFFIT, CLINKER, [
    ...FLOOR.slice(0, 3).map((z): Hole => [1.55, z + 1.15, bare(0.82, 1.3), 0.82, 1.3]),
    ...FLOOR.slice(0, 3).map((z): Hole => [4.4, z + 0.85, bare(1.05, 2.05), 1.05, 2.05]),
  ])
  if (fine) {
    // bricks on end over the openings, 0.39 m high, a whole one and a half one by turns
    const onEnd = (f: Face, u0: number, v: number, u1: number) => {
      const n = Math.round((u1 - u0) / 0.077),
        w = (u1 - u0) / n
      m.face(quad(f, u0, v, u1, v + 0.39, 0.003), JOINT)
      for (let i = 0; i < n; i++)
        for (const [k, [a, b]] of (i % 2 ? [[0.006, 0.244], [0.256, 0.386]] : [[0.006, 0.134], [0.146, 0.386]]).entries()) m.face(quad(f, u0 + i * w + 0.005, v + a, u0 + (i + 1) * w - 0.005, v + b, 0.006), { mat: 'concrete', tint: BURNT[(i * 5 + k * 2) % 4] }) // prettier-ignore
    }
    for (const z of FLOOR.slice(0, 3)) {
      onEnd(stair, 1.07, z + 2.62, 2.13)
      onEnd(rest, 1.09, z + 2.45, 2.01)
      onEnd(rest, 3.82, z + 2.9, 4.98)
    }
    out.stain('ledge', last, 0, SOFFIT - 1, 4.07, SOFFIT, 0.3)
    out.stain('ledge', tall, 0, 12.5, 4.16, 13.46, 0.4)
  }
  // the roof over the door, and the steps up to it
  box(m, [-8.75, 0.72, 3.02], 2.75, 1.1, 0.12, 0, CAST, true)
  for (const [i, z] of [0.735, 0.55, 0.37, 0.19].entries())
    for (const o of fine ? [m, out.hit] : [out.hit])
      box(o, [-8.53, 0.5 + 0.3 * i, -0.4], 1.5, 0.62 + 0.3 * i - 0.2, z + 0.4, 0, o === m ? CAST : undefined)

  // ---- the garden side, white: the gable of the wing, balconies between it and the neighbour
  const gable = side([-14.5, 0], [-14.5, -6.1])
  m.face(
    [
      gable.at(0, -0.5, 0),
      gable.at(6.1, -0.5, 0),
      gable.at(6.1, 11.6, 0),
      gable.at(4.34, 13.9, 0),
      gable.at(1.74, 13.9, 0),
      gable.at(0, 11.6, 0),
    ],
    LIME,
  )
  for (const [v, h] of [
    [2, 1.2],
    [5.2, 1.2],
    [8.4, 1.2],
    [11.5, 0.8],
  ])
    out.on(
      gable,
      keep(`w${h}`, () => plain(0.8, h, { frame: FRAME, fw: 0.07, room: 'home', deep: 0.03 }, false, LIME)),
      1.8,
      v,
      0.01,
    )
  front([-14.5, -6.1], [-11.92, -6.1], -0.5, SOFFIT, LIME)
  const court = side([-11.92, -6.1], [-11.92, -12.58])
  m.face(quad(court, 0, -0.5, 6.48, SOFFIT), LIME)
  for (const z of FLOOR.slice(0, 3))
    for (const u of [0.7, 3.7])
      out.on(
        court,
        keep('balcony', () => plain(2.1, 2.15, { frame: FRAME, fw: 0.08, sashes: 2, room: 'home', deep: 0.03 }, false, LIME)),
        u,
        z + 0.05,
        0.01,
      )
  for (const z of FLOOR.slice(1, 3)) {
    box(m, [-13.2, -9.35, z - 0.2], 2.55, 6.35, 0.2, 0, WHITE, true)
    box(m, [-14.42, -9.35, z], 0.1, 6.35, 0.98, 0, WHITE)
    box(m, [-13.2, -12.46, z], 2.55, 0.1, 0.98, 0, WHITE)
  }
  // walls are thin as paper: in the corner of the court the sun would leak through the seam. So something solid stands a step behind it, out of sight
  box(m, [-11.35, -6.9, -0.4], 0.4, 2.4, SOFFIT + 0.4, 0, CLINKER)

  // ---- the roof
  const roof = (...ring: V3[]) => m.face(ring, TILE)
  const A: V3 = [OUT, OUT, EAVE],
    P: V3 = [-5.8, -4.4, 17.4],
    V: V3 = [-7.6, -3.03, 15.6],
    H: V3 = [-13, -3.03, 15.6],
    Q1: V3 = [-14.65, -1.74, 13.9],
    Q2: V3 = [-14.65, -4.34, 13.9],
    NW: V3 = [-14.65, OUT, EAVE],
    C: V3 = [-14.65, -6.76, 10.755],
    D: V3 = [-12.45, -6.76, 10.75],
    S1: V3 = [-5.8, -12.58, 17.4],
    S2: V3 = [-12.45, -12.58, 10.75]
  roof(NW, Q1, H, V, P, A)
  roof(Q2, H, Q1)
  roof(Q2, C, D, V, H)
  roof(D, S2, S1, P, V)
  // the main slope to the street, cut out where the higher part goes through it
  const down = (z: number) => OUT - (z - EAVE) / EAST,
    mid = (S + N) / 2,
    K: V3 = [down(16), mid, 16],
    T: V3 = [-2.4, mid, 16],
    HIGH = 13.46
  roof([OUT, N, EAVE], A, P, S1, [down(HIGH), S, HIGH], K, [down(HIGH), N, HIGH])
  // that part: boxed eaves, a steep skirt of tiles on three sides, and a flat hipped cap that stands out over it. Hoops run from the south round the
  // front to the north and end in the main slope
  const hoop = (o: number, z: number): V3[] => [
      [down(z) - 0.1, S - o, z],
      [o, S - o, z],
      [o, N + o, z],
      [down(z) - 0.1, N + o, z],
    ],
    skin = (a: V3[], b: V3[], p: Paint) => [0, 1, 2].forEach(i => m.face([a[i], a[i + 1], b[i + 1], b[i]], p))
  skin(hoop(0, HIGH), hoop(0.26, 13.55), WHITE)
  skin(hoop(0.26, 13.55), hoop(0.32, 13.6), GUTTER)
  skin(hoop(0.32, 13.6), hoop(0.32, 13.8), GUTTER)
  skin(hoop(0.32, 13.8), hoop(-0.26, 15), TILE)
  skin(hoop(-0.26, 15), hoop(-0.1, 15.02), WHITE)
  skin(hoop(-0.1, 15.02), hoop(-0.1, 15.17), WHITE)
  skin(hoop(-0.07, 15.17), hoop(-0.07, 15.23), GUTTER)
  const cap = hoop(-0.07, 15.23)
  roof(cap[1], cap[2], T)
  roof(cap[2], cap[3], K, T)
  roof(cap[0], cap[1], T, K)
  const cheek = side([0, N], [-3, N])
  m.face([cheek.at(0, EAVE + OUT * EAST, 0), cheek.at(-down(HIGH), HIGH, 0), cheek.at(0, HIGH, 0)], CLINKER)
  // the wall to the neighbour, above his roof
  m.face([[-11.2, S, 12], [0, S, 12], [0, S, HIGH], [down(HIGH), S, HIGH], S1], LIME)
  // eaves: white boards rise from the wall to the gutter; to the street they run on a little before the higher part
  const [e0, e1] = [-9.23, -8.86]
  m.face(
    [
      [0, e0, LIP],
      [0, 0, LIP],
      [OUT, OUT, TRIM],
      [OUT, e1, TRIM],
    ],
    WHITE,
  )
  m.face(
    [
      [0, 0, LIP],
      [-14.65, 0, LIP],
      [-14.65, OUT, TRIM],
      [OUT, OUT, TRIM],
    ],
    WHITE,
  )
  roof([OUT, e1, EAVE], [OUT, N, EAVE], [0, N, EAVE + OUT * EAST], [0, e0, EAVE + OUT * EAST])
  m.face(
    [
      [0, e0, LIP],
      [OUT, e1, TRIM],
      [OUT, e1, EAVE],
      [0, e0, EAVE + OUT * EAST],
    ],
    GUTTER,
  )
  for (const [a, b, z0, z1, p] of [
    [[OUT, e1], [OUT, OUT], TRIM, EAVE, GUTTER],
    [[OUT, OUT], [-14.65, OUT], TRIM, EAVE, GUTTER],
    [[-14.65, -6.76], [-12.45, -6.76], SOFFIT, EAVE, WHITE],
    [[-12.45, -6.76], [-12.45, -12.58], SOFFIT, EAVE, WHITE],
  ] as [V2, V2, number, number, Paint][])
    m.face(quad(side(a, b), 0, z0, far(a, b), z1), p)
  m.face(
    (
      [
        [-14.65, -6.1, SOFFIT],
        [-11.92, -6.1, SOFFIT],
        [-11.92, -12.58, SOFFIT],
        [-12.45, -12.58, SOFFIT],
        [-12.45, -6.76, SOFFIT],
        [-14.65, -6.76, SOFFIT],
      ] as V3[]
    ).reverse(),
    WHITE,
  )
  if (fine) {
    const line = (p: V3[], r = 0.075) => tube(m, p, r, 7, GUTTER)
    line([
      [0, e0, EAVE - 0.08],
      [OUT + 0.07, e1, EAVE - 0.04],
      [OUT + 0.07, OUT + 0.07, EAVE - 0.04],
      [-14.65, OUT + 0.07, EAVE - 0.04],
    ])
    line(hoop(0.38, 13.74), 0.06)
    // the pipes bend back under the eaves and run down beside the bay and the staircase
    for (const p of [
      [
        [OUT + 0.05, -3.86, EAVE - 0.1],
        [0.4, -3.86, 10.2],
        [0.1, -3.86, 9.85],
        [0.1, -3.86, 0],
      ],
      [
        [-4.18, OUT + 0.05, EAVE - 0.1],
        [-4.18, 0.4, 10.2],
        [-4.18, 0.1, 9.85],
        [-4.18, 0.1, 0],
      ],
      [
        [0.12, -12.4, 13.1],
        [0.09, -12.4, 12.8],
        [0.09, -12.4, 0],
      ],
    ] as V3[][])
      line(p, 0.05)
  }

  // ---- flat dormers: three windows side by side to either street
  for (const [f, half, k, n, ww] of [
    [side([0.05, N], [0.05, -4.62]), 1.9, EAST, 3, 0.95],
    [side([-4.5, 0.05], [-9, 0.05]), 2.25, NORTH, 3, 1.05],
  ] as [Face, number, number, number, number][]) {
    const foot = EAVE + 0.6 * k,
      top = 12.86,
      deep = (top - foot) / k,
      L = half * 2
    m.face(
      quad(f, 0, foot - 0.05, L, top),
      WHITE,
      fine
        ? Array.from({ length: n }, (_, i) => quad(f, (L * (i + 0.5)) / n - ww / 2, foot + 0.12, (L * (i + 0.5)) / n + ww / 2, top - 0.1))
        : [],
    )
    for (let i = 0; i < n; i++) p3(f, (L * (i + 0.5)) / n - ww / 2, foot + 0.12, ww, top - 0.22 - foot)
    m.face([f.at(L, foot, 0), f.at(L, top, -deep), f.at(L, top, 0)], LEAD)
    m.face([f.at(0, foot, 0), f.at(0, top, 0), f.at(0, top, -deep)], LEAD)
    f.block(m, -0.14, top, L + 0.14, top + 0.14, -deep - 0.1, 0.16, SLATE)
  }
  function p3(f: Face, u: number, v: number, wd: number, h: number) {
    out.on(
      f,
      keep(`d${wd} ${h.toFixed(2)}`, () => plain(wd, h, { frame: FRAME, fw: 0.075, room: 'home', deep: 0.06 }, fine, WHITE)),
      u,
      v,
    )
  }
  // chimneys and roof windows, as the aerial picture shows them
  box(m, [-7.35, -4.8, 14.5], 0.62, 0.8, 3.7, 0, ROLL)
  box(m, [-7.5, -7.3, 14.5], 1.3, 0.62, 2.7, 0, ROLL)
  if (fine)
    for (const [x, y, W] of [
      [-7.35, -4.8, 0.74],
      [-7.5, -7.3, 1.42],
    ])
      box(m, [x, y, x === -7.35 ? 18.2 : 17.2], W, W > 1 ? 0.74 : 0.92, 0.08, 0, CAST)
  for (const [x, y] of [
    [-4.1, -6.6],
    [-2.7, -1.6],
  ] as V2[]) {
    const n = y > -3,
      z = n ? EAVE + (OUT - y) * NORTH : EAVE + (OUT - x) * EAST,
      k = n ? NORTH : EAST,
      l = Math.hypot(1, k),
      f = new Face([x, y, z], n ? [0, k / l, 1 / l] : [k / l, 0, 1 / l])
    m.face(quad(f, -0.4, -0.55, 0.4, 0.55, 0.05), DARK)
  }

  // ---- what one bumps into
  prism(
    out.hit,
    [
      [0, -12.58],
      [0, -8.42],
      [B, -8.42],
      [B, -4.07],
      [0, -4.07],
      [0, 0.1],
      [-14.5, 0.1],
      [-14.5, -6.1],
      [-11.92, -6.1],
      [-11.92, -12.58],
    ],
    -0.5,
    SOFFIT,
  )
  // the balconies over the court
  box(out.hit, [-13.2, -9.35, FLOOR[1] - 0.2], 2.6, 6.45, 4.35)
  return out
}

/** The way in: a white door with slats, in a plain opening. */
function door(fine: boolean): Part {
  const p = new Part(),
    f = new Face([0, 0, 0], [0, -1, 0])
  if (!fine) {
    p.m.face(quad(f, 0, 0, 1.05, 2.1, 0.02), WHITE)
    return p
  }
  for (const r of [
    [f.at(0, 0, 0), f.at(0, 0, -0.14), f.at(0, 2.1, -0.14), f.at(0, 2.1, 0)],
    [f.at(1.05, 0, -0.14), f.at(1.05, 0, 0), f.at(1.05, 2.1, 0), f.at(1.05, 2.1, -0.14)],
    [f.at(0, 2.1, -0.14), f.at(1.05, 2.1, -0.14), f.at(1.05, 2.1, 0), f.at(0, 2.1, 0)],
    [f.at(0, 0, 0), f.at(1.05, 0, 0), f.at(1.05, 0, -0.14), f.at(0, 0, -0.14)],
  ])
    p.m.face(r, WHITE)
  p.m.face(quad(f, 0, 0, 1.05, 2.1, -0.14), WHITE)
  p.panes.add(f, 0.16, 1.45, 0.89, 1.95, -0.125, { ...PANE, frame: FRAME, fw: 0.03, room: 'dark' }, 0.5)
  for (let i = 0; i < 9; i++)
    f.block(p.m, 0.16, 0.22 + i * 0.13, 0.89, 0.22 + i * 0.13 + 0.05, -0.14, -0.115, { mat: 'paint', tint: '#b9bbb7' })
  f.block(p.m, 0.92, 1.0, 0.96, 1.12, -0.14, -0.08, DARK)
  return p
}
