// Scharnhorststraße 20, 22 and 22a and Körnerstraße 8: one long house of about 1950 that turns round the corner, beige plaster, three
// storeys, a stair in every house with two windows in dark stone, red tiles and red dormers. And what the other houses of the street share.
//
// MEASURED: outlines and ridges from the survey, eaves and dormers from the surface model and the aerial picture, both fronts laid flat from
// the drive of 21 May 2026, three frames each: about 10 cm along the street, 20 cm in height, the west gable from s23/6. The bays,
// balconies and dormers at the back stand where the aerial picture and the surface model (1 m) show them; their windows are a guess.
import type { Opening } from '../../../../../kit/classical.ts'
import { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2 } from '../../../../../kit/mesh.ts'
import { Face, tube } from '../../../../../kit/shapes.ts'
import {
  bar,
  bump,
  chimney,
  clinker,
  cove,
  dormerLean,
  flank,
  foot,
  gap,
  gridAt,
  letters,
  line,
  pipe,
  plate,
  recess,
  rect,
  roofWindow,
  skin,
  windows,
  wing,
  type P3,
  type Slope,
} from './fronts.ts'
import { border, plaster, RED, sash, WHITE, type Row } from './haus.ts'
import { arched } from './stuck.ts'

// ---- shared by the houses of this street
/** Zero of every front here, above sea level. The pavement lies 0.3 to 0.75 higher. */
export const Z = 57.3,
  /** Gutters and the edges of roofs: dull, or the sky shines white on them. */ GUTTER: Paint = { mat: 'paint', tint: '#56524f' }
/** One wall with its windows, something to bump into and the dirt at its foot. */
export function side(out: Part, a: V2, b: V2, top: number, p: Paint, rows: readonly Row[], fine: boolean, more: readonly Opening[] = []) {
  const { f, L } = line(a, b, Z),
    holes = rows.flatMap(r => {
      const w = windows(r.o, fine)
      return r.v.flatMap((v, k) => r.at.map((u, i) => w(u, v, r.shut?.(i, k) ?? 0)))
    })
  skin(out, f, rect(0, -0.8, L, top), p, [...holes, ...more], fine, 0, 0.2)
  bump(out, f, 0, -0.8, L, top)
  if (fine) foot(out, f, L, 0.5)
  return { f, L }
}
export type Hip = {
  /** Lower edge of the tiles, level all round, and how far it hangs in front of the walls. */ low: number
  over: number
  /** The ridge: from u to u, its depth and height. */ from: number
  to: number
  d: number
  top: number
  tile: Paint
  edge: Paint
  /** Ends that lean on a neighbour have no eaves. */ free?: readonly [boolean, boolean]
}
/** A hipped roof over the rectangle u0 to u1 and front to back. Returns its slopes as the dormers want them: front, left, right. */
export function hip(out: Part, f: Face, [u0, u1, front, back]: readonly [number, number, number, number], r: Hip, fine: boolean) {
  const [l, k] = r.free ?? [true, true],
    a = l ? u0 - r.over : u0,
    b = k ? u1 + r.over : u1,
    [c, e] = [front + r.over, back - r.over],
    A: P3 = [a, c, r.low],
    B: P3 = [b, c, r.low],
    C: P3 = [b, e, r.low],
    D: P3 = [a, e, r.low],
    P: P3 = [r.from, r.d, r.top],
    Q: P3 = [r.to, r.d, r.top],
    lift = (p: P3) => f.at(p[0], p[2] + 0.12, p[1]),
    ridge = (p: P3, q: P3) => tube(out.m, [lift(p), lift(q)], 0.095, 6, typeof r.tile === 'object' ? { ...r.tile, k: 0.88 } : r.tile, true)
  plate(out.m, f, [A, B, Q, P], r.tile, r.edge, fine)
  plate(out.m, f, [C, D, P, Q], r.tile, r.edge, fine)
  if (r.from > a + 0.05) plate(out.m, f, [D, A, P], r.tile, r.edge, fine)
  if (r.to < b - 0.05) plate(out.m, f, [B, C, Q], r.tile, r.edge, fine)
  if (fine) {
    ridge(P, Q)
    if (r.from > a + 0.05) for (const p of [A, D]) ridge(p, P)
    if (r.to < b - 0.05) for (const p of [B, C]) ridge(p, Q)
  }
  const slope = (run: number): Slope => {
    const tan = (r.top - r.low) / run
    return { at: 0, eave: r.low + r.over * tan + 0.1, tan }
  }
  return { front: slope(c - r.d), left: slope(r.from - a), right: slope(b - r.to), back: slope(r.d - e) }
}
/** Seams of standing sheet metal: thin ribs from v0 to v1. */
export function seams(m: Mesh, f: Face, us: readonly number[], v0: number, v1: number, d: number, p: Paint) {
  for (const u of us) f.block(m, u - 0.012, v0, u + 0.012, v1, d, d + 0.03, p)
}
/** Numbers from a to b in even steps of about `s`. */
export const steps = (a: number, b: number, s: number) => {
  const n = Math.max(1, Math.round((b - a) / s))
  return Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n)
}

/** A bay that stands `D` in front of a wall from the ground up to `top`. `cheek`: where its sides end at the back wall and at the front, if
 *  something else goes on above. */
export function bay(
  out: Part,
  f: Face,
  [u0, u1, D]: readonly [number, number, number],
  top: readonly V2[],
  p: Paint,
  list: readonly Opening[],
  fine: boolean,
  cheek: V2 = [top[0][1], top[0][1]],
) {
  // prettier-ignore
  skin(out, f, [[u0, -0.9], [u1, -0.9], ...top], p, list, fine, D, 0.2) // prettier-ignore
  const [l, r] = [flank(f, u0, 0, D, 'left').f, flank(f, u1, 0, D, 'right').f]
  skin(out, l, [[0, -0.9], [D, -0.9], [D, cheek[1]], [0, cheek[0]]], p, [], false, 0, 0) // prettier-ignore
  skin(out, r, [[0, -0.9], [D, -0.9], [D, cheek[0]], [0, cheek[1]]], p, [], false, 0, 0) // prettier-ignore
  bump(out, new Face(f.at(0, 0, D), f.n, f.t), u0, -0.9, u1, 3)
  bump(out, l, 0, -0.9, D, 3)
  bump(out, r, 0, -0.9, D, 3)
}
/** Balconies one above the other: slabs, railings of upright bars, and posts below the outer corners unless they hang between walls. */
export function balconies(
  out: Part,
  f: Face,
  [u0, u1, D]: readonly [number, number, number],
  floors: readonly number[],
  fine: boolean,
  between = false,
) {
  // prettier-ignore
  const m = out.m,
    slab: Paint = { mat: 'concrete', tint: '#a3a29c' },
    iron: Paint = { mat: 'paint', tint: '#6d7376' }
  for (const v of floors) {
    // from afar only the edge of the slab and a shade for the railing
    if (!fine) {
      f.panel(m, u0, v - 0.18, u1, v + 0.5, D, slab)
      continue
    }
    f.block(m, u0, v - 0.18, u1, v, 0, D, slab)
    f.block(out.hit, u0, v - 0.18, u1, v + 1, D - 0.06, D, 'plain')
    const sheets: [Face, number, number, number][] = [[f, u0, u1, D]]
    if (!between) sheets.push([flank(f, u0, 0, D, 'left').f, 0, D, 0], [flank(f, u1, 0, D, 'right').f, 0, D, 0])
    for (const [g, a, b, d] of sheets) {
      for (const y of [0.09, 0.98]) bar(m, g, [a, v + y], [b, v + y], 0.04, d - 0.06, d - 0.02, iron)
      for (const u of steps(a + 0.06, b - 0.06, 0.13)) bar(m, g, [u, v + 0.09], [u, v + 0.98], 0.016, d - 0.048, d - 0.032, iron)
    }
  }
  const high = Math.max(...floors)
  if (fine && !between && D > 1.3) for (const u of [u0, u1 - 0.1]) f.block(m, u, -0.9, u + 0.1, high, D - 0.1, D, iron)
}

// ---- the beige row
const WALL = plaster('#978d80'),
  PALE = plaster('#c6c2b8'),
  BROWN: Paint = { mat: 'stone', tint: '#5d5047' },
  LOW = 10.5,
  OVER = 0.48,
  TILED: Paint = { mat: 'roof-tile', tint: '#6e3f37' },
  SILLS = [2.45, 5.45, 8.45],
  H = 1.5
/** The window of all four houses: a fixed light below, a sash above, deep in a pale reveal. `seed` changes what is behind the glass. */
const pane = (w: number, fine: boolean, seed: number, low = true) =>
  gridAt({ w, h: H, cols: [[0, low ? [[0.38, 'glass'], [0, 'glass']] : [[0, 'glass']]]], frame: { mat: 'paint', tint: WHITE }, e: 0.085, deep: 0.24, side: PALE, sill: PALE, ledge: [0.05, 0.05, 0.05], room: 'home', seed }, fine) // prettier-ignore
/** All the openings of a front: ordinary axes, and the stair with its two windows and its door. */
function openings(
  out: Part,
  f: Face,
  axes: readonly number[],
  stairs: readonly number[],
  w: number,
  door: number,
  fine: boolean,
  low = true,
) {
  const kinds = [3, 8, 14].map(s => pane(w, fine, s, low)),
    list: Opening[] = [],
    stair = windows(sash(1.02, 1.72, BROWN, { deep: 0.27, sill: BROWN, room: 'hall', e: 0.09 }), fine),
    bow = arched({ w: 1.02, h: 1.72, arch: 0.17, surround: 0.1, proud: 0.03, trim: BROWN, deep: 0.27, sill: 0.13, sashes: 1, bars: [1, 1], transom: 0, frame: WHITE, fw: 0.1, room: 'hall' }, fine) // prettier-ignore
  axes.forEach((u, i) =>
    SILLS.forEach((v, k) => {
      list.push(kinds[(i * 2 + k) % 3](u - w / 2, v))
      if (fine) border(out.m, f, u - w / 2, v, u + w / 2, v + H, 0.06, PALE, 0.012, 0)
    }),
  )
  for (const u of stairs) {
    list.push(stair(u, 4.0), bow(u, 7.02))
    if (fine) border(out.m, f, u - 0.51, 4.0, u + 0.51, 5.72, 0.1, BROWN, 0.03)
    border(out.m, f, u - 0.66, door, u + 0.66, 2.85, 0.13, BROWN, 0.05, 0)
    if (!fine) f.panel(out.m, u - 0.66, door, u + 0.66, 2.85, 0.03, BROWN)
    list.push(gap(u - 0.66, door, u + 0.66, 2.85))
    if (!fine) continue
    // the door stands back between stone cheeks: a pale leaf with narrow upright strips of glass
    const back = recess(out, f, u - 0.66, door, u + 0.66, 2.85, 0.45, BROWN, { mat: 'stone', tint: '#8d8a83' }),
      strips = [0, 0, 0, 0, 0].map((): [number, [number, 'solid' | 'glass'][]] => [0, [[0.32, 'solid'], [0, 'glass']]]), // prettier-ignore
      leaf = gridAt({ w: 1.32, h: 2.85 - door, cols: strips, frame: { mat: 'paint', tint: '#cfcdc6' }, side: BROWN, deep: 0.02, e: 0.09, room: 'hall' }, fine)(0, 0) // prettier-ignore
    out.on(back, leaf.part, 0, 0, 0.03)
    f.block(out.m, u - 0.75, -0.4, u + 0.75, door, -0.02, 0.35, { mat: 'concrete', tint: '#8c8a84' })
    f.block(out.hit, u - 0.75, -0.4, u + 0.75, door, -0.02, 0.35, 'plain')
  }
  return list
}
const LID: Paint = { mat: 'metal', tint: '#6d7275' }
/** A dormer hung with red tiles, its roof a gently sloping sheet. `kinds`: panel (p) and window (w, or g in one frame) from left to right. */
function dormer(out: Part, f: Face, s: Slope, u: number, kinds: string, w: number, fine: boolean) {
  const white: Paint = { mat: 'paint', tint: WHITE },
    part = (width: number, cols: string) => gridAt({ w: width, h: 1.25, cols: [...cols].map(k => [0, [[0, k === 'p' ? 'solid' : 'glass']]]), frame: white, fill: { mat: 'paint', tint: '#d6d6d1' }, side: TILED, e: 0.075, deep: 0.05, room: 'home', seed: cols.length + Math.round(u) }, fine), // prettier-ignore
    // a panel and a window fill the front; two windows stand apart with tiles between them
    list = /[pg]/.test(kinds)
      ? [part(w - 0.24, kinds)(u - w / 2 + 0.12, 11.82)]
      : [...kinds].map((k, i) => part(0.86, k)(u + (i - (kinds.length - 1) / 2) * 1.22 - 0.43, 11.82))
  dormerLean(out, f, s, { u0: u - w / 2, u1: u + w / 2, v0: s.eave + s.tan * 0.55, v1: 13.25, rise: 0.17, front: TILED, cheek: TILED, tile: LID, soffit: LID, over: 0.1, list }, fine) // prettier-ignore
}

export function reihe(fine: boolean) {
  const out = new Part(),
    A: V2 = [131.8, 77.8],
    E: V2 = [169.3, 92.3],
    { f, L } = line(A, E, Z),
    BACK = -9.78,
    at = (u: number, d: number): V2 => [f.at(u, 0, d)[0], f.at(u, 0, d)[1]],
    STAIRS = [7.03, 20.05, 33.9],
    axes = [3.15, 4.93, 9.2, 10.95, 12.7, 14.45, 16.2, 17.9, 22.25, 24.0, 25.75, 28.2, 29.95, 31.7, 36.1, 37.85],
    holes = openings(out, f, axes, STAIRS, 1.15, 0.5, fine)
  skin(out, f, rect(0, -0.8, L, 11), WALL, holes, fine, 0, 0.2)
  bump(out, f, 0, -0.8, L, 11)
  if (fine) foot(out, f, L, 0.5)
  // the ends and the yard
  const win = { o: sash(1.15, H, PALE, { deep: 0.24, seed: 5 }), v: SILLS }
  const west = side(out, at(0, BACK), A, 11.25, WALL, [{ ...win, at: [6.95] }], fine),
    east = side(out, E, at(L, BACK), 11.2, WALL, [], fine)
  // the yard front, seen from the yard: windows at the ends, a balcony door in each gap between the bays
  const BAYS = [9.8, 16.9, 23.45, 30.4],
    HALF = 2.4,
    DEEP = 1.92,
    way: Row = { o: sash(0.95, 2.15, PALE, { deep: 0.24, sill: null, seed: 7 }), at: [13.3, 20.2, 26.9, 35.2], v: [1.68, 4.68, 7.68] },
    yard = side(out, at(L, BACK), at(0, BACK), 11, WALL, [{ ...win, at: [3.9, 6.3, 37.7] }, way], fine)
  const s = hip(out, f, [0, L, 0, BACK], { low: LOW, over: OVER, from: 2.9, to: 37, d: -4.9, top: 15.85, tile: RED, edge: GUTTER }, fine)
  cove(out, f, [[0, BACK], [0, 0], [L, 0], [L, -5.3]], 10.22, 10.46, OVER, WALL, fine, GUTTER) // prettier-ignore
  cove(out, yard.f, [[2.6, 0], [L, 0]], 10.22, 10.46, OVER, WALL, fine, GUTTER) // prettier-ignore
  for (const [u, k] of [[4.4, 'pw'], [8.9, 'wp'], [17.7, 'pw'], [22.2, 'wp'], [31.0, 'pw'], [35.5, 'wp']] as const) dormer(out, f, s.front, u, k, 2.1, fine) // prettier-ignore
  dormer(out, west.f, s.left, 5.95, 'gg', 1.75, fine)
  dormer(out, east.f, s.right, 6, 'w', 1.5, fine)
  for (const u of [4.85, 35.6]) dormer(out, yard.f, s.back, u, 'pw', 2.0, fine)
  // four bays with gables of their own climb from the yard into the roof
  const [v, top] = [13.3, 14.6],
    small = [2, 6].map(seed => windows(sash(0.95, 1.3, PALE, { deep: 0.2, seed }), fine)),
    attic = windows(sash(0.95, 1.1, PALE, { deep: 0.2, seed: 12 }), fine)
  BAYS.forEach((c, i) => {
    const [a, b] = [c - HALF, c + HALF],
      list = [-1.05, 1.05].flatMap((x, k) => [...SILLS.map((y, n) => small[(i + k + n) % 2](c + x, y + 0.1)), attic(c + x, 11.65)])
    bay(out, yard.f, [a, b, DEEP], [[b, v], [c, top], [a, v]], WALL, list, fine, [s.back.eave, s.back.eave - DEEP * s.back.tan]) // prettier-ignore
    wing(out, yard.f, s.back, { u0: a, u1: b, d: DEEP, v, top, over: 0.25, wall: WALL, tile: RED, soffit: GUTTER, gutter: GUTTER }, fine)
  })
  const FLOORS = [1.62, 4.62, 7.62]
  for (let i = 0; i < 3; i++) balconies(out, yard.f, [BAYS[i] + HALF, BAYS[i + 1] - HALF, DEEP - 0.3], FLOORS, fine, true)
  balconies(out, yard.f, [33.8, 39.3, DEEP], FLOORS, fine)
  balconies(out, yard.f, [3, 6.9, 1.15], [3.55], fine)
  for (const [u, d] of [
    [3.2, -5.2],
    [17.0, -5.1],
    [30.2, -4.9],
  ]) {
    // prettier-ignore
    const p = f.at(u, 0, d)
    chimney(out, p[0], p[1], Z + 15, Z + 16.75, 0.75, 0.5, Math.atan2(f.t[1], f.t[0]), clinker('#7a4a3c'), fine ? 1 : 0)
  }
  if (!fine) return out
  for (const u of [13.3, 26.6]) pipe(out, f, u, 10.45, 0.35, OVER + 0.07)
  for (const [u, t] of [[5.75, '22a'], [18.8, '22'], [35.3, '20']] as const) letters(out, f, u, 2.72, 0.5, 0.26, t, '#e2e0da', 0.02) // prettier-ignore
  for (const u of [2.4, 6.6, 11.3, 15.4, 20, 24.7, 28.6, 33.3]) roofWindow(out, f, u, 1.15, s.front.eave, s.front.tan, 0.6, 0.85)
  roofWindow(out, yard.f, 38, 1.15, s.back.eave, s.back.tan, 0.9, 0.9)
  return out
}

/** Körnerstraße 8: the same house turned round the corner. */
export function no8(fine: boolean) {
  const out = new Part(),
    A: V2 = [174.6, 102],
    B: V2 = [166, 116.7],
    { f, L } = line(A, B, Z),
    BACK = -10.66,
    at = (u: number, d: number): V2 => [f.at(u, 0, d)[0], f.at(u, 0, d)[1]],
    holes = openings(out, f, [2.45, 5.27, 11.15, 14.1], [8.1], 1.2, 0.85, fine, false),
    small = { o: sash(1.25, 1.2, PALE, { deep: 0.24, seed: 9 }), at: [3.65], v: [2.55, 5.55, 8.55] }
  skin(out, f, rect(0, -0.8, L, 11), WALL, holes, fine, 0, 0.2)
  bump(out, f, 0, -0.8, L, 11)
  if (fine) foot(out, f, L, 0.5)
  const north = side(out, B, at(L, BACK), 11.2, WALL, [small], fine),
    south = side(out, at(0, BACK), A, 11.2, WALL, [], fine)
  const yard = side(out, at(L, BACK), at(0, BACK), 11, WALL, [{ o: sash(1.15, H, PALE, { deep: 0.24, seed: 6 }), at: [1.8, 8.2, 11], v: SILLS }, { o: sash(1.9, 2.15, PALE, { deep: 0.24, sill: null, sashes: [0.5, 0.5], seed: 16 }), at: [4.3], v: [1.68, 4.68, 7.68] }], fine) // prettier-ignore
  const s = hip(out, f, [0, L, 0, BACK], { low: LOW, over: OVER, from: 3.3, to: 13.8, d: -5.33, top: 16.1, tile: RED, edge: GUTTER }, fine)
  cove(out, f, [[0, -8.4], [0, 0], [L, 0], [L, BACK], [4.4, BACK]], 10.22, 10.46, OVER, WALL, fine, GUTTER) // prettier-ignore
  for (const u of [5.0, 12.65]) dormer(out, f, s.front, u, 'ww', 2.65, fine)
  dormer(out, north.f, s.right, 5.3, 'w', 1.3, fine)
  dormer(out, south.f, s.left, 5.1, 'w', 1.5, fine)
  for (const u of [5.5, 11.2]) dormer(out, yard.f, s.back, u, 'pw', 1.95, fine)
  balconies(out, yard.f, [1, 6, 1.35], [1.62, 4.62, 7.62], fine)
  const p = f.at(8.85, 0, -2.3)
  chimney(out, p[0], p[1], Z + 12, Z + 14.6, 1.0, 0.55, Math.atan2(f.t[1], f.t[0]), clinker('#7a4a3c'), fine ? 2 : 0)
  if (!fine) return out
  for (const u of [0.2, L - 0.2]) pipe(out, f, u, 10.45, 0.65, OVER + 0.07)
  letters(out, f, 6.95, 2.72, 0.22, 0.26, '8', '#e2e0da', 0.02)
  for (const u of [2.9, 7.3, 10.5, 14.9]) roofWindow(out, f, u, 1.15, s.front.eave, s.front.tan, 0.6, 0.85)
  for (const u of [1.8, 7.2]) roofWindow(out, yard.f, u, 1.15, s.back.eave, s.back.tan, 0.9, 0.9)
  return out
}
