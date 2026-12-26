// Hittorfstraße 57, the clinker house on the corner of Rottendorffweg: three storeys under level eaves, a part of four storeys beside the neighbour, a
// bay with a balcony on top, two flat dormers. The survey's roof slopes along its eaves, so this one follows the height model. The street fronts were
// read from two street pictures, one of them with a solved camera; the garden side from an aerial photo.
//
// The house is drawn straight: zero is its north-eastern corner on the pavement, x runs east, y north. The west side lies at x = -14.5.
import { Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, prism, tube } from '../../../../../kit/shapes.ts'
import { DARK, far, PANE, plain, quad, side } from './bauteile.ts'

/** Where it stands in the block, and how far it is turned (radians). */
export const CORNER: { at: V2; z: number; turn: number } = { at: [79.62, 15.26], z: 62.29, turn: -0.1369 }

const CLINKER: Paint = { mat: 'brick', tint: '#66534c', uv: 1.27 },
  ROLL: Paint = { mat: 'brick', tint: '#574640', uv: 1.27 },
  WHITE: Paint = { mat: 'paint', tint: '#d9dad5' },
  LIME: Paint = { mat: 'plaster', tint: '#cfccc2', uv: 1.6 },
  TILE: Paint = { mat: 'roof-tile', tint: '#97543f' },
  GUTTER: Paint = { mat: 'metal', tint: '#4b4c4c' },
  LEAD: Paint = { mat: 'metal', tint: '#74777a' },
  SLATE: Paint = { mat: 'roof-flat', tint: '#55534f' },
  CAST: Paint = { mat: 'concrete', tint: '#a5a29a' }
const FRAME = '#e6e7e3',
  /** Floors of the four storeys. */ FLOOR = [1, 4.17, 7.34, 10.51],
  SOFFIT = 10.5,
  EAVE = 10.75,
  /** The roof planes: height over the eaves, a metre further in. */ [NORTH, EAST] = [1.3168, 1.031],
  OUT = 0.65

/** A window in a broad white frame that stands out of the clinker a little, `w` by `h` over all. */
function framed(w: number, h: number, sashes: number, fine: boolean): Part {
  const p = new Part(),
    m = p.m,
    f = new Face([0, 0, 0], [0, -1, 0]),
    b = 0.19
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
    f.block(m, u0, v0, u1, v1, -0.17, 0.045, WHITE)
  p.panes.add(f, b, b * 0.8, w - b, h - b, -0.15, { ...PANE, sashes, frame: FRAME, fw: 0.065, room: 'home' }, 0.4)
  p.stain('sill', f, 0, -0.75, w, -0.02, 0.45)
  return p
}

export function corner(fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    kept = new Map<string, Part>(),
    keep = (k: string, make: () => Part) => kept.get(k) ?? (kept.set(k, make()), kept.get(k)!),
    big = (w: number, h: number, sashes = 2) => keep(`f${w} ${h}`, () => framed(w, h, sashes, fine)),
    bare = (w: number, h: number) => keep(`p${w} ${h}`, () => plain(w, h, { frame: FRAME, fw: 0.07, room: 'home', deep: 0.13 }, fine, CLINKER))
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
  const tall = front(
    [0, -12.58],
    [0, -8.42],
    -0.5,
    13.3,
    CLINKER,
    FLOOR.map((z): Hole => [2.08, z + 0.85, big(2.1, 2.1), 2.1, 2.1]),
  )
  front([0, -8.42], [0, -4.07], 7.2, SOFFIT, CLINKER, [[2.17, 7.38, big(1.95, 2.35), 1.95, 2.35]])
  const last = front(
    [0, -4.07],
    [0, 0],
    -0.5,
    SOFFIT,
    CLINKER,
    FLOOR.slice(0, 3).map((z): Hole => [2.0, z + 0.85, big(2.1, 2.1), 2.1, 2.1]),
  )
  const B = 1.04
  for (const [a, b, w, n] of [
    [[0, -8.42], [B, -8.42], 0.62, 1],
    [[B, -8.42], [B, -4.07], 1.95, 2],
    [[B, -4.07], [0, -4.07], 0.62, 1],
  ] as [V2, V2, number, number][])
    front(
      a,
      b,
      -0.5,
      7.2,
      CLINKER,
      FLOOR.slice(0, 2).map((z): Hole => [far(a, b) / 2, z + 0.85, big(w, 2.05, n), w, 2.05]),
    )
  box(m, [B / 2 + 0.03, -6.245, 7.2], B + 0.12, 4.47, 0.16, 0, WHITE)
  const rail = (a: V3, b: V3) => {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]),
      n = Math.max(1, Math.round(L / 1.05))
    for (const h of [0.34, 0.62, 0.9]) tube(m, [[a[0], a[1], a[2] + h], [b[0], b[1], b[2] + h]], h > 0.8 ? 0.024 : 0.014, 5, WHITE)
    for (let i = 0; i <= n; i++) {
      const t = i / n
      tube(m, [[a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2]], [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + 0.9]], 0.016, 5, WHITE)
    }
  }
  if (fine) {
    rail([B + 0.02, -8.38, 7.36], [B + 0.02, -4.11, 7.36])
    rail([0.04, -8.38, 7.36], [B + 0.02, -8.38, 7.36])
    rail([B + 0.02, -4.11, 7.36], [0.04, -4.11, 7.36])
    // boxes of flowers on the rail
    for (const y of [-7.6, -6.55, -5.5]) {
      box(m, [B + 0.14, y, 8.0], 0.17, 0.92, 0.17, 0, { mat: 'paint', tint: '#5d4a3c' })
      box(m, [B + 0.14, y, 8.15], 0.24, 0.88, 0.17, 0, { mat: 'foliage', tint: '#43552a' })
    }
  }

  // ---- the front to Rottendorffweg, from the corner: a blank wall, the staircase that stands out a hand, the rest
  front([0, 0], [-4.33, 0], -0.5, SOFFIT, CLINKER)
  const [e, w] = [-4.33, -9.2]
  if (fine) for (const [a, b] of [[[e, 0], [e, 0.2]], [[w, 0.2], [w, 0]]] as [V2, V2][]) front(a, b, -0.5, SOFFIT, CLINKER)
  const stair = front([e, 0.2], [w, 0.2], -0.5, SOFFIT, CLINKER, [
    ...FLOOR.slice(0, 3).map((z): Hole => [1.6, z + 0.9, bare(0.95, 1.72), 0.95, 1.72]),
    [4.35, 0.75, keep('door', () => door(fine)), 1.05, 2.1],
  ])
  const rest = front([w, 0], [-14.5, 0], -0.5, SOFFIT, CLINKER, [
    ...FLOOR.slice(0, 3).map((z): Hole => [1.55, z + 1.15, bare(0.82, 1.3), 0.82, 1.3]),
    ...FLOOR.slice(0, 3).map((z): Hole => [4.4, z + 0.85, big(1.35, 2.05, 1), 1.35, 2.05]),
  ])
  if (fine) {
    // bricks on end over the openings
    for (const z of FLOOR.slice(0, 3)) {
      stair.block(m, 1.0, z + 2.62, 2.2, z + 2.86, 0, 0.004, ROLL)
      rest.block(m, 1.05, z + 2.45, 2.05, z + 2.69, 0, 0.004, ROLL)
    }
    out.stain('ledge', last, 0, SOFFIT - 1, 4.07, SOFFIT, 0.3)
    out.stain('ledge', tall, 0, 12.3, 4.16, 13.3, 0.4)
  }
  // the roof over the door, and the steps up to it
  box(m, [-8.85, 0.72, 3.02], 2.75, 1.1, 0.12, 0, CAST)
  if (fine) for (const [i, z] of [0.56, 0.38, 0.2].entries()) box(m, [-8.68, 0.5 + 0.3 * i, -0.4], 1.5, 0.62 + 0.3 * i - 0.2, z + 0.4, 0, CAST)

  // ---- the garden side, white: the gable of the wing, balconies between it and the neighbour
  const gable = side([-14.5, 0], [-14.5, -6.1])
  m.face([gable.at(0, -0.5, 0), gable.at(6.1, -0.5, 0), gable.at(6.1, 11.6, 0), gable.at(4.34, 13.9, 0), gable.at(1.74, 13.9, 0), gable.at(0, 11.6, 0)], LIME)
  for (const [v, h] of [[2, 1.2], [5.2, 1.2], [8.4, 1.2], [11.5, 0.8]]) out.on(gable, keep(`w${h}`, () => plain(0.8, h, { frame: FRAME, fw: 0.07, room: 'home', deep: 0.03 }, false, LIME)), 1.8, v, 0.01)
  front([-14.5, -6.1], [-11.92, -6.1], -0.5, SOFFIT, LIME)
  const court = side([-11.92, -6.1], [-11.92, -12.58])
  m.face(quad(court, 0, -0.5, 6.48, SOFFIT), LIME)
  for (const z of FLOOR.slice(0, 3)) for (const u of [0.7, 3.7]) out.on(court, keep('balcony', () => plain(2.1, 2.15, { frame: FRAME, fw: 0.08, sashes: 2, room: 'home', deep: 0.03 }, false, LIME)), u, z + 0.05, 0.01)
  for (const z of FLOOR.slice(1, 3)) {
    box(m, [-13.2, -9.35, z - 0.2], 2.55, 6.35, 0.2, 0, WHITE)
    box(m, [-14.42, -9.35, z], 0.1, 6.35, 0.98, 0, WHITE)
    box(m, [-13.2, -12.46, z], 2.55, 0.1, 0.98, 0, WHITE)
  }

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
  const K: V3 = [-4.44, -10.38, 16]
  roof([OUT, -8.42, EAVE], A, P, S1, [-1.87, -12.58, 13.35], K, [-1.87, -8.42, 13.35])
  // that part has a hipped roof of its own
  const T: V3 = [-2.4, -10.38, 16],
    [se, ne]: V3[] = [[0.35, -12.58, 13.35], [0.35, -8.12, 13.35]]
  roof(se, ne, T)
  roof(ne, [-1.87, -8.12, 13.35], K, T)
  roof([-1.87, -12.58, 13.35], se, T, K)
  const cheek = side([0, -8.42], [-1.87, -8.42])
  m.face([cheek.at(0, EAVE + 0.65 * EAST, 0), cheek.at(1.87, 13.3, 0), cheek.at(0, 13.3, 0)], CLINKER)
  // eaves: white boards below, a gutter in front
  m.face([[0, -8.42, SOFFIT], [0, 0, SOFFIT], [-14.65, 0, SOFFIT], [-14.65, OUT, SOFFIT], [OUT, OUT, SOFFIT], [OUT, -8.42, SOFFIT]], WHITE)
  for (const [a, b, z0, z1] of [
    [[OUT, -8.42], [OUT, OUT], SOFFIT, EAVE],
    [[OUT, OUT], [-14.65, OUT], SOFFIT, EAVE],
    [[-14.65, -6.76], [-12.45, -6.76], SOFFIT, EAVE],
    [[-12.45, -6.76], [-12.45, -12.58], SOFFIT, EAVE],
    [[0.35, -12.58], [0.35, -8.12], 13.17, 13.35],
    [[0.35, -8.12], [-1.87, -8.12], 13.17, 13.35],
  ] as [V2, V2, number, number][])
    m.face(quad(side(a, b), 0, z0, far(a, b), z1), WHITE)
  m.face(([[-14.65, -6.1, SOFFIT], [-11.92, -6.1, SOFFIT], [-11.92, -12.58, SOFFIT], [-12.45, -12.58, SOFFIT], [-12.45, -6.76, SOFFIT], [-14.65, -6.76, SOFFIT]] as V3[]).reverse(), WHITE)
  m.face([[0, -12.58, 13.17], [0, -8.42, 13.17], [-1.87, -8.42, 13.17], [-1.87, -8.12, 13.17], [0.35, -8.12, 13.17], [0.35, -12.58, 13.17]], WHITE)
  if (fine) {
    const line = (p: V3[], r = 0.075) => tube(m, p, r, 7, GUTTER)
    line([[OUT + 0.07, -8.42, EAVE - 0.04], [OUT + 0.07, OUT + 0.07, EAVE - 0.04], [-14.65, OUT + 0.07, EAVE - 0.04]])
    line([[0.42, -12.58, 13.31], [0.42, -8.05, 13.31], [-1.8, -8.05, 13.31]], 0.06)
    // the pipes bend back under the eaves and run down beside the bay and the staircase
    for (const p of [
      [[OUT + 0.05, -3.86, EAVE - 0.1], [0.4, -3.86, 10.2], [0.1, -3.86, 9.85], [0.1, -3.86, 0]],
      [[-4.18, OUT + 0.05, EAVE - 0.1], [-4.18, 0.4, 10.2], [-4.18, 0.1, 9.85], [-4.18, 0.1, 0]],
      [[0.12, -12.4, 13.1], [0.09, -12.4, 12.8], [0.09, -12.4, 0]],
    ] as V3[][])
      line(p, 0.05)
  }

  // ---- flat dormers: three windows side by side to either street
  for (const [f, half, k, n, ww] of [
    [side([0.05, -8.15], [0.05, -3.75]), 2.2, EAST, 3, 1.18],
    [side([-4.5, 0.05], [-9, 0.05]), 2.25, NORTH, 3, 1.05],
  ] as [Face, number, number, number, number][]) {
    const foot = EAVE + 0.6 * k,
      top = 12.86,
      deep = (top - foot) / k,
      L = half * 2
    m.face(quad(f, 0, foot - 0.05, L, top), WHITE, fine ? Array.from({ length: n }, (_, i) => quad(f, (L * (i + 0.5)) / n - ww / 2, foot + 0.12, (L * (i + 0.5)) / n + ww / 2, top - 0.1)) : [])
    for (let i = 0; i < n; i++) p3(f, (L * (i + 0.5)) / n - ww / 2, foot + 0.12, ww, top - 0.22 - foot)
    m.face([f.at(L, foot, 0), f.at(L, top, -deep), f.at(L, top, 0)], LEAD)
    m.face([f.at(0, foot, 0), f.at(0, top, 0), f.at(0, top, -deep)], LEAD)
    f.block(m, -0.14, top, L + 0.14, top + 0.14, -deep - 0.1, 0.16, SLATE)
  }
  function p3(f: Face, u: number, v: number, wd: number, h: number) {
    out.on(f, keep(`d${wd} ${h.toFixed(2)}`, () => plain(wd, h, { frame: FRAME, fw: 0.075, room: 'home', deep: 0.06 }, fine, WHITE)), u, v)
  }
  // chimneys and roof windows, as the aerial picture shows them
  box(m, [-7.35, -4.8, 14.5], 0.62, 0.8, 3.7, 0, ROLL)
  box(m, [-7.5, -7.3, 14.5], 1.3, 0.62, 2.7, 0, ROLL)
  if (fine)
    for (const [x, y, W] of [[-7.35, -4.8, 0.74], [-7.5, -7.3, 1.42]]) box(m, [x, y, x === -7.35 ? 18.2 : 17.2], W, W > 1 ? 0.74 : 0.92, 0.08, 0, CAST)
  for (const [x, y] of [[-4.1, -6.6], [-2.7, -1.6]] as V2[]) {
    const n = y > -3,
      z = n ? EAVE + (OUT - y) * NORTH : EAVE + (OUT - x) * EAST,
      k = n ? NORTH : EAST,
      l = Math.hypot(1, k),
      f = new Face([x, y, z], n ? [0, k / l, 1 / l] : [k / l, 0, 1 / l])
    m.face(quad(f, -0.4, -0.55, 0.4, 0.55, 0.05), DARK)
  }

  // ---- what one bumps into
  prism(out.hit, [[0, -12.58], [0, -8.42], [B, -8.42], [B, -4.07], [0, -4.07], [0, 0.1], [-14.5, 0.1], [-14.5, -6.1], [-14.45, -12.58]], -0.5, SOFFIT)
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
  ])
    p.m.face(r, WHITE)
  p.m.face(quad(f, 0, 0, 1.05, 2.1, -0.14), WHITE)
  p.panes.add(f, 0.16, 1.45, 0.89, 1.95, -0.125, { ...PANE, frame: FRAME, fw: 0.03, room: 'dark' }, 0.5)
  for (let i = 0; i < 9; i++) f.block(p.m, 0.16, 0.22 + i * 0.13, 0.89, 0.22 + i * 0.13 + 0.05, -0.14, -0.115, { mat: 'paint', tint: '#b9bbb7' })
  f.block(p.m, 0.92, 1.0, 0.96, 1.12, -0.14, -0.08, DARK)
  return p
}
