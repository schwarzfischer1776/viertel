// Scharnhorststraße 33 to 39: a narrow piece with a passage under it, then two long brick houses of the 1950s that follow the bend of the
// street. White bands run through all three; 35 has loggias over its door, 39 a stair behind a grid of concrete and glass.
//
// MEASURED: outlines and ridges from the survey, eaves and dormers from the surface model, the fronts laid flat from two frames each of the
// drive of 21 May 2026 and one of a ride of 20 August 2023: about 10 cm along the street, 15 cm in height. Each long front is made of two
// straight pieces; the real ones bend in two or three places by 3 to 4 degrees. Backs are guessed from the aerial picture.
import { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2 } from '../../../../../kit/mesh.ts'
import type { Face } from '../../../../../kit/shapes.ts'
import {
  BARE,
  body,
  clinker,
  dormerBox,
  dormerLean,
  gap,
  grid,
  gridAt,
  house,
  letters,
  line,
  pipe,
  recess,
  rect,
  skin,
  windows,
  type P3,
  type Slope,
} from './fronts.ts'
import { DIM, GUTTER, local, raise, rails, sash, vent, WHITE, type Haus, type Row } from './haus.ts'

const Z = 57.3,
  BRICK = '#775348',
  wall = clinker(BRICK),
  pale: Paint = { mat: 'paint', tint: '#d6d5cf' },
  white: Paint = { mat: 'paint', tint: '#dcdcd8' },
  front = { mat: 'plaster', tint: '#bcbbb6' } as Paint,
  tile: Paint = { mat: 'roof-tile', tint: '#5c463c' },
  board: Paint = { mat: 'wood', tint: '#a9a59c' },
  // the same four heights on all three houses
  BANDS = [0.8, 3.86, 6.79, 9.72],
  across = (m: Mesh, f: Face, v: number, u0: number, u1: number, h = 0.13) => f.block(m, u0, v - h / 2, u1, v + h / 2, 0, 0.03, pale),
  mix = (a: V2, b: V2, t: number): V2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t],
  /** Two sashes in white plastic; the ground floor has pale sills, the others dark ones. */
  rows = (at: readonly number[], w: number, v: readonly number[], h: number, seed: number): Row[] => [
    { o: sash(w, h, wall, { sashes: [0.5, 0.5], deep: 0.17, sill: white, ledge: [0.05, 0.05, 0.02], seed }), at, v: v.slice(0, 1) },
    { o: sash(w, h, wall, { sashes: [0.5, 0.5], deep: 0.17, sill: DIM, ledge: [0.03, 0.03, 0.02], seed: seed + 1 }), at, v: v.slice(1) },
  ],
  common = {
    z: Z,
    roof: { eave: 10.8, ridge: 15.5, at: 0.5 },
    reach: 0.5,
    wall,
    tile,
    soffit: board,
    board,
    gutter: GUTTER,
    streaks: 0.12,
    edit: {
      style: 'house-brick',
      floors: 3,
      storey: 2.95,
      win: { frame: WHITE, w: 1.3, h: 1.35, sashes: 2, transom: 0, bars: [1, 1] as [number, number] },
      sides: { N: { rows: [] }, E: { rows: [] }, NE: { rows: [] } },
    },
  }
/** A small window of the cellar with two panes. */
export function hatch(out: Part, f: Face, u: number, v: number, w: number, h: number, fine: boolean, frame = '#8f908c') {
  const m = out.m
  f.block(m, u - w / 2, v, u + w / 2, v + h, 0, 0.012, { mat: 'paint', tint: frame })
  if (!fine) return
  for (const s of [-1, 1]) f.panel(m, u + (s * w) / 4 - w / 4 + 0.05, v + 0.05, u + (s * w) / 4 + w / 4 - 0.05, v + h - 0.05, 0.016, { mat: 'paint', tint: '#4a4d4e' }) // prettier-ignore
}
/** A long low dormer whose white front stands just behind the gutter, as all these houses have it; its roof hangs far over. */
export function dormer(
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
    h: number
    list: readonly (readonly [number, number])[]
  },
  fine: boolean,
) {
  const list = o.list.map(
    ([u, w]) =>
    windows({ w, h: o.h, frame: WHITE, e: 0.06, deep: 0.06, side: o.front, sill: null, sashes: w > 1 ? [0.5, 0.5] : [1], seed: u }, fine)(u, o.top - o.h - 0.24), // prettier-ignore
  )
  dormerLean(out, f, s, { u0: o.u0, u1: o.u1, v0: s.eave + 0.17, v1: o.top, rise: 0.3, front: o.front, cheek: o.cheek ?? o.front, tile: o.tile, soffit: DIM, over: 0.36, list, gutter: GUTTER }, fine) // prettier-ignore
}
/** The letter boxes of a whole house in the panel beside its door. */
function slots(m: Mesh, f: Face, u0: number, v0: number, u1: number, v1: number, d: number) {
  f.block(m, u0, v0, u1, v1, d - 0.02, d, { mat: 'paint', tint: '#c6c8c8' })
  const n = Math.round((v1 - v0) / 0.11)
  for (let j = 0; j < n; j++)
    for (const s of [0, 1]) {
      const [a, v] = [u0 + 0.03 + (s * (u1 - u0)) / 2, v0 + 0.03 + (j * (v1 - v0 - 0.03)) / n]
      f.block(m, a, v, a + (u1 - u0) / 2 - 0.06, v + 0.018, d, d + 0.006, DIM)
    }
}

/** A chimney of brick with a slab on top: u0 to u1 along the front, from depth d0 (behind) to d1. */
export function stackOf(
  m: Mesh,
  f: Face,
  u0: number,
  u1: number,
  d0: number,
  d1: number,
  v0: number,
  v1: number,
  p: Paint = clinker('#84503f'),
) {
  f.block(m, u0, v0, u1, v1, d0, d1, p)
  f.block(m, u0 - 0.06, v1, u1 + 0.06, v1 + 0.08, d0 - 0.06, d1 + 0.06, { mat: 'concrete', tint: '#8f8a80' })
}
/** The garden side from its left end to its right, as the aerial picture shows it: balconies one over the other (middle, width) and flat
 *  boxes on the roof (from, to, lower and upper edge). What the balconies are made of is a guess. */
export function garden(
  out: Part,
  a: V2,
  b: V2,
  o: {
    balconies: readonly (readonly [number, number])[]
    v?: readonly number[]
    boxes?: readonly (readonly [number, number, number, number])[]
    eave: number
    tan: number
    skin: Paint
    lid: Paint
  },
  fine: boolean,
) {
  const { f } = line(a, b, Z),
    m = out.m
  for (const [u, w] of o.balconies)
    for (const v of o.v ?? [1.0, 3.95, 6.9]) {
      f.block(m, u - w / 2, v - 0.16, u + w / 2, v, 0, 1.35, { mat: 'concrete', tint: '#a3a19a' })
      if (fine) rails(m, f, u - w / 2 + 0.03, u + w / 2 - 0.03, 0, 1.32, v, 0.95, white, true, 0.13)
      else f.block(m, u - w / 2, v, u + w / 2, v + 0.95, 1.28, 1.32, white)
    }
  for (const [u0, u1, v0, v1] of o.boxes ?? []) {
    const n = Math.max(1, Math.round((u1 - u0) / 1.7)),
      w = (u1 - u0) / n - 0.35,
      pane = windows(
        { w, h: 1.25, frame: WHITE, e: 0.07, deep: 0.05, side: o.skin, sill: null, sashes: w > 1 ? [0.5, 0.5] : [1], seed: u0 },
        fine,
      )
    dormerBox(out, f, { u0, u1, v0, v1, eave: o.eave, tan: o.tan, skin: o.skin, lid: o.lid, over: 0.15, list: Array.from({ length: n }, (_, i) => pane(u0 + ((u1 - u0) * (i + 0.5)) / n, v1 - 1.5)) }, fine) // prettier-ignore
  }
}

/** The narrow piece between 31 and 35: two floors over a passage, a steep strip of tiles before a flat roof. */
export function no33(fine: boolean) {
  const A: V2 = [125.5, 60.17],
    B: V2 = [122.24, 59.6],
    C: V2 = [123.5, 53.7],
    D: V2 = [126.3, 55.3],
    { f, L } = line(A, B, Z),
    plan = [A, B, C, D].map(p => local(f, p)),
    out = house(
      body('bb1b9', f, plan, [plan.map(([u, d]): P3 => [u, d, 9.4])], 3.62),
      { ...BARE, style: 'house-brick', wall, roof: { mat: 'roof-flat', tint: '#6a6965' }, floors: 2, storey: 2.9, win: { frame: WHITE, w: 1.2, h: 1.3, sashes: 2, transom: 0, bars: [1, 1] } }, // prettier-ignore
      [[A, B]],
      fine,
    ),
    m = out.m,
    w = windows(sash(1.32, 1.3, wall, { sashes: [0.5, 0.5], deep: 0.17, sill: white, ledge: [0.05, 0.05, 0.02], seed: 71 }), fine)
  skin(out, f, rect(0, 3.62, L, 9.4), wall, [w(1.38, 4.82), w(1.38, 7.7)], fine, 0, 0.1)
  // its ceiling, and the brick side of the passage that belongs to 31
  m.face([...plan].reverse().map(([u, d]) => f.at(u, 3.62, d)), { mat: 'plaster', tint: '#8d8a83' }) // prettier-ignore
  m.face([f.at(0.02, -0.6, 0), f.at(0.02, -0.6, -5), f.at(0.02, 3.64, -5), f.at(0.02, 3.64, 0)], wall)
  f.block(m, 0, 3.62, L, 3.97, -0.02, 0.04, pale)
  across(m, f, 6.74, 0, L)
  const dark: Paint = { mat: 'roof-tile', tint: '#4a4240' }
  m.face([f.at(-0.05, 9.4, 0.12), f.at(L, 9.4, 0.12), f.at(L, 10.45, -0.5), f.at(-0.05, 10.45, -0.5)], dark)
  f.block(m, -0.05, 9.33, L, 9.42, -0.02, 0.15, GUTTER)
  f.block(m, -0.05, 9.4, L, 10.47, -0.62, -0.5, DIM)
  if (fine) pipe(out, f, 0.02, 10.2, 0.05, 0.14, { mat: 'paint', tint: '#7b8083' })
  return out
}

/** Number 35. Its front bends a little in the middle, where the loggias end. */
export function no35(fine: boolean) {
  const A: V2 = [122.2, 59.6],
    M: V2 = [113.15, 56.25],
    B: V2 = [106.8, 53.5],
    [D, C]: V2[] = [
      [124.7, 47.8],
      [111.8, 42.6],
    ],
    N = mix(D, C, 0.583),
    V = [1.85, 4.75, 7.74],
    [u0, u1] = [7.5, 9.58],
    left: Haus = {
      ...common,
      id: 'b20fc',
      c: [A, M, N, D],
      rows: rows([1.98, 5.52], 1.3, V, 1.33, 73),
      pipes: [0.18],
      holes(out, f, fine) {
        const m = out.m,
          way = gridAt(
            {
              w: u1 - u0,
              h: 3.74,
              cols: [
                [0.7, [[2.08, 'leaf'], [0.38, 'solid'], [0.62, 'glass'], [0, 'glass']]],
                [0.72, [[0.72, 'glass'], [0.6, 'solid'], [0.76, 'glass'], [0.38, 'solid'], [0.62, 'glass'], [0, 'glass']]],
                [0, [[2.08, 'solid'], [0.38, 'solid'], [0.62, 'glass'], [0, 'glass']]],
              ],
              frame: white,
              fill: white,
              door: white,
              side: wall,
              deep: 0.14,
              e: 0.07,
              room: 'dark',
              seed: 75,
            }, // prettier-ignore
            fine,
          )(u0, 0.05),
          list = [way]
        for (const [v0, v1] of [
          [3.93, 6.72],
          [6.86, 9.65],
        ]) {
          list.push(gap(u0, v0, u1, v1))
          if (!fine) {
            f.panel(m, u0, v0, u1, v1, 0.02, { mat: 'plain', tint: '#3a2b27' })
            continue
          }
          const back = recess(out, f, u0, v0, u1, v1, 1.5, wall, { mat: 'concrete', tint: '#8c8983' }, { mat: 'plaster', tint: '#cfcdc6' })
          out.on(back, grid({ w: u1 - u0, h: 2.5, cols: [[0.95, [[0, 'leaf']]], [0, [[0.9, 'solid'], [0, 'glass']]]], frame: white, fill: white, door: white, side: wall, deep: -0.02, e: 0.08, room: 'home', seed: 76 + v0 }, true), 0, 0.02, 0) // prettier-ignore
        }
        return list
      },
      more(out, f, L, s, fine) {
        const m = out.m
        across(m, f, BANDS[0], 0, u0)
        across(m, f, BANDS[0], u1, L)
        for (const v of BANDS.slice(1)) across(m, f, v, 0, L)
        for (const v of [3.93, 6.86]) rails(m, f, u0 + 0.02, u1 - 0.02, -0.08, -0.03, v, 0.92, white, fine, 0.115)
        f.block(m, u0 - 0.1, -0.5, u1 + 0.1, 0.05, 0, 0.3, { mat: 'concrete', tint: '#8c8a84' })
        stackOf(m, f, 0.35, 0.95, -6.7, -5.3, 13, 16.9)
        dormer(out, f, s, { u0: 2.75, u1: 7.9, top: 12.45, front, cheek: tile, tile, h: 0.55, list: [[3.4, 0.85], [4.6, 0.85], [5.8, 0.85], [7.05, 0.85]] }, fine) // prettier-ignore
        for (const u of [1.85, 5.2]) hatch(out, f, u, 0.24, 0.66, 0.4, fine)
        if (!fine) return
        slots(m, f, u0 + 0.78, 0.84, u0 + 1.36, 1.38, -0.08)
        letters(out, f, 7.12, 1.95, 0.24, 0.17, '35', '#2d2a28')
      },
    },
    right: Haus = {
      ...common,
      id: 'b20fc',
      c: [M, B, C, N],
      rows: rows([1.83, 5.17], 1.3, V, 1.33, 77),
      more(out, f, L, s, fine) {
        for (const v of BANDS) across(out.m, f, v, 0, L)
        dormer(out, f, s, { u0: 1.35, u1: 5.95, top: 12.45, front, cheek: tile, tile, h: 0.55, list: [[2.0, 0.85], [3.1, 0.85], [4.2, 0.85], [5.3, 0.85]] }, fine) // prettier-ignore
        for (const u of [1.7, 5.1]) hatch(out, f, u, 0.24, 0.66, 0.4, fine)
        vent(out.m, f, 6.55, 0.3, 0.36, 0.36, white, 0.01)
      },
    },
    out = new Part()
  out.put(raise(left, fine), [0, 0, 0])
  out.put(raise(right, fine), [0, 0, 0])
  garden(out, C, D, { balconies: [[3.7, 3.4], [9.8, 3.0]], boxes: [[2.1, 7.1, 12.65, 14.75], [8.8, 11.4, 12.65, 14.75]], eave: 10.8, tan: 0.78, skin: { mat: 'metal', tint: '#8a8a84' }, lid: { mat: 'metal', tint: '#8d918f' } }, fine) // prettier-ignore
  return out
}

/** Number 39. The stair stands behind panes in a grid of cast concrete, four wide and ten high. */
export function no39(fine: boolean) {
  const A: V2 = [106.8, 53.5],
    M: V2 = [97.5, 48.65],
    B: V2 = [92.2, 45.5],
    [D, C]: V2[] = [
      [111.4, 42.4],
      [98.5, 35.2],
    ],
    N = mix(D, C, 0.63),
    V = [1.98, 4.82, 7.78],
    [u0, u1] = [7.95, 10.38],
    cast: Paint = { mat: 'concrete', tint: '#aba89e' },
    grey: Paint = { mat: 'paint', tint: '#c3c6c6' },
    left: Haus = {
      ...common,
      id: 'batny',
      c: [A, M, N, D],
      rows: rows([2.9, 6.28], 1.46, V, 1.33, 81),
      pipes: [0.02],
      holes(out, _f, fine) {
        const row = [[0, 'glass'], [0, 'glass']] as const, // prettier-ignore
          pair = gridAt({ w: u1 - u0, h: 1.34, cols: [0, 0, 0, 0].map(w => [w, row] as const), frame: cast, side: cast, deep: 0.07, e: 0.07, room: 'dark', seed: 83 }, fine), // prettier-ignore
          door = gridAt(
            {
              w: 2.3,
              h: 2.2,
              cols: [
                [0.78, [[0, 'leaf']]],
                [1.28, [[0.78, 'glass'], [0.6, 'solid'], [0, 'glass']]],
                [0, [[0, 'solid']]],
              ],
              frame: grey,
              fill: grey,
              door: { mat: 'paint', tint: '#5b5f62' },
              side: wall,
              deep: 0.14,
              e: 0.08,
              seed: 85,
            }, // prettier-ignore
            fine,
          )
        void out
        return [door(u0, 0.08), ...[2.5, 3.94, 5.4, 6.88, 8.33].map(v => pair(u0, v))]
      },
      more(out, f, L, s, fine) {
        const m = out.m
        across(m, f, BANDS[0], 0, u0 - 0.03)
        for (const v of BANDS.slice(1)) across(m, f, v, 0, L)
        // the lintel over the door, and the beams between the pairs of rows
        for (const [a, b, d] of [
          [2.28, 2.5, 0.05],
          [5.28, 5.4, 0.02],
          [8.22, 8.33, 0.02],
        ])
          f.block(m, u0 - 0.04, a, u1 + 0.04, b, 0, d, cast)
        for (const u of [u0 - 0.04, u1]) f.block(m, u, 2.5, u + 0.04, 9.66, 0, 0.02, cast)
        f.block(m, u0 + 2.3, -0.5, u1, 2.28, 0, 0.012, wall)
        f.block(m, u0 - 0.1, -0.5, u1, 0.08, 0, 0.25, { mat: 'concrete', tint: '#8c8a84' })
        stackOf(m, f, 0.02, 0.62, -6.9, -4.9, 13, 17)
        dormer(out, f, s, { u0: 1.9, u1: L + 0.1, top: 12.45, front, tile, h: 0.55, list: [2.55, 3.95, 5.35, 6.7, 7.95, 9.2].map(u => [u, 0.85] as const) }, fine) // prettier-ignore
        for (const u of [2.7, 6.2]) hatch(out, f, u, 0.22, 1.05, 0.44, fine)
        if (!fine) return
        slots(m, f, u0 + 0.9, 0.9, u0 + 1.94, 1.4, -0.08)
        vent(m, f, 4.9, 0.3, 0.3, 0.36, white, 0.01)
        letters(out, f, 7.36, 2.05, 0.24, 0.17, '39', '#2d2a28')
      },
    },
    right: Haus = {
      ...common,
      id: 'batny',
      c: [M, B, C, N],
      rows: rows([1.27, 4.17], 1.36, V, 1.33, 87),
      more(out, f, L, s, fine) {
        for (const v of BANDS) across(out.m, f, v, 0, L)
        dormer(out, f, s, { u0: -0.1, u1: 5.25, top: 12.45, front, tile, h: 0.55, list: [0.6, 1.9, 3.2, 4.5].map(u => [u, 0.85] as const) }, fine) // prettier-ignore
        for (const u of [1.15, 4.0]) hatch(out, f, u, 0.22, 1.05, 0.44, fine)
      },
    },
    out = new Part()
  out.put(raise(left, fine), [0, 0, 0])
  out.put(raise(right, fine), [0, 0, 0])
  // on the garden side a broad box of sheet metal takes up most of the roof
  garden(out, C, D, { balconies: [[4.0, 3.7], [9.7, 3.5]], boxes: [[1.1, 13.7, 12.45, 15.0]], eave: 10.8, tan: 0.78, skin: { mat: 'metal', tint: '#858a8a' }, lid: { mat: 'metal', tint: '#8d9393' } }, fine) // prettier-ignore
  return out
}
