// Scharnhorststraße 41, 43 and 45: two dark brick houses under one wide eaves, with a passage and shallow balconies, and a house of fine
// wine-red brick whose white windows lie flush in the wall.
//
// MEASURED: outlines and ridges from the survey, eaves and dormers from the surface model, the fronts laid flat from two or three frames
// each of the drive of 21 May 2026 and one of a ride of 20 August 2023: about 10 cm along the street, 15 cm in height. The western end of
// 45 stands 30 cm behind its neighbour, which the survey leaves out. Backs are guessed from the aerial picture.
import type { Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2 } from '../../../../../kit/mesh.ts'
import type { Face } from '../../../../../kit/shapes.ts'
import { clinker, gap, grid, gridAt, line, odd, pipe, recess, roofWindow, windows } from './fronts.ts'
import { border, DIM, GUTTER, plaster, rails, sash, WHITE, type Haus, type Row } from './haus.ts'
import { shift } from './plain.ts'
import { dormer, garden, hatch, raised, stackOf } from './sued-mitte.ts'

const Z = 57.3,
  wall = clinker('#714e46'),
  tile: Paint = { mat: 'roof-tile', tint: '#7a4a3c' },
  white: Paint = { mat: 'paint', tint: '#dcdcd8' },
  cream: Paint = { mat: 'paint', tint: '#c9c4b2' },
  // old timber under the eaves, painted ochre once
  boards: Paint = { mat: 'wood', tint: '#a39171' },
  cast: Paint = { mat: 'concrete', tint: '#a19e95' },
  // bricks burnt to violet and black among the red ones
  BURNT = ['#3d2c2c', '#4a3230', '#82503f', '#54383a'],
  common = {
    z: Z,
    roof: { eave: 11.05, ridge: 16.1, at: 0.47 },
    reach: 0.7,
    wall,
    tile,
    soffit: boards,
    board: cream,
    gutter: GUTTER,
    streaks: 0.1,
    edit: {
      style: 'house-brick',
      floors: 3,
      storey: 3.05,
      win: { frame: WHITE, w: 1.25, h: 1.5, sashes: 1, transom: 0, bars: [1, 1] as [number, number] },
      sides: { N: { rows: [] }, E: { rows: [] } },
    },
  },
  three = (at: readonly number[], w: number, h: number, sashes: number[], seed: number, v: readonly number[]): Row[] => [
    { o: sash(w, h, wall, { sashes, deep: 0.17, sill: white, ledge: [0.05, 0.06, 0.02], seed }), at, v: v.filter(x => x < 3) },
    { o: sash(w, h, wall, { sashes, deep: 0.17, sill: DIM, ledge: [0.03, 0.03, 0.02], seed: seed + 1 }), at, v: v.filter(x => x > 3) },
  ]
const BACK = { eave: 11.05, tan: 0.8, skin: tile, lid: cast }
/** Bricks on edge over the windows, and the dark ones here and there. */
function speckle(out: Part, f: Face, L: number, holes: readonly (readonly [number, number, number, number])[]) {
  const list = holes.map(([u, v, w, h]) => gap(u - w / 2, v, u + w / 2, v + h)),
    red = clinker('#75504a', true)
  odd(out, f, [0.05, 0, L - 0.05, 10.3], list, 0.085, BURNT)
  for (const [u, v, w, h] of holes)
    if (w > 0.8 && h > 1) f.panel(out.m, u - w / 2 - 0.02, v + h, u + w / 2 + 0.02, v + h + 0.235, 0.007, red)
}

/** Number 41: a passage to the yard on the left, the door and two shallow balconies on the right, where they reach over to 43. */
export function no41(fine: boolean) {
  const V = [2.0, 4.97, 8.0],
    small = three([5.4, 7.32, 9.27], 1.27, 1.52, [1], 101, V),
    wide = three([2.47], 2.75, 1.52, [0.5, 0.5], 103, V.slice(1)),
    [p0, p1, pv] = [1.08, 3.83, 3.5],
    [e0, e1] = [11.1, 13.42]
  const out = raised(
    {
      ...common,
      id: 'b4d88',
      c: [
        [92.2, 45.5],
        [81.3, 37.5],
        [88.5, 27.8],
        [98.5, 35.2],
      ],
      rows: [...small, ...wide],
      pipes: [0.2, 0.42],
      holes(out, f, fine) {
        const m = out.m,
          over = windows(
            sash(1.95, 0.6, wall, { sashes: [0.5, 0.5], deep: 0.15, sill: white, ledge: [0.04, 0.05, 0.02], seed: 105 }),
            fine,
          ),
          list = [gap(p0, 0.02, p1, pv), gap(e0, 0.03, e1, 2.78), over(12.42, 2.91)]
        if (!fine) {
          f.panel(m, p0, 0.02, p1, pv, 0.02, { mat: 'plain', tint: '#4a4744' })
          f.panel(m, e0, 0.03, e1, 2.78, 0.02, { mat: 'plain', tint: '#35373a' })
        } else {
          // the passage: brick for the thickness of the wall, white plaster behind it over a dark foot, a garage door at its end
          const back = recess(out, f, p0, 0.02, p1, pv, 8, { mat: 'plaster', tint: '#c9c7c0' }, { mat: 'asphalt-old', tint: '#6f6f70' }, { mat: 'plaster', tint: '#b9b7b0' }), // prettier-ignore
            at = (u: number, v: number, d: number) => f.at(u, v, d),
            grey: Paint = { mat: 'paint', tint: '#56585a' }
          back.panel(m, 0, 0, p1 - p0, pv, 0.01, { mat: 'paint', tint: '#7f8482' })
          for (let v = 0.5; v < pv; v += 0.5) back.panel(m, 0, v - 0.012, p1 - p0, v + 0.012, 0.014, DIM)
          for (const [a, b, h, e, p] of [
            [0, -0.4, pv, 0.012, wall],
            [-0.4, -7.9, 0.95, 0.008, grey],
          ] as [number, number, number, number, Paint][]) {
            m.face([at(p0 + e, 0, a), at(p0 + e, 0, b), at(p0 + e, h, b), at(p0 + e, h, a)], p)
            m.face([at(p1 - e, 0, b), at(p1 - e, 0, a), at(p1 - e, h, a), at(p1 - e, h, b)], p)
          }
          const dark: Paint = { mat: 'paint', tint: '#63666a' },
            r = recess(out, f, e0, 0.03, e1, 2.78, 1.35, dark, { mat: 'stone', tint: '#77746d' })
          out.on(r, grid({ w: e1 - e0, h: 2.72, cols: [[0.5, [[0, 'glass']]], [1.02, [[2.1, 'leaf'], [0, 'glass']]], [0, [[0, 'solid']]]], frame: { mat: 'paint', tint: '#a3a6a6' }, fill: dark, door: { mat: 'paint', tint: '#a3a6a6' }, side: dark, deep: -0.02, e: 0.06, seed: 107 }, true), 0, 0.01, 0) // prettier-ignore
          for (let i = 0; i < 4; i++)
            for (const s of [0, 1]) r.block(m, 1.62 + s * 0.3, 1.0 + i * 0.16, 1.89 + s * 0.3, 1.13 + i * 0.16, 0, 0.05, cast)
        }
        // what lies behind the balconies
        for (const v of [4.12, 7.12]) {
          list.push(gap(11.48, v, 13.42, v + 2.42))
          if (!fine) f.panel(m, 11.48, v, 13.42, v + 2.42, 0.02, { mat: 'plain', tint: '#45403c' })
          else {
            const r = recess(out, f, 11.48, v, 13.42, v + 2.42, 1.05, { mat: 'plaster', tint: '#b9b6ae' }, { mat: 'concrete', tint: '#8c8983' }, { mat: 'plaster', tint: '#cfcdc6' }) // prettier-ignore
            out.on(r, grid({ w: 1.94, h: 2.25, cols: [[0.9, [[0, 'leaf']]], [0, [[0.85, 'solid'], [0, 'glass']]]], frame: white, fill: white, door: white, side: white, deep: -0.02, e: 0.08, room: 'home', seed: 109 + v }, true), 0, 0.02, 0) // prettier-ignore
          }
        }
        return list
      },
      more(out, f, L, s, fine) {
        const m = out.m
        for (const v of [4.12, 7.12]) {
          f.block(m, 11.13, v - 0.17, 13.9, v, 0, 0.36, cast)
          rails(m, f, 11.16, 13.87, 0, 0.35, v, 0.95, cream, fine, 0.115)
        }
        // two posts and a thin slab round the door
        for (const u of [e0 - 0.14, e1]) f.block(m, u, -0.3, u + 0.14, 2.78, -0.02, 0.1, cast)
        f.block(m, e0 - 0.26, 2.78, e1 + 0.26, 2.87, -0.02, 0.42, cast)
        f.block(m, e0 - 0.3, -0.4, e1 + 0.3, 0.05, 0, 0.35, { mat: 'concrete', tint: '#8c8a84' })
        stackOf(m, f, 0.1, 0.7, -6.9, -4.6, 13.5, 17.2)
        stackOf(m, f, 6.3, 6.95, -7.3, -6.65, 14, 16.9)
        stackOf(m, f, 12.0, 12.65, -7.4, -6.75, 14, 16.9)
        dormer(out, f, s, { u0: 5.75, u1: 9.7, top: 12.85, front: plaster('#bfbeb9'), tile, h: 0.68, list: [[6.5, 0.9], [7.75, 0.9], [9.0, 0.9]] }, fine) // prettier-ignore
        dormer(
          out,
          f,
          s,
          {
            u0: 1.0,
            u1: 3.9,
            top: 12.85,
            front: plaster('#bfbeb9'),
            tile,
            h: 0.68,
            list: [
              [1.8, 0.9],
              [3.1, 0.9],
            ],
          },
          fine,
        )
        for (const u of [5.35, 7.17, 9.07]) hatch(out, f, u, 0.42, 0.62, 0.43, fine, '#4a3733')
        if (!fine) return
        speckle(out, f, L, [
          ...[5.4, 7.32, 9.27].flatMap(u => V.map(v => [u, v, 1.27, 1.52] as const)),
          ...V.slice(1).map(v => [2.47, v, 2.75, 1.52] as const),
          ...[5.35, 7.17, 9.07].map(u => [u, 0.42, 0.7, 0.43] as const),
          [2.47, 0, 2.75, 3.5],
          [12.42, 0, 2.9, 3.6],
          [12.45, 3.9, 2.9, 5.7],
        ])
        f.panel(m, p0, pv, p1, pv + 0.235, 0.008, clinker('#75504a', true))
        for (const [v, w] of [
          [2.55, 0.2],
          [2.3, 0.2],
        ])
          f.block(m, 4.02, v, 4.02 + w, v + 0.14, 0, 0.012, white)
      },
    },
    fine,
  )
  garden(
    out,
    [88.5, 27.8],
    [98.5, 35.2],
    {
      ...BACK,
      balconies: [
        [2.6, 3.2],
        [8.6, 3.2],
      ],
    },
    fine,
  )
  return out
}

/** Number 43: three single windows and a wide one on every floor, two white dormers close behind the gutter. */
export function no43(fine: boolean) {
  const V = [2.0, 5.0, 8.1]
  const out = raised(
    {
      ...common,
      id: 'batnd',
      c: [
        [81.3, 37.5],
        [72.4, 30.9],
        [79.5, 21.3],
        [88.5, 27.8],
      ],
      rows: [...three([2.2, 4.12, 6.03], 1.25, 1.55, [1], 111, V), ...three([9.05], 1.9, 1.55, [0.5, 0.5], 113, V)],
      more(out, f, L, s, fine) {
        const cellar = [2.17, 4.12, 6.0, 8.4, 9.67]
        stackOf(out.m, f, 10.5, 11.06, -6.9, -4.5, 13.5, 17.2)
        stackOf(out.m, f, 6.0, 6.65, -7.4, -6.75, 14, 16.9)
        dormer(out, f, s, { u0: 2.9, u1: 6.9, top: 12.85, front: plaster('#bfbeb9'), tile, h: 0.68, list: [[3.65, 0.9], [4.9, 0.9], [6.15, 0.9]] }, fine) // prettier-ignore
        dormer(
          out,
          f,
          s,
          {
            u0: 8.35,
            u1: 10.85,
            top: 12.85,
            front: plaster('#bfbeb9'),
            tile,
            h: 0.68,
            list: [
              [9.0, 0.9],
              [10.2, 0.9],
            ],
          },
          fine,
        )
        for (const u of cellar) hatch(out, f, u, 0.4, 0.62, 0.45, fine, '#4a3733')
        if (!fine) return
        speckle(out, f, L, [
          ...[2.2, 4.12, 6.03].flatMap(u => V.map(v => [u, v, 1.25, 1.55] as const)),
          ...V.map(v => [9.05, v, 1.9, 1.55] as const),
          ...cellar.map(u => [u, 0.4, 0.7, 0.45] as const),
        ])
        for (const u of [2.3, 4.2, 9.2]) f.block(out.m, u - 0.13, 7.3, u + 0.13, 7.56, 0, 0.01, { mat: 'paint', tint: '#3b2c29' })
      },
    },
    fine,
  )
  garden(
    out,
    [79.5, 21.3],
    [88.5, 27.8],
    {
      ...BACK,
      balconies: [
        [3.6, 2.8],
        [8.4, 3.2],
      ],
    },
    fine,
  )
  return out
}

/** Number 45: smooth dark brick, two French windows in one frame of sandstone over the door, the other windows flush and white. */
export function no45(fine: boolean) {
  const fine45 = clinker('#68443f'),
    sand: Paint = { mat: 'dressed', tint: '#a59b88' },
    top = [3.6, 6.77, 9.93],
    A: V2 = [72.4, 30.9],
    B: V2 = [62.48, 23.36],
    [b0, b1] = [0.5, 2.3],
    house: Haus = {
      ...common,
      id: 'ba198',
      c: [A, B, [68.9, 14.7], [78.6, 22.1]],
      roof: { eave: 10.75, ridge: 15.7, at: 0.5 },
      reach: 0.5,
      wall: fine45,
      tile: { mat: 'roof-tile', tint: '#6b4438' },
      soffit: { mat: 'wood', tint: '#8d8474' },
      board: { mat: 'paint', tint: '#6d665a' },
      plinth: { h: 0.62, p: { mat: 'plaster', tint: '#aaa69b' }, d: 0.02, gaps: [[0.42, 2.02]] },
      rows: [
        { o: sash(1.82, 1.42, white, { sashes: [0.5, 0.5], deep: 0.03, e: 0.1, sill: white, ledge: [0.03, 0.04, 0.02], seed: 121 }), at: top, v: [4.75, 7.6] }, // prettier-ignore
        { o: sash(1.52, 1.5, sand, { sashes: [0.5, 0.5], deep: 0.16, e: 0.08, sill: null, seed: 123 }), at: [3.5, 6.68], v: [1.9] },
        { o: sash(1.98, 1.5, sand, { sashes: [0.5, 0.5], deep: 0.16, e: 0.08, sill: null, seed: 125 }), at: [9.83], v: [1.9] },
      ],
      pipes: [0.02],
      holes(out, f, fine) {
        const m = out.m,
          french = gridAt({ w: 1.54, h: 2.42, cols: [[0.92, [[0, 'leaf']]], [0, [[0, 'solid']]]], frame: white, fill: { mat: 'plaster', tint: '#a9a292' }, door: white, side: sand, deep: 0.3, e: 0.09, room: 'home', seed: 127 }, fine), // prettier-ignore
          list = [french(b0 + 0.13, 4.25), french(b0 + 0.13, 7.05), gap(b0, 0.05, 2.02, 3.62)]
        if (!fine) {
          f.panel(m, b0, 0.05, 2.02, 3.62, 0.02, { mat: 'paint', tint: '#85857f' })
          return list
        }
        // the way in: a light over a stone beam, beside the door a wall of stones with diamond-shaped holes
        const r = recess(out, f, b0, 0.05, 2.02, 3.62, 0.28, fine45, { mat: 'stone', tint: '#8d8a83' }),
          w = 2.02 - b0
        out.on(r, grid({ w, h: 3.57, cols: [[0.46, [[2.55, 'solid'], [0.14, 'solid'], [0, 'glass']]], [0, [[2.55, 'leaf'], [0.14, 'solid'], [0, 'glass']]]], frame: white, fill: cast, door: white, side: sand, deep: -0.02, e: 0.06, hand: 1, seed: 129 }, true), 0, 0, 0) // prettier-ignore
        r.block(m, 0, 2.5, w, 2.72, 0, 0.08, sand)
        const g = shift(r, 0.05)
        for (let i = 0; i < 3; i++)
          for (let j = 0; j < 19; j++) {
            const [u, v] = [0.1 + i * 0.13 + (j % 2 ? 0.065 : 0), 0.22 + j * 0.118]
            if (u > 0.42) continue
            m.face([g.at(u, v - 0.052), g.at(u + 0.046, v), g.at(u, v + 0.052), g.at(u - 0.046, v)], { mat: 'plain', tint: '#232527' })
          }
        return list
      },
      more(out, f, L, s, fine) {
        const m = out.m
        // the stone frame round both French windows, the beam between them
        border(m, f, b0 + 0.13, 4.25, b1 - 0.13 - 0.0, 9.47, 0.15, sand, 0.06)
        f.block(m, b0 + 0.13, 6.67, b1 - 0.13, 7.05, 0, 0.03, sand)
        for (const v of [4.25, 7.05]) {
          const iron: Paint = { mat: 'paint', tint: '#5d5a55' }
          for (const y of fine ? [0.12, 0.3, 0.5, 0.7, 0.92] : [0.92])
            f.block(m, b0 + 0.13, v + y - 0.014, b1 - 0.13, v + y + 0.014, -0.06, -0.035, iron)
          if (fine) for (const u of [b0 + 0.42, b0 + 0.9, b0 + 1.38]) f.block(m, u - 0.01, v + 0.1, u + 0.01, v + 0.92, -0.056, -0.04, iron)
        }
        for (const [u, w] of [
          [3.5, 1.52],
          [6.68, 1.52],
          [9.83, 1.98],
        ])
          border(m, f, u - w / 2, 1.9, u + w / 2, 3.4, 0.18, sand, 0.05)
        f.block(m, b0 - 0.2, -0.4, 2.1, 0.06, 0, 0.22, { mat: 'concrete', tint: '#8c8a84' })
        if (fine) {
          // spikes on the sill of the wide window, against sitting
          for (let i = 0; i <= 12; i++)
            f.block(m, 8.9 + i * 0.155 - 0.006, 1.9, 8.9 + i * 0.155 + 0.006, 2.0 + (i % 2) * 0.05, 0.01, 0.022, DIM)
          f.block(m, 3.0, 0.1, 3.75, 0.5, 0.02, 0.03, { mat: 'plain', tint: '#2a2c2e' })
          f.block(m, 11.75, 2.1, 11.92, 2.4, 0, 0.05, DIM)
          pipe(out, f, L - 0.35, 10.2, 0.05, 0.5)
        }
        dormer(out, f, s, { u0: 1.75, u1: 12.0, top: 12.45, front: plaster('#bfbeb9'), tile: house.tile, h: 0.7, list: [2.6, 4.15, 5.7, 7.3, 8.85, 10.4, 11.5].map((u, i) => [u, i === 6 ? 0.6 : 1.2] as const) }, fine) // prettier-ignore
      },
    },
    out = raised(house, fine),
    g = line([68.9, 14.7], [78.6, 22.1], Z)
  if (fine) for (const u of [2.5, 5.5, 8.5]) roofWindow(out, g.f, u, 1.6, 10.75, 0.9)
  return out
}
