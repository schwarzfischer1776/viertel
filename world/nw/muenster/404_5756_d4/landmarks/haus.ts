// A whole house in a row from a few measurements: body, front, plinth, eaves, downpipe. What makes each house itself is added by its own file.
//
// Everything is measured on the front: u from its left end seen from the street, v up from `z`, d towards the street.
import type { Opening } from '../../../../../kit/classical.ts'
import type { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2 } from '../../../../../kit/mesh.ts'
import { Face, tube } from '../../../../../kit/shapes.ts'
import type { BuildingEdit, SurveyBuilding } from '../../../../../kit/types.ts'
import {
  BARE,
  body,
  bump,
  dormerLean,
  foot,
  gap,
  gridAt,
  house,
  line,
  overhang,
  pipe,
  recess,
  rect,
  skin,
  windows,
  ZINC,
  type P3,
  type Slope,
  type Win,
} from './fronts.ts'

/** A point of the block in u and d of a front. */
export const local = (f: Face, [x, y]: V2): V2 => [
  (x - f.o[0]) * f.t[0] + (y - f.o[1]) * f.t[1],
  (x - f.o[0]) * f.n[0] + (y - f.o[1]) * f.n[1],
]
const mix = (a: V2, b: V2, t: number): V2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
export type Roof = {
  /** Where the roof meets the front wall. */ eave: number
  ridge: number
  /** Where the ridge lies between front (0) and back (1). */ at: number
  /** The same at the back wall. */ rear?: number
}
/** Two roof planes over a house with four corners: front left, front right, back right, back left. Houses on a bend are not quite square, so
 *  each plane is made of two triangles. */
export function ridged(f: Face, c: readonly V2[], r: Roof): { outline: V2[]; roofs: P3[][] } {
  const [A, B, C, D] = c.map(p => local(f, p)),
    P = mix(A, D, r.at),
    Q = mix(B, C, r.at),
    p = ([u, d]: V2, v: number): P3 => [u, d, v],
    rear = r.rear ?? r.eave
  return {
    outline: [A, B, C, D],
    roofs: [
      [p(A, r.eave), p(B, r.eave), p(Q, r.ridge)],
      [p(A, r.eave), p(Q, r.ridge), p(P, r.ridge)],
      [p(C, rear), p(D, rear), p(P, r.ridge)],
      [p(C, rear), p(P, r.ridge), p(Q, r.ridge)],
    ],
  }
}
/** Windows that are all alike: their middles along the front, and the lower edges of their rows. */
export type Row = {
  o: Win
  at: readonly number[]
  v: readonly number[]
  /** How far the roller shutter of a window is down, by axis and row. */ shut?: (i: number, k: number) => number
}
export type Haus = {
  id: string
  /** Corners on the ground: front left, front right, back right, back left. */ c: readonly [V2, V2, V2, V2]
  z: number
  roof: Roof
  /** Or the surveyed house as it is. */ plan?: SurveyBuilding
  /** How far the eaves stand out. */ reach: number
  wall: Paint
  tile: Paint
  /** Underside of the eaves, the board in front of it, the gutter. */ soffit: Paint
  board?: Paint
  gutter?: Paint | null
  /** Height of the plinth above z, its paint, how proud it stands, and where doors interrupt it. */
  plinth?: { h: number; p: Paint; d?: number; gaps?: readonly V2[] }
  rows: readonly Row[]
  /** Downpipes: where along the front. */ pipes?: readonly number[]
  edit?: BuildingEdit
  streaks?: number
  /** Upper edge of the wall, if it is not hidden behind the eaves. */ top?: number
  /** Openings of its own, and everything else. */ holes?: (out: Part, f: Face, fine: boolean) => Opening[]
  more?: (out: Part, f: Face, L: number, s: Slope, fine: boolean) => void
}
export function raise(h: Haus, fine: boolean): Part {
  const [a, b] = h.c,
    { f, L } = line(a, b, h.z),
    r = ridged(f, h.c, h.roof),
    depth = Math.hypot(h.c[3][0] - a[0], h.c[3][1] - a[1]),
    tan = (h.roof.ridge - h.roof.eave) / (depth * h.roof.at),
    plan = h.plan ?? body(h.id, f, r.outline, r.roofs),
    out = house(
      plan,
      { ...BARE, style: 'house-plaster', wall: h.wall, roof: h.tile, eave: h.reach, verge: 0.06, ...h.edit },
      [[a, b]],
      fine,
    ),
    low = h.roof.eave - tan * h.reach - 0.07,
    top = h.top ?? h.roof.eave,
    holes = h.rows.flatMap(row => {
      const w = windows(row.o, fine)
      return row.v.flatMap((v, k) => row.at.map((u, i) => w(u, v, row.shut?.(i, k) ?? 0)))
    })
  holes.push(...(h.holes?.(out, f, fine) ?? []))
  skin(out, f, rect(0, -0.6, L, top), h.wall, holes, fine, 0, h.streaks ?? 0.18)
  bump(out, f, 0, -0.6, L, top)
  if (fine) foot(out, f, L, 0.55)
  if (h.plinth) {
    const { h: v, p, d = 0.025, gaps = [] } = h.plinth
    let u = 0
    for (const [g0, g1] of [...gaps, [L, L] as V2]) {
      if (g0 - u > 0.02) f.block(out.m, u, -0.6, g0, v, 0, d, p)
      u = g1
    }
  }
  overhang(
    out,
    [a, b],
    h.z + h.roof.eave,
    h.reach,
    tan,
    h.soffit,
    fine,
    h.board ?? h.soffit,
    h.gutter === null ? undefined : (h.gutter ?? ZINC),
  )
  if (fine) for (const u of h.pipes ?? []) pipe(out, f, u, low + 0.08, 0.05, h.reach + 0.07)
  h.more?.(out, f, L, { at: 0, eave: h.roof.eave, tan }, fine)
  return out
}

// ---- parts many of these houses share
/** A frame of pale render round an opening, flush or nearly so: `e` wide. */
export function border(m: Mesh, f: Face, u0: number, v0: number, u1: number, v1: number, e: number, p: Paint, d = 0.012, foot = e) {
  f.block(m, u0 - e, v0 - foot, u0, v1 + e, 0, d, p)
  f.block(m, u1, v0 - foot, u1 + e, v1 + e, 0, d, p)
  f.block(m, u0, v1, u1, v1 + e, 0, d, p)
  if (foot) f.block(m, u0, v0 - foot, u1, v0, 0, d, p)
}
/** The same round every window of some rows. */
export const borders = (m: Mesh, f: Face, rows: readonly Row[], e: number, p: Paint, d = 0.012) => {
  for (const r of rows) for (const v of r.v) for (const u of r.at) border(m, f, u - r.o.w / 2, v, u + r.o.w / 2, v + r.o.h, e, p, d)
}
/** A small window or a grating of a cellar. */
export function vent(m: Mesh, f: Face, u: number, v: number, w: number, h: number, p: Paint, d = 0.03) {
  f.block(m, u - w / 2, v, u + w / 2, v + h, 0, d, { mat: 'plain', tint: '#16171a' })
  for (let i = 1; i < 5; i++) f.block(m, u - w / 2, v + (h * i) / 5 - 0.008, u + w / 2, v + (h * i) / 5 + 0.008, d, d + 0.012, p)
  for (const [a, b, c, e] of [
    [-w / 2 - 0.03, 0, -w / 2, h],
    [w / 2, 0, w / 2 + 0.03, h],
    [-w / 2 - 0.03, h, w / 2 + 0.03, h + 0.03],
    [-w / 2 - 0.03, -0.03, w / 2 + 0.03, 0],
  ])
    f.block(m, u + a, v + b, u + c, v + e, 0, d + 0.015, p)
}
/** A balcony railing round three sides: from u0 to u1, `d` in front of the wall, its foot at v. `bar`: distance of the uprights. */
export function rails(
  m: Mesh,
  f: Face,
  u0: number,
  u1: number,
  d0: number,
  d1: number,
  v: number,
  h: number,
  p: Paint,
  fine: boolean,
  step = 0.115,
) {
  const g = new Face(f.at(0, 0, d1 - 0.03), f.n, f.t),
    side = (u: number) => {
      for (const y of fine ? [0.08, h] : [h]) tube(m, [f.at(u, v + y, d0), f.at(u, v + y, d1)], 0.018, 5, p, true)
      if (fine) for (let d = d0 + step; d < d1 - 0.03; d += step) f.block(m, u - 0.007, v + 0.08, u + 0.007, v + h, d - 0.007, d + 0.007, p)
    }
  for (const y of fine ? [0.08, h] : [h]) g.block(m, u0, v + y - 0.018, u1, v + y + 0.018, 0, 0.03, p)
  const n = Math.max(1, Math.round((u1 - u0) / (fine ? step : 1.5)))
  for (let i = 0; i <= n; i++) {
    const u = u0 + ((u1 - u0) * i) / n
    g.block(m, u - 0.007, v + 0.08, u + 0.007, v + h, 0.008, 0.022, p)
  }
  side(u0)
  side(u1)
}

// ---- what the plain houses of the 1950s share
export const WHITE = '#dfe0dd',
  STONE: Paint = { mat: 'plaster', tint: '#c9c6bc' },
  TILE: Paint = { mat: 'roof-tile', tint: '#54443f' },
  RED: Paint = { mat: 'roof-tile', tint: '#70443a' },
  TAR: Paint = { mat: 'roof-flat', tint: '#55565a' },
  DIM: Paint = { mat: 'paint', tint: '#4b4c4d' },
  GUTTER: Paint = { mat: 'metal', tint: '#6f7477' },
  plaster = (tint: string): Paint => ({ mat: 'plaster', tint })
/** A plain sash window as all these houses have it now: one leaf, tilting, in white plastic. */
export const sash = (w: number, h: number, side: Paint, more: Partial<Win> = {}): Win => ({
  w,
  h,
  frame: WHITE,
  e: 0.075,
  deep: 0.2,
  side,
  sill: ZINC,
  ledge: [0.05, 0.04, 0.05],
  ...more,
})
/** A door in a recess with painted sides, a step before it. */
export function porch(
  out: Part,
  f: Face,
  fine: boolean,
  o: {
    u0: number
    u1: number
    v1: number
    v0?: number
    deep?: number
    side: Paint
    door: Paint
    glass?: boolean
    leaf?: number
    hand?: 1 | -1
  },
): Opening {
  const { u0, u1, v1, v0 = 0.12, deep = 0.75, leaf = 0.95 } = o,
    w = u1 - u0
  if (!fine) {
    f.panel(out.m, u0, v0, u1, v1, 0.03, { mat: 'plain', tint: '#3a3835' })
    return gap(u0, v0, u1, v1)
  }
  const b = recess(out, f, u0, v0, u1, v1, deep, o.side, { mat: 'stone', tint: '#8d8a83' }),
    rest = Math.max(0.02, w - leaf),
    g = gridAt(
      {
        w,
        h: v1 - v0,
        cols:
          rest > 0.15
            ? [
                [rest, [[0, 'solid']]],
                [leaf, [[2.05, o.glass === false ? 'wood' : 'leaf'], ...(v1 - v0 > 2.3 ? ([[0, 'glass']] as [number, 'glass'][]) : [])]],
              ]
            : [[w, [[0, o.glass === false ? 'wood' : 'leaf']]]],
        frame: o.door,
        fill: o.side,
        door: o.door,
        side: o.side,
        deep: -0.02,
        e: 0.06,
        leaf: 'flat',
        hand: o.hand,
      },
      fine,
    )(0, 0)
  out.on(b, g.part, 0, 0, 0)
  f.block(out.m, u0 - 0.05, -0.3, u1 + 0.05, v0, -0.02, 0.28, { mat: 'concrete', tint: '#8c8a84' })
  f.block(out.hit, u0 - 0.05, -0.3, u1 + 0.05, v0, -0.02, 0.28, 'plain')
  return gap(u0, v0, u1, v1)
}
/** The low band of windows that runs along the roof just behind the gutter. */
export function band(
  out: Part,
  f: Face,
  s: Slope,
  o: {
    u0: number
    u1: number
    top: number
    front: Paint
    cheek?: Paint
    tile: Paint
    rise?: number
    list: readonly (readonly [number, number])[]
    h?: number
    frame?: string
    over?: number
  },
  fine: boolean,
) {
  const v0 = s.eave + 0.42,
    h = o.h ?? 0.62,
    made = o.list.map(([u, w]) =>
      windows({ w, h, frame: o.frame ?? WHITE, e: 0.05, deep: 0.05, side: o.front, sill: null, sashes: w > 1.1 ? [0.5, 0.5] : [1] }, fine)(
        u,
        o.top - h - 0.22,
      ),
    )
  dormerLean(out, f, s, { u0: o.u0, u1: o.u1, v0, v1: o.top, rise: o.rise ?? 0.42, front: o.front, cheek: o.cheek ?? o.front, tile: o.tile, soffit: DIM, over: 0.34, list: made, gutter: GUTTER }, fine) // prettier-ignore
}
/** The cage of steel round a hatch in the roof. */
export function cage(m: Mesh, f: Face, u: number, v: number, d: number) {
  const w = 1.25,
    h = 1.05,
    at = (i: number, j: number, k: number) => f.at(u + i * w, v + j * h, d - k * 1.1)
  for (const k of [0, 1]) {
    for (const j of [0, 0.5, 1]) tube(m, [at(0, j, k), at(1, j, k)], 0.018, 4, ZINC)
    for (const i of [0, 0.5, 1]) tube(m, [at(i, 0, k), at(i, 1, k)], 0.018, 4, ZINC)
  }
  for (const i of [0, 1]) for (const j of [0.5, 1]) tube(m, [at(i, j, 0), at(i, j, 1)], 0.018, 4, ZINC)
}
