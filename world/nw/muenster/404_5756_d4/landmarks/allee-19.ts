// Bismarckallee 19: the small yellow house at the corner of Körnerstraße with its red hipped roof and white louvred shutters, the garage
// that leans on it, and the front garden behind a fence of white iron bows.
//
// MEASURED: three photos of 5 May 2020 and two frames of the drive of 21 May 2026 were solved together (3 to 6 pixels of 3840) and every wall
// was laid flat from them. Outline and ridge come from the survey, the line of the garden wall from the aerial picture. Guessed: the side
// towards the garden, and what lies behind the wisteria.
import type { Opening } from '../../../../../kit/classical.ts'
import { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, sweep, tube } from '../../../../../kit/shapes.ts'
import type { BuildingEdit } from '../../../../../kit/types.ts'
import { coat, hipped, hung } from './allee-15.ts'
import {
  BARE,
  bump,
  chimney,
  clinker,
  curb,
  foot,
  gap,
  gridAt,
  house,
  leaf,
  letters,
  line,
  recess,
  rect,
  railing,
  skin,
  solid,
  windows,
  ZINC,
} from './fronts.ts'
import { plaster } from './haus.ts'
import { PLAN } from './plan-allee.ts'
import { ground } from './plans.ts'

const Z = 57,
  /** Where the roof meets the wall, and its pitch. */ EAVE = 6.98,
  REACH = 0.45,
  YELLOW = plaster('#cdbd58'),
  TILES: Paint = { mat: 'roof-tile', tint: '#ad5734' },
  WHITE: Paint = { mat: 'paint', tint: '#dcdcd6' },
  FRAME = '#dfe0db',
  BLUE: Paint = { mat: 'paint', tint: '#566670' },
  DARK: Paint = { mat: 'stone', tint: '#3b3d40' },
  BRICK = clinker('#7c4337', true),
  SAND: Paint = { mat: 'stone', tint: '#b9a78c' },
  A: V2 = [157.16, 198],
  B: V2 = [149.01, 190.96],
  C: V2 = [154.59, 184.49],
  G: V2 = [162.56, 191.78]

/** The low iron ornament before a window: bows that cross each other between two rods. */
function lace(w: number, fine: boolean): Part {
  const out = new Part(),
    f = new Face([-w / 2, 0, 0], [0, -1, 0]),
    m = out.m,
    h = 0.24,
    n = Math.round(w / 0.155),
    s = w / n
  if (!fine) return out
  for (const v of [0.015, h]) f.block(m, 0, v - 0.007, w, v + 0.007, 0.035, 0.05, BLUE)
  for (let i = -1; i < n; i++) {
    // each loop is a pointed oval as wide as two steps, so that it crosses its neighbours
    const ring = Array.from({ length: 13 }, (_, k): V3 => {
      const a = (k / 12) * Math.PI * 2
      return f.at(Math.max(0, Math.min(w, (i + 1) * s + Math.sin(a) * s * 0.92)), 0.125 + Math.cos(a) * 0.11, 0.042)
    })
    tube(m, ring, 0.0055, 4, BLUE)
  }
  return out
}
/** A white shutter with narrow louvres that overlap, so that only fine lines of shadow show between them. */
function louvres(w: number, h: number, fine: boolean): Part {
  if (!fine) return leaf(w, h, WHITE, fine)
  const out = new Part(),
    m = out.m,
    f = new Face([0, 0, 0], [0, -1, 0]),
    e = 0.06,
    n = Math.round((h - 2 * e) / 0.062),
    s = (h - 2 * e) / n
  m.solid = false
  f.block(m, 0, 0, w, h, 0.01, 0.022, WHITE)
  for (const [a, b, c, d] of [
    [0, 0, w, e],
    [0, h - e, w, h],
    [0, e, e, h - e],
    [w - e, e, w, h - e],
  ])
    f.block(m, a, b, c, d, 0.022, 0.046, WHITE)
  f.panel(m, e, e, w - e, h - e, 0.0225, { mat: 'plain', tint: '#54534b' })
  m.paint({ mat: 'plain', tint: '#d3d3cc' })
  for (let i = 0; i < n; i++) {
    const v = e + i * s
    m.face([f.at(e, v, 0.045), f.at(w - e, v, 0.045), f.at(w - e, v + s * 0.8, 0.029), f.at(e, v + s * 0.8, 0.029)])
  }
  return out
}
/** A shutter on its two iron straps, beside an opening. Left ones hang with their right edge at u. */
function shutter(out: Part, f: Face, l: Part, u: number, v: number, w: number, h: number, side: 1 | -1, fine: boolean) {
  out.on(f, l, side < 0 ? u - w : u, v, 0.03)
  if (fine)
    for (const y of [0.13, h - 0.16])
      f.block(out.m, side < 0 ? u : u - 0.09, v + y, side < 0 ? u + 0.09 : u, v + y + 0.05, 0.02, 0.05, WHITE)
}

export function no19(fine: boolean): Part {
  const edit: BuildingEdit = {
      ...BARE,
      style: 'house-plaster',
      wall: YELLOW,
      roof: TILES,
      eave: REACH,
      floors: 2,
      storey: 2.75,
      shutters: '#dcdcd6',
      win: { frame: FRAME, w: 1.05, h: 1.4, sashes: 2, transom: 0, bars: [2, 4] },
    },
    { f, L } = line(A, B, Z),
    g = line(G, A, Z),
    h = line(B, C, Z),
    plan = hipped('b4687', Z, [A, B, C, G], [[157.95, 193.22], [153.84, 189.49]], EAVE, 9.66), // prettier-ignore
    out = house(plan, edit, [[A, B], [B, C], [C, G], [G, A]], fine) // prettier-ignore

  // ---- street front
  const win = (w: number, h: number, rows: number) =>
      windows({ w, h, frame: FRAME, sashes: [0.5, 0.5], bars: [2, rows], e: 0.045, deep: 0.07, side: WHITE, sill: DARK, ledge: [0.06, 0.045, 0.05], room: 'dark', seed: rows }, fine),
    up = win(1.08, 1.43, 4),
    low = win(1.11, 1.88, 5),
    UP = [3.1, 6.14, 8.55],
    LOW = [2.37, 4.55, 6.16, 7.77, 9.35],
    list = [...UP.map(u => up(u, 4.97)), ...LOW.map(u => low(u, 1.71))] // prettier-ignore
  skin(out, f, rect(0, -0.3, L, EAVE), YELLOW, list, fine, 0, 0)
  bump(out, f, 0, -0.3, L, EAVE)
  f.block(out.m, -0.02, -0.3, L + 0.02, 1.04, 0, 0.025, BRICK)
  const wing = louvres(0.55, 1.47, fine),
    tall = louvres(0.58, 1.94, fine)
  for (const [u, s] of [
    [2.45, -1],
    [3.74, 1],
    [5.52, -1],
    [6.78, 1],
    [7.94, -1],
    [9.2, 1],
  ] as const)
    shutter(out, f, wing, u, 4.94, 0.55, 1.47, s, fine)
  shutter(out, f, tall, 1.68, 1.67, 0.58, 1.94, -1, fine)
  shutter(out, f, tall, 3.02, 1.67, 0.58, 1.94, 1, fine)
  const net = lace(1.13, fine)
  for (const u of LOW) out.on(f, net, u, 1.74, 0)
  if (fine) {
    foot(out, f, L, 0.45)
    letters(out, f, 0.55, 3.4, 0.24, 0.24, '19', '#2c2a26', 0.015)
  }

  entry(out, g.f, g.L, wing, fine)
  garden(out, f, L, h.f, h.L, fine)
  const r = line(C, G, Z)
  skin(out, r.f, rect(0, -0.3, r.L, EAVE), YELLOW, [up(2.1, 4.97), up(5.4, 4.97), up(8.7, 4.97), low(2.1, 1.71)], fine, 0, 0)
  bump(out, r.f, 0, -0.3, r.L, EAVE)

  // ---- eaves: no board in front, one sees the ends of the rafters and a gutter of zinc
  const M: V2 = [(G[0] + C[0]) / 2, (G[1] + C[1]) / 2],
    loop: V2[] = [M, G, A, B, C, M],
    WOOD: Paint = { mat: 'paint', tint: '#5d645c' }
  sweep(out.m, loop, [[0, 0], [REACH + 0.02, 0]], Z + 6.63, { mat: 'paint', tint: '#a9a68c' }, false, false) // prettier-ignore
  sweep(out.m, loop, [[REACH + 0.02, 0], [REACH + 0.02, 0.1]], Z + 6.63, WOOD, false, false) // prettier-ignore
  hung(out, loop, REACH, Z + 6.69, { mat: 'metal', tint: '#a4aaab' }, fine)
  if (fine)
    for (const s of [line(A, B, Z), g, h, r])
      for (let i = 0, n = Math.round(s.L / 1.25); i <= n; i++) {
        const u = 0.1 + ((s.L - 0.2) * i) / n
        s.f.block(out.m, u - 0.035, 6.53, u + 0.035, 6.63, 0, REACH - 0.02, WOOD)
      }
  const turn = Math.atan2(3.73, 4.11),
    at = (d: number): V2 => [157.95 - 0.7405 * d, 193.22 - 0.672 * d]
  chimney(out, ...at(0.85), 66.2, 67.16, 0.62, 0.5, turn, clinker('#54392f'), 0)
  chimney(out, ...at(3.75), 66.2, 67.16, 0.95, 0.5, turn, clinker('#54392f'), 0)
  if (fine) {
    const [x, y] = at(0.85)
    lathe(out.m, [x, y, 67.2], [[0.09, 0], [0.09, 0.16], [0.12, 0.18], [0.1, 0.27], [0, 0.29]], 8, { mat: 'metal', tint: '#3f4143' }) // prettier-ignore
  }
  rear(out, fine)
  fences(out, fine)
  return out
}

/** The side towards the drive: an arched doorway of sandstone, a lantern, two narrow windows behind grilles, a window with shutters. */
function entry(out: Part, f: Face, L: number, wing: Part, fine: boolean) {
  const m = out.m,
    [u0, u1, v0, v1] = [2.62, 3.72, 1.14, 3.32],
    list: Opening[] = [
      windows({ w: 1.08, h: 1.5, frame: FRAME, sashes: [0.5, 0.5], bars: [2, 4], e: 0.045, deep: 0.07, side: WHITE, sill: DARK, ledge: [0.06, 0.045, 0.05] }, fine)(3.3, 4.83),
      windows({ w: 0.55, h: 1.0, frame: '#50616a', bars: [1, 2], e: 0.05, deep: 0.1, side: YELLOW, sill: DARK, room: 'hall' }, fine)(0.68, 2.25),
      windows({ w: 0.5, h: 0.83, frame: '#50616a', bars: [1, 2], e: 0.05, deep: 0.1, side: YELLOW, sill: DARK, room: 'hall' }, fine)(1.95, 2.42),
      gap(u0, v0, u1, v1),
    ] // prettier-ignore
  skin(out, f, rect(0, -0.3, L, EAVE), YELLOW, list, fine, 0, 0)
  bump(out, f, 0, -0.3, L, EAVE)
  f.block(m, 0, -0.3, u0 - 0.17, 1.1, 0, 0.025, BRICK)
  f.block(m, u1 + 0.17, -0.3, L + 0.02, 1.1, 0, 0.025, BRICK)
  shutter(out, f, wing, 2.74, 4.82, 0.55, 1.47, -1, fine)
  shutter(out, f, wing, 3.86, 4.82, 0.55, 1.47, 1, fine)
  // doorway: a deep niche in sandstone, round above
  const b = recess(out, f, u0, v0, u1, v1, 0.85, SAND, SAND)
  out.on(b, gridAt({ w: u1 - u0, h: v1 - v0, cols: [[u1 - u0, [[0, 'wood']]]], frame: { mat: 'wood', tint: '#54402e' }, door: { mat: 'wood', tint: '#5d452f' }, side: SAND, deep: -0.02, e: 0.07, leaf: 'panels' }, fine)(0, 0).part, 0, 0, 0) // prettier-ignore
  f.block(m, u0 - 0.17, -0.3, u1 + 0.17, v0, 0, 0.16, SAND)
  f.block(m, u0 - 0.17, v0, u0, v1 - 0.18, 0, 0.03, SAND)
  f.block(m, u1, v0, u1 + 0.17, v1 - 0.18, 0, 0.03, SAND)
  {
    const mid = (u0 + u1) / 2,
      n = fine ? 9 : 3,
      bow = (r: number, v: number, k: number): V2 => [mid - Math.cos((k * Math.PI) / n) * r, v1 - 0.18 + Math.sin((k * Math.PI) / n) * v]
    m.paint(SAND)
    for (let k = 0; k < n; k++) {
      // the stones of the arch outside, and the corners they leave in the opening
      const [a, c, d, e] = [bow(0.55, 0.18, k), bow(0.72, 0.36, k), bow(0.72, 0.36, k + 1), bow(0.55, 0.18, k + 1)]
      m.face([f.at(...a, 0.03), f.at(...e, 0.03), f.at(...d, 0.03), f.at(...c, 0.03)])
      m.face([f.at(...c, 0.03), f.at(...d, 0.03), f.at(...d, 0), f.at(...c, 0)])
      const t: V2 = [(a[0] + e[0]) / 2 < mid ? u0 : u1, v1]
      m.face([f.at(...a, 0.005), f.at(...e, 0.005), f.at(e[0], v1, 0.005), f.at(a[0], t[1], 0.005)])
      m.face([f.at(...a, -0.5), f.at(...e, -0.5), f.at(...e, 0.005), f.at(...a, 0.005)])
    }
  }
  if (!fine) return
  foot(out, f, L, 0.4)
  // grilles: pairs of rods with a ring above
  for (const [u, v, w, h] of [
    [0.68, 2.27, 0.5, 0.96],
    [1.95, 2.44, 0.45, 0.79],
  ]) {
    for (const k of [-0.5, -0.17, 0.17, 0.5]) f.block(m, u + k * w - 0.008, v, u + k * w + 0.008, v + h, 0.0, 0.02, BLUE)
    for (const y of [0.02, h - 0.14, h]) f.block(m, u - w / 2, v + y - 0.01, u + w / 2, v + y, 0.0, 0.022, BLUE)
  }
  // a railing of zigzag bars to lean a bicycle on, on three hooks
  const net = railing(2.3, 0.33, 'zigzag', BLUE, fine, 0.16, 0.13)
  out.on(f, net, 5.25, 1.72, 0)
  for (const u of [4.15, 5.25, 6.35]) tube(m, [f.at(u, 1.72, 0.17), f.at(u, 1.6, 0.17), f.at(u, 1.56, 0)], 0.012, 5, BLUE)
  // a lantern of yellow glass on a bracket
  const q = (u: number, v: number, d: number) => f.at(u, v, d)
  tube(m, [q(4.5, 2.4, 0.02), q(4.5, 3.14, 0.02)], 0.014, 5, IRONY)
  tube(m, [q(4.5, 2.98, 0.02), q(4.47, 3.1, 0.12), q(4.45, 3.05, 0.26), q(4.45, 2.96, 0.28)], 0.011, 5, IRONY)
  tube(m, [q(4.5, 2.5, 0.02), q(4.47, 2.46, 0.14), q(4.45, 2.55, 0.28)], 0.011, 5, IRONY)
  lathe(m, q(4.45, 2.56, 0.28), [[0.05, 0], [0.1, 0.1], [0.095, 0.18], [0.05, 0.27]], 10, { mat: 'paint', tint: '#b98d2b' }) // prettier-ignore
  lathe(m, q(4.45, 2.83, 0.28), [[0.13, 0], [0.04, 0.05], [0.03, 0.12], [0, 0.13]], 10, IRONY) // prettier-ignore
  f.block(m, 6.95, 2.16, 7.3, 2.58, 0, 0.1, { mat: 'metal', tint: '#a89568' })
  swan(out, f, 5.6, L - 0.72, 1.0)
}
const IRONY: Paint = { mat: 'metal', tint: '#35383a' }
/** A downpipe that swings from the gutter at u to the wall at `to`. */
function swan(out: Part, f: Face, u: number, to: number, footAt: number) {
  const P: Paint = { mat: 'paint', tint: '#8f9697' },
    k = Math.abs(to - u) > 1 ? to - Math.sign(to - u) * 0.28 : u
  tube(out.m, [f.at(k, 6.56, REACH + 0.1), f.at(k, 6.42, REACH + 0.1), f.at((k + to) / 2, 6.2, REACH * 0.62), f.at(to, 5.92, 0.1), f.at(to, footAt + 0.2, 0.1)], 0.05, 8, P) // prettier-ignore
  tube(out.m, [f.at(to, footAt + 1.1, 0.1), f.at(to, footAt - 0.3, 0.1)], 0.06, 8, { mat: 'paint', tint: '#7c8385' }, true)
  for (const v of [2.3, 4.2, 5.7]) f.block(out.m, to - 0.065, v - 0.015, to + 0.065, v + 0.015, 0, 0.165, { mat: 'paint', tint: '#6f7678' })
}

/** The side towards Körnerstraße: two tall windows over a balcony, all but hidden by wisteria. Below it an arbour of dark wood, closed
 *  towards the street by split logs and a gate between the corner of the house and the garden wall. */
function garden(out: Part, front: Face, W: number, f: Face, L: number, fine: boolean) {
  const m = out.m,
    WOOD: Paint = { mat: 'wood', tint: '#43362b' },
    tall = windows(
      { w: 1.02, h: 2.28, frame: FRAME, sashes: [0.5, 0.5], bars: [2, 6], e: 0.045, deep: 0.07, side: WHITE, sill: null, room: 'dark' },
      fine,
    ),
    low = windows(
      { w: 1.1, h: 2.1, frame: FRAME, sashes: [0.5, 0.5], bars: [2, 5], e: 0.045, deep: 0.07, side: WHITE, sill: null, room: 'dark' },
      fine,
    )
  skin(out, f, rect(0, -0.3, L, EAVE), YELLOW, [tall(2.9, 4.07), tall(5.42, 4.07), low(5.6, 1.2)], fine, 0, 0)
  bump(out, f, 0, -0.3, L, EAVE)
  f.block(m, -0.02, -0.3, L, 1.04, 0, 0.025, BRICK)
  const l = louvres(0.52, 2.0, fine)
  for (const [u, s] of [
    [2.37, -1],
    [3.43, 1],
    [4.89, -1],
    [5.95, 1],
  ] as const)
    shutter(out, f, l, u, 4.36, 0.52, 2.0, s, fine)
  f.block(m, 1.35, 3.8, 7.3, 4.06, 0, 1.1, { mat: 'plaster', tint: '#c9c6ba' })
  f.block(out.hit, 1.35, 3.8, 7.3, 5.0, 0, 1.1, 'plain')
  f.block(m, 1.35, 4.93, 7.3, 4.97, 1.03, 1.07, IRONY)
  for (let u = 1.4; u < 7.3; u += fine ? 0.13 : 1.4) f.block(m, u, 4.06, u + 0.014, 4.93, 1.04, 1.055, IRONY)
  for (const u of [1.37, 7.26]) f.block(m, u, 4.93, u + 0.02, 4.97, 0, 1.05, IRONY)
  // the arbour: a line of posts goes on from the front of the house, another runs beside the garden wall
  const g = new Face(front.at(W, 0, -0.1), front.n, front.t),
    END = 3.5
  for (const u of [0.28, 1.62, END]) g.block(m, u - 0.06, 0.5, u + 0.06, 3.05, -0.06, 0.06, WOOD)
  for (const u of [3.9, 7.7]) f.block(m, u - 0.06, 0.5, u + 0.06, 3.05, END - 0.1, END + 0.02, WOOD)
  g.block(m, 0.02, 3.05, END + 0.25, 3.2, -0.07, 0.07, WOOD)
  f.block(m, 0, 3.05, 8.1, 3.2, END - 0.12, END + 0.02, WOOD)
  for (let u = 0.5; u < 8; u += fine ? 0.6 : 2) f.block(m, u - 0.035, 3.2, u + 0.035, 3.31, 0, END + 0.25, WOOD)
  g.block(out.hit, 0.3, 0.5, END, 2.2, -0.05, 0.05, 'plain')
  if (fine) {
    // struts in the corners below the beam
    for (const [u, s] of [
      [0.34, 1],
      [1.56, -1],
      [1.68, 1],
      [END - 0.06, -1],
    ])
      tube(m, [g.at(u, 2.6, 0), g.at(u + s * 0.45, 3.06, 0)], 0.035, 5, WOOD)
    for (let u = 0.4; u < 1.55; u += 0.1) lathe(m, g.at(u, 0.6, 0), [[0.05, 0], [0.05, 1.76], [0, 1.78]], 7, WOOD) // prettier-ignore
    for (let u = 1.74; u < END - 0.1; u += 0.13) {
      const sag = 0.16 * Math.sin(((u - 1.68) / (END - 1.74)) * Math.PI)
      g.block(m, u - 0.035, 0.95, u + 0.035, 1.92 - sag, -0.01, 0.01, WOOD)
    }
    for (const v of [1.12, 1.6]) g.block(m, 1.68, v, END - 0.06, v + 0.08, -0.04, -0.01, WOOD)
    swan(out, f, 0.25, 0.25, 1.0)
  } else g.panel(m, 0.3, 0.8, 1.6, 2.35, 0, WOOD)
  // the wisteria blooms in May: over the railing, over the beams, and down on the wall
  const o = { dense: 46, bloom: 26, size: 0.14, greens: ['#7f9640', '#90a64c', '#6c8438', '#a3ab4e'] },
    rail = new Face(f.at(0, 0, 1.0), f.n, f.t),
    over = new Face(g.at(0, 0, 0.08), g.n, g.t),
    beam = new Face(f.at(0, 0, END), f.n, f.t),
    // the same mass seen from a window or from a helicopter
    top = new Face(f.at(8.1, 3.42, 0.1), [0, 0, 1], [-f.t[0], -f.t[1], 0])
  coat(out, rail, [[1.1, 3.75], [2.3, 4.05], [4.2, 3.9], [7.3, 3.9], [7.6, 4.9], [6, 5.35], [4.4, 5.05], [3.4, 5.55], [2.2, 5.2], [1.2, 4.9]], fine, { ...o, thick: 0.5, seed: 'rail' }) // prettier-ignore
  coat(out, over, [[0.5, 2.85], [1.1, 2.55], [1.7, 3.0], [END - 0.4, 2.95], [END + 0.3, 2.7], [END + 0.35, 3.6], [2.2, 3.85], [0.9, 3.55], [0.35, 3.2]], fine, { ...o, thick: 0.36, seed: 'over' }) // prettier-ignore
  coat(out, beam, [[-0.3, 2.75], [2, 2.85], [5, 2.7], [8.2, 2.8], [8.4, 3.5], [5.2, 3.95], [2.6, 3.7], [1.2, 3.95], [-0.25, 3.6]], fine, { ...o, thick: 0.42, seed: 'beam' }) // prettier-ignore
  coat(out, top, [[-0.1, 0.5], [8.2, 0.9], [8.3, END], [-0.2, END]], fine, { ...o, dense: 24, bloom: 12, thick: 0.35, seed: 'top' }) // prettier-ignore
}

/** The garage under a roof of its own that joins the house to its neighbour. */
function rear(out: Part, fine: boolean) {
  const a: V2 = [164.99, 193.91],
    b: V2 = G,
    { f, L } = line(a, b, Z),
    edit: BuildingEdit = {
      ...BARE,
      style: 'house-plaster',
      wall: YELLOW,
      roof: TILES,
      eave: 0.3,
      verge: 0.05,
      floors: 1,
      win: { frame: FRAME, w: 1.2, h: 1.3, sashes: 2, transom: 0, bars: [1, 1] },
    },
    P: Paint = { mat: 'paint', tint: '#d9dad5' }
  out.put(house(PLAN.bac32, edit, [[a, b]], fine), [0, 0, 0])
  const gate = gridAt({ w: 2.24, h: 2.5, cols: [[1.12, [[0, 'solid']]], [1.12, [[0, 'solid']]]], frame: P, fill: P, side: { mat: 'paint', tint: '#33332f' }, deep: 0.1, e: 0.03 }, fine)(0.6, 0.93) // prettier-ignore
  skin(out, f, rect(0, -0.3, L, 3.79), YELLOW, [gate], fine, 0, 0.3)
  bump(out, f, 0, -0.3, L, 3.79)
  if (fine) {
    for (let u = 0.72; u < 2.8; u += 0.124)
      f.block(out.m, u - 0.004, 0.97, u + 0.004, 3.4, -0.122, -0.116, { mat: 'plain', tint: '#77776f' })
    for (const [u0, v0, u1, v1] of [
      [0.54, 0.93, 0.6, 3.49],
      [2.84, 0.93, 2.9, 3.49],
      [0.6, 3.43, 2.84, 3.49],
    ])
      f.block(out.m, u0, v0, u1, v1, 0, 0.02, { mat: 'paint', tint: '#33332f' })
    tube(out.m, [f.at(0.36, 3.5, 0.4), f.at(0.36, 3.34, 0.36), f.at(0.36, 3.1, 0.1), f.at(0.36, 0.75, 0.1)], 0.045, 8, { mat: 'paint', tint: '#8f9697' }) // prettier-ignore
  }
  f.block(out.m, 0, 3.5, L, 3.56, 0, 0.3, { mat: 'paint', tint: '#5d645c' })
  hung(out, [a, b], 0.3, Z + 3.57, ZINC, fine)
}

/** White iron bows in a row, each on two thin rods, with taller posts that carry a ball. `z` gives the foot of the fence. */
export function bows(
  m: Mesh,
  a: V3,
  b: V3,
  h: number,
  o: { pitch?: number; post?: number; strip?: number; low?: number; p?: Paint },
  fine: boolean,
) {
  const { pitch = 0.235, post = 4, strip = 0, low = 0.06, p = WHITE } = o,
    L = Math.hypot(b[0] - a[0], b[1] - a[1]),
    n = Math.max(1, Math.round(L / pitch)),
    turn = Math.atan2(b[1] - a[1], b[0] - a[0]),
    at = (t: number, v: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t + v],
    r = L / n / 2
  tube(m, [at(0, low + strip), at(1, low + strip)], 0.011, 5, p, true)
  if (strip) {
    tube(m, [at(0, 0.03), at(1, 0.03)], 0.014, 5, p, true)
    m.face([at(0, 0.03), at(1, 0.03), at(1, low + strip), at(0, low + strip)], { mat: 'metal', tint: '#4b4d50' })
    m.face([at(1, 0.03), at(0, 0.03), at(0, low + strip), at(1, low + strip)], { mat: 'metal', tint: '#4b4d50' })
  }
  if (h - r - low - strip > 0.3) tube(m, [at(0, h - r - 0.05), at(1, h - r - 0.05)], 0.009, 5, p, true)
  for (let i = 0; i <= n; i++) {
    const main = i % post === 0 || i === n
    if (!fine && !main) continue
    const c = at(i / n, main ? 0 : low + strip)
    box(m, c, main ? 0.026 : 0.014, main ? 0.026 : 0.014, (main ? h + 0.02 : h - r) - (main ? 0 : low + strip), turn, p)
    if (main && fine) lathe(m, at(i / n, h + 0.02), [[0.008, 0], [0.032, 0.016], [0.036, 0.036], [0.026, 0.06], [0, 0.07]], 8, p) // prettier-ignore
    if (i < n && fine)
      tube(
        m,
        Array.from({ length: 9 }, (_, k) => {
          const w = (k / 8) * Math.PI
          return at((i + 0.5 - Math.cos(w) / 2) / n, h - r + Math.sin(w) * r)
        }),
        0.0085,
        5,
        p,
      )
  }
}
/** The garden wall follows the corner of the street in a bend. Its fence stands on it; towards Körnerstraße it grows into a white wall. */
function fences(out: Part, fine: boolean) {
  const STONE: Paint = { mat: 'rustic', tint: '#8a7867' },
    TARRED = plaster('#47464a'),
    GREY = plaster('#74767c'),
    m = out.m,
    g = (x: number, y: number, h: number): V3 => [x, y, ground(x, y) + h],
    // the bend, a little rounded
    path: V2[] = [[154.25, 201.3], [151.9, 199.65], [149.6, 198.0], [147.5, 196.3], [146.0, 194.9], [145.25, 193.7], [145.0, 192.4], [145.15, 191.0], [145.6, 189.8], [146.1, 188.9]] // prettier-ignore
  curb(out, path.slice(0, 5), 0.3, 0.42, TARRED, STONE, fine, 0.03)
  curb(out, path.slice(4), 0.3, 0.42, GREY, STONE, fine, 0.03)
  for (let i = 0; i + 1 < path.length; i++) bows(m, g(...path[i], 0.48), g(...path[i + 1], 0.48), 0.27, { low: 0.05 }, fine)
  // the gate to the drive, closed
  const [a, b]: V2[] = [
    [156.38, 203.25],
    [154.4, 201.42],
  ]
  bows(m, g(...a, 0.02), g(...b, 0.02), 0.72, { strip: 0.22, pitch: 0.21, post: 4 }, fine)
  solid(out, [a, b], 0.8)
  const turn = Math.atan2(a[1] - b[1], a[0] - b[0])
  box(m, g(154.3, 201.33, -0.2), 0.42, 0.42, 0.66, turn, clinker('#5d4038'))
  box(m, g(154.3, 201.33, 0.46), 0.52, 0.48, 0.07, turn, STONE, true)
  box(m, g(156.62, 203.47, -0.2), 0.4, 0.42, 0.66, turn, TARRED)
  box(m, g(156.62, 203.47, 0.46), 0.48, 0.48, 0.07, turn, STONE, true)
  // a box of concrete for the dustbins, all but lost under a climber
  const [x, y]: V2 = [157.1, 204.0]
  box(m, g(x, y, -0.2), 1.05, 0.8, 1.38, turn, { mat: 'concrete', tint: '#a29e95' })
  box(out.hit, g(x, y, -0.2), 1.05, 0.8, 1.38, turn)
  const c = Math.cos(turn),
    s = Math.sin(turn),
    side = (u: number, d: number): V2 => [x + u * c - d * s, y + u * s + d * c],
    sheets: [V2, V2, V2[]][] = [
      [side(0.53, 0.41), side(-0.53, 0.41), [[-0.1, 0.7], [0.3, 0.55], [0.7, 0.8], [1.1, 0.4], [1.2, 1.5], [0.6, 1.75], [0, 1.6]]],
      [side(0.53, -0.41), side(0.53, 0.41), [[-0.1, 0], [0.9, 0.1], [0.95, 1.45], [0.4, 1.6], [-0.1, 1.4]]],
      [side(-0.53, 0.41), side(-0.53, -0.41), [[-0.1, 0.6], [0.9, 0.5], [0.9, 1.5], [0, 1.6]]],
    ] // prettier-ignore
  for (const [p, q, ring] of sheets) coat(out, line(p, q, ground(x, y)).f, ring, fine, { thick: 0.24, seed: 'bins' })
  // towards Körnerstraße: a plastered wall with a grey foot under a thick coat of ivy
  const wall: V2[] = [[146.1, 188.9], [147.9, 185.25], [150.1, 181.0], [152.6, 176.2], [154.9, 171.9]] // prettier-ignore
  curb(out, wall, 0.26, 1.85, plaster('#cfcdc5'), null, fine)
  solid(out, wall, 1.9)
  for (let i = 0; i + 1 < wall.length; i++) {
    // the street lies to the right of the path, so the sheet is read from its far end
    const street = line(wall[i], wall[i + 1], ground(...wall[i])),
      yard = line(wall[i + 1], wall[i], ground(...wall[i])),
      w = street.L
    street.f.block(m, 0, -0.2, w, 0.47, 0.13, 0.15, GREY)
    const q = new Face(street.f.at(0, 0, 0.13), street.f.n, street.f.t),
      k = new Face(yard.f.at(0, 0, 0.13), yard.f.n, yard.f.t)
    coat(out, q, [[i ? -0.1 : 0.35, 1.0 - (i % 2) * 0.1], [w * 0.3, 0.78], [w * 0.55, 0.95], [w * 0.8, 0.8], [w + 0.1, 0.92], [w + 0.1, 2.15], [w / 2, 2.25], [i ? -0.1 : 0.2, 2.1]], fine, { thick: 0.4, size: 0.115, dense: 170, seed: `k${i}` }) // prettier-ignore
    coat(out, k, [[-0.1, 1.2], [w + 0.1, 1.2], [w + 0.1, 2.15], [-0.1, 2.15]], fine, { thick: 0.25, dense: 60, seed: `y${i}` }) // prettier-ignore
  }
}
