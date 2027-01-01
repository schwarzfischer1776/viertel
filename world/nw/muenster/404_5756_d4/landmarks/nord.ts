// Scharnhorststraße 30 to 38a, the north side west of the drive: six plain houses of the 1950s, each in a colour of its own.
//
// MEASURED: outlines and ridges from the survey, eaves and dormers from the surface model, the fronts laid flat from two frames each of the
// drive of 21 May 2026: about 10 cm along the street, 20 cm in height.
import type { Paint, V2 } from '../../../../../kit/mesh.ts'
import { Face, tube } from '../../../../../kit/shapes.ts'
import { raised } from './sued-mitte.ts'
import {
  body,
  clinker,
  dormerBox,
  dormerLean,
  gap,
  gridAt,
  letters,
  line,
  number,
  recess,
  rect,
  skin,
  windows,
  ZINC,
  type P3,
} from './fronts.ts'
import {
  band,
  border,
  borders,
  cage,
  DIM,
  GUTTER,
  local,
  plaster,
  porch,
  rails,
  RED,
  sash,
  STONE,
  TAR,
  vent,
  WHITE,
  type Row,
} from './haus.ts'
import { kasten, stack } from './nord-rear.ts'
import { ivy } from './ivy.ts'
import { ecke, opened, SOFFIT } from './nord-ecke.ts'

/** Lighter than on the other side of the street: the aerial picture shows this row as one pale terracotta slope. */
const TILE: Paint = { mat: 'roof-tile', tint: '#75503f' },
  PALE: Paint = { mat: 'roof-tile', tint: '#805544' }
const Z = 57.2

/** The corner house reaches further back than the others. Its roof is hipped towards the side street, with a short second ridge along it. */
const CORNER = [[46.4, 30.8], [56.5, 37.4], [49.7, 48.1], [39.41, 41.5]] as const satisfies readonly V2[] // prettier-ignore
function hipped() {
  const { f } = line(CORNER[0], CORNER[1], Z),
    [A, B, C, D] = CORNER.map(p => local(f, p)),
    e = 9.85,
    r = 15.3,
    p = ([u, d]: V2, v: number): P3 => [u, d, v],
    P: P3 = [3.5, -5.3, r],
    R: P3 = [3.55, -7.9, r],
    Q: P3 = [B[0] + ((C[0] - B[0]) * 5.3) / 12.7, -5.3, r]
  return body('b346c', f, [A, B, C, D], [[p(A, e), p(B, e), Q], [p(A, e), Q, P], [p(D, e), p(A, e), P], [p(D, e), P, R], [p(C, e), p(D, e), R], [p(C, e), R, Q], [Q, R, P]]) // prettier-ignore
}

export function no38a(fine: boolean) {
  const wall = { mat: 'paint', tint: '#cfcec9' } as Paint,
    pale = plaster('#dbdad5'),
    rows: Row[] = [
      { o: sash(0.9, 1.33, pale, { shutter: '#c0bfb9', seed: 3 }), at: [1.98, 3.56, 5.7, 7.33, 9.5, 11.2], v: [1.8, 4.42, 7.3], shut: (i, k) => (i === 5 && k === 1 ? 0.97 : i === 2 && k === 2 ? 0.2 : 0) },
    ] // prettier-ignore
  return raised(
    {
      id: 'b346c',
      c: CORNER,
      plan: opened(hipped()),
      z: Z,
      roof: { eave: 9.85, ridge: 15.3, at: 0.417 },
      reach: 0.42,
      wall,
      tile: TILE,
      soffit: SOFFIT,
      board: DIM,
      gutter: GUTTER,
      plinth: { h: 0.92, p: plaster('#7c7b78') },
      rows,
      edit: { floors: 3, storey: 2.8, win: { frame: WHITE, w: 0.9, h: 1.33, sashes: 1, transom: 0, bars: [1, 1] } },
      more(out, f, _L, s) {
        kasten(out, f, Z, { u0: 7.9, u1: 12, near: 8, far: 13.6, low: -0.5, top: 12.3, rail: true, wall, at: [1.1, 3], sill: 10.6 }, fine)
        kasten(out, f, Z, { u0: 8.3, u1: 11, near: 5.9, far: 8.1, low: 12, top: 14.6, at: [1.35], sill: 0.35, w: 1.6, h: 1.9 }, fine)
        const m = out.m,
          steel: Paint = { mat: 'paint', tint: '#a9a7a5' }
        borders(m, f, rows, 0.07, pale, 0.03)
        ivy(out, f, [[3.1, 0.0], [5.15, 0.0], [5.0, 1.6], [5.05, 3.5], [4.6, 3.85], [3.7, 3.8], [3.35, 2.9], [3.15, 1.6], [2.75, 0.9]], fine, { seed: 'a' }) // prettier-ignore
        ivy(out, f, [[6.9, 0.0], [9.15, 0.0], [8.85, 0.9], [8.9, 3.2], [8.8, 5.3], [8.45, 5.8], [7.3, 5.75], [6.75, 5.1], [7.0, 4.2], [7.05, 2.2], [7.2, 1.0]], fine, { seed: 'b' }) // prettier-ignore
        if (fine) for (const u of [2.3, 10.9]) vent(m, f, u, 0.3, 0.6, 0.35, GUTTER)
        // the dormer behind the terrace: white panels, dark round the windows; its tiles run up to the chimney
        const white = wall,
          dark: Paint = { mat: 'metal', tint: '#3c3e40' },
          g = new Face(f.at(0, 0, -0.42 / s.tan), f.n, f.t)
        band(out, f, s, { u0: 3.0, u1: 11.95, top: 11.6, front: dark, cheek: white, tile: TILE, rise: 0.62, over: 0.28, list: [[3.9, 0.85], [5.2, 1.5], [10.1, 1.6]] }, fine) // prettier-ignore
        for (const [a, b] of [[6.6, 9.2], [11.05, 11.95]] as V2[]) g.block(m, a, s.eave + 0.42, b, 11.6, 0, 0.03, white) // prettier-ignore
        // the terrace hangs over the gutter on four bent brackets
        const d = 0.62
        f.block(m, 2.95, 9.72, 6.1, 9.84, -0.45, d, { mat: 'wood', tint: '#7d776b' })
        rails(m, f, 2.95, 6.1, -0.4, d, 9.84, 1.02, steel, fine, 0.09)
        if (fine) {
          for (const u of [2.98, 4.02, 5.1, 6.08])
            tube(m, [f.at(u, 9.75, d - 0.02), f.at(u, 9.42, d - 0.04), f.at(u, 9.18, 0.44), f.at(u, 9.06, 0.02)], 0.022, 5, steel) // prettier-ignore
          for (const u of [3.5, 5.0]) f.block(m, u, 10.86, u + 0.75, 11.08, 0.4, 0.62, { mat: 'paint', tint: '#4c4a45' })
          letters(out, f, 0.52, 3.05, 0.42, 0.2, '38a', '#8d8a84')
        }
        ecke(out, wall, TILE, fine)
      },
    },
    fine,
  )
}

export function no38(fine: boolean) {
  const wall = clinker('#653b2e'),
    side = clinker('#50301f'),
    o = { sill: clinker('#4a332d', true), ledge: [0.05, 0.08, 0.05] as [number, number, number], deep: 0.24 },
    rows: Row[] = [{ o: sash(0.98, 1.35, side, { ...o, seed: 5 }), at: [1.48, 3.2, 7.6, 9.35], v: [1.5, 4.25, 7.0] }]
  return raised(
    {
      id: 'batab',
      c: [
        [56.5, 37.4],
        [65.5, 43.3],
        [59.4, 52.6],
        [50.5, 46.8],
      ],
      z: Z,
      roof: { eave: 9.75, ridge: 15.35, at: 0.47 },
      reach: 0.5,
      wall,
      tile: PALE,
      soffit: { mat: 'paint', tint: '#6e665f' },
      board: DIM,
      gutter: GUTTER,
      rows,
      pipes: [10.6],
      edit: { floors: 3, storey: 2.75, win: { frame: WHITE, w: 0.98, h: 1.35, sashes: 1, transom: 0, bars: [1, 1] } },
      holes(out, f, fine) {
        const tall = gridAt({ w: 0.95, h: 2.75, cols: [[0, [[1.85, 'glass'], [0, 'glass']]]], frame: { mat: 'paint', tint: WHITE }, side, deep: 0.24, sill: clinker('#4a332d', true), ledge: [0.05, 0.08, 0.05] }, fine), // prettier-ignore
          low = windows(sash(0.95, 1.35, side, { ...o, room: 'hall' }), fine)
        return [tall(4.93, 5.6), low(5.4, 2.87), porch(out, f, fine, { u0: 4.55, u1: 5.95, v1: 2.25, side: { mat: 'plaster', tint: '#8f8a84' }, door: { mat: 'paint', tint: '#57504b' } })] // prettier-ignore
      },
      more(out, f, _L, s) {
        kasten(out, f, Z, { u0: 2.9, u1: 8.1, near: 6.2, far: 11.05, low: 12.2, top: 14.5, at: [1.1, 2.6, 4.1], sill: 0.6 }, fine)
        kasten(out, f, Z, { u0: 0.4, u1: 10.3, near: 7, far: 11.15, low: 9.4, top: 12.3, at: [1.4, 3.9, 6.2, 8.5] }, fine)
        const m = out.m
        f.block(m, 4.3, 2.28, 6.2, 2.4, 0, 0.72, { mat: 'concrete', tint: '#5c5a58' })
        band(out, f, s, { u0: 0.7, u1: 8.0, top: 11.5, front: plaster('#d9d9d6'), tile: PALE, rise: 0.3, list: [[3.6, 0.8], [4.7, 0.8]], over: 0.4 }, fine) // prettier-ignore
        // a terrace at the right end
        f.block(m, 7.3, 9.72, 10.4, 9.84, -1.2, 0.25, { mat: 'concrete', tint: '#8d8b86' })
        rails(m, f, 7.3, 10.4, -1.2, 0.25, 9.84, 0.95, { mat: 'metal', tint: '#8d9194' }, fine)
        if (fine) number(out, f, 4.1, 1.9, '38')
      },
    },
    fine,
  )
}

export function no36(fine: boolean) {
  const wall = clinker('#63372d'),
    side = { mat: 'plaster', tint: '#4b2a28' } as Paint,
    rows: Row[] = [
      { o: sash(0.95, 1.3, side, { sill: null, deep: 0.24, seed: 7 }), at: [1.2, 2.93, 6.85, 9.15, 10.8], v: [1.85, 4.45, 7.0] },
    ]
  return raised(
    {
      id: 'bataf',
      c: [
        [65.5, 43.3],
        [75.2, 49.7],
        [69.5, 58.3],
        [59.4, 52.6],
      ],
      z: Z,
      roof: { eave: 9.7, ridge: 15.1, at: 0.47 },
      reach: 0.5,
      wall,
      tile: TILE,
      soffit: { mat: 'paint', tint: '#8f8a86' },
      board: DIM,
      gutter: GUTTER,
      rows,
      pipes: [0.12],
      edit: {
        floors: 3,
        storey: 2.6,
        win: { frame: WHITE, w: 0.95, h: 1.3, sashes: 1, transom: 0, bars: [1, 1] },
        sides: {
          NW: {
            rows: [1.0, 3.62, 6.24].flatMap(z => [
              { z, at: [1.3, 9.6], w: 1.35, h: 1.3 },
              { z: z + 0.1, at: [3.6, 7.6], w: 0.95, h: 1.15 },
              { z: z + 0.5, at: [5.6], w: 0.6, h: 0.7 },
            ]),
          },
          N: {
            rows: [1.0, 3.62, 6.24].flatMap(z => [
              { z, at: [1.3, 9.6], w: 1.35, h: 1.3 },
              { z: z + 0.1, at: [3.6, 7.6], w: 0.95, h: 1.15 },
              { z: z + 0.5, at: [5.6], w: 0.6, h: 0.7 },
            ]),
          },
        },
      },
      holes(out, f, fine) {
        const tall = gridAt({ w: 0.9, h: 2.5, cols: [[0, [[1.65, 'glass'], [0, 'glass']]]], frame: { mat: 'paint', tint: WHITE }, side, deep: 0.24 }, fine), // prettier-ignore
          low = windows(sash(0.9, 1.3, side, { sill: null, deep: 0.24, room: 'hall' }), fine)
        return [tall(4.3, 5.75), low(4.75, 3.33), porch(out, f, fine, { u0: 3.95, u1: 5.45, v1: 2.35, side: plaster('#d4d3cd'), door: { mat: 'paint', tint: '#3b3937' } })] // prettier-ignore
      },
      more(out, f, _L, s) {
        kasten(
          out,
          f,
          Z,
          {
            u0: 0.3,
            u1: 11.2,
            near: 7.6,
            far: 10.7,
            low: 9.4,
            top: 12.55,
            wall: { mat: 'roof-tile', tint: '#6b4136' },
            at: [1.3, 3.5, 5.6, 7.7, 9.7],
          },
          fine,
        )
        border(out.m, f, 3.95, 0.12, 5.45, 2.35, 0.07, plaster('#d4d3cd'), 0.015, 0)
        band(out, f, s, { u0: 3.1, u1: 9.9, top: 11.45, front: { mat: 'roof-slate', tint: '#54585c' }, tile: TILE, rise: 0.4, list: [[3.9, 0.75], [4.9, 0.75], [7.0, 0.75], [8.1, 0.75], [9.2, 0.75]], h: 0.5 }, fine) // prettier-ignore
        if (fine) number(out, f, 5.75, 2.1, '36')
      },
    },
    fine,
  )
}

export function no34(fine: boolean) {
  const wall = { mat: 'plaster', tint: '#949593', uv: 0.5 } as Paint,
    rows: Row[] = [
      { o: sash(0.98, 1.33, STONE, { deep: 0.24, seed: 11 }), at: [1.72, 3.05, 4.8, 9.2, 10.38], v: [2.0, 4.77, 7.38] },
      { o: sash(0.95, 1.38, STONE, { deep: 0.24, room: 'hall' }), at: [6.93], v: [3.15, 5.75] },
      { o: sash(0.95, 0.42, STONE, { deep: 0.24, room: 'hall' }), at: [6.95], v: [8.0] },
    ]
  return raised(
    {
      id: 'batag',
      c: [
        [75.2, 49.7],
        [85.5, 56.0],
        [79.2, 65.5],
        [69.5, 58.3],
      ],
      z: Z,
      roof: { eave: 9.75, ridge: 15.5, at: 0.47 },
      reach: 0.42,
      wall,
      tile: TILE,
      soffit: { mat: 'paint', tint: '#9a9a97' },
      board: DIM,
      gutter: GUTTER,
      plinth: { h: 0.68, p: plaster('#6c6d6f'), gaps: [[5.85, 7.5]] },
      rows,
      pipes: [11.95],
      edit: { floors: 3, storey: 2.7, win: { frame: WHITE, w: 1, h: 1.33, sashes: 1, transom: 0, bars: [1, 1] } },
      holes: (out, f, fine) => [porch(out, f, fine, { u0: 6.0, u1: 7.38, v1: 2.35, side: STONE, door: { mat: 'paint', tint: '#56605f' } })],
      more(out, f, _L, s) {
        kasten(out, f, Z, { u0: 3.6, u1: 8.7, near: 6.1, far: 9.6, low: 11.6, top: 14.9, at: [1.2, 3.8], sill: 1 }, fine)
        kasten(out, f, Z, { u0: 0.3, u1: 11.7, near: 7.6, far: 11.3, low: 9.4, top: 12.3, at: [1.3, 3.6, 5.8, 8, 10.2] }, fine)
        stack(out, f, Z, 3, 8.2, 11.4, 1.5, [3.5, 6.3], fine)
        borders(out.m, f, rows, 0.075, STONE, 0.02)
        border(out.m, f, 6.0, 0.12, 7.38, 2.35, 0.13, STONE, 0.03, 0)
        band(out, f, s, { u0: 2.9, u1: 11.3, top: 11.4, front: { mat: 'paint', tint: '#c3c5c4' }, tile: TILE, rise: 0.4, list: [[3.8, 0.9], [5.2, 0.9], [6.6, 0.9], [8.0, 0.9], [9.4, 0.9], [10.6, 0.8]], h: 0.55 }, fine) // prettier-ignore
        if (fine) {
          for (const u of [1.7, 4.7, 9.8]) vent(out.m, f, u, 0.2, 0.75, 0.36, GUTTER)
          cage(out.m, f, 4.2, 11.75, -1.3)
          number(out, f, 7.72, 2.45, '34')
          f.block(out.m, 6.12, 1.35, 6.34, 1.75, -0.5, -0.47, ZINC)
        }
      },
    },
    fine,
  )
}

export function no32(fine: boolean) {
  const wall = { mat: 'plaster', tint: '#7a3f33' } as Paint,
    rows: Row[] = [
      { o: sash(2.12, 1.2, STONE, { sashes: [0.34, 0.33, 0.33], deep: 0.17, e: 0.07, sill: clinker('#55403a', true), ledge: [0.05, 0.06, 0.1], seed: 13 }), at: [3.0, 9.68], v: [2.2, 4.8, 7.35] },
      { o: sash(0.9, 1.22, STONE, { deep: 0.17, room: 'hall', sill: clinker('#55403a', true) }), at: [6.42], v: [3.35, 5.98] },
      { o: sash(0.92, 0.38, STONE, { deep: 0.17, room: 'hall', sill: clinker('#55403a', true) }), at: [6.45], v: [7.97] },
    ] // prettier-ignore
  return raised(
    {
      id: 'batai',
      c: [
        [85.5, 56.0],
        [95.4, 62.3],
        [91.7, 72.5],
        [79.5, 65.1],
      ],
      z: Z,
      roof: { eave: 9.65, ridge: 15.1, at: 0.5 },
      reach: 0.5,
      wall,
      tile: PALE,
      soffit: { mat: 'paint', tint: '#a5a29b' },
      board: DIM,
      gutter: GUTTER,
      rows,
      pipes: [0.14],
      edit: { floors: 3, storey: 2.6, win: { frame: WHITE, w: 1.3, h: 1.25, sashes: 2, transom: 0, bars: [1, 1] } },
      holes: (out, f, fine) => [
        porch(out, f, fine, { u0: 5.75, u1: 6.85, v1: 2.28, side: STONE, door: { mat: 'paint', tint: '#6f746f' }, leaf: 1.08 }),
      ],
      more(out, f, _L, s) {
        kasten(out, f, Z, { u0: 0.4, u1: 11.2, near: 7.8, far: 11.1, low: 9.4, top: 12.2, at: [1.4, 3.6, 5.8, 8, 9.9] }, fine)
        stack(out, f, Z, 3, 9.2, 11.4, 1.6, [3.4, 6.1], fine)
        borders(out.m, f, rows, 0.085, STONE, 0.02)
        border(out.m, f, 5.75, 0.12, 6.85, 2.28, 0.13, STONE, 0.03, 0)
        band(out, f, s, { u0: 3.0, u1: 11.5, top: 11.3, front: { mat: 'wood', tint: '#8a5c41' }, cheek: RED, tile: PALE, rise: 0.45, list: [[3.9, 1.2], [6.9, 1.6], [9.9, 1.6]], h: 0.58 }, fine) // prettier-ignore
        if (fine) number(out, f, 7.15, 2.2, '32')
      },
    },
    fine,
  )
}

export function no30(fine: boolean) {
  const wall = plaster('#8b9093'),
    light = plaster('#abacaa'),
    rows: Row[] = [
      { o: sash(2.2, 1.35, light, { sashes: [0.5, 0.5], deep: 0.34, shutter: '#c8c8c4', seed: 17, ledge: [0.06, 0.05, 0.05], sill: { mat: 'stone', tint: '#c9c8c2' } }), at: [1.82, 4.93], v: [2.08, 5.1, 7.8], shut: (_i, k) => (k ? 0 : 0.86) },
      { o: sash(1.1, 1.3, light, { deep: 0.28, light: 0.72, sill: { mat: 'stone', tint: '#c9c8c2' } }), at: [8.1], v: [5.1, 7.8] },
      { o: sash(1.1, 0.6, light, { deep: 0.28, sill: { mat: 'stone', tint: '#c9c8c2' } }), at: [8.1], v: [2.92] },
    ], // prettier-ignore
    FLOORS = [1.72, 4.5, 7.2],
    [b0, b1] = [10.15, 13.1]
  return raised(
    {
      id: 'batao',
      c: [
        [95.35, 62.5],
        [107.7, 68.5],
        [103.8, 78.3],
        [91.6, 72.4],
      ],
      z: Z,
      roof: { eave: 10.2, ridge: 15.25, at: 0.5 },
      reach: 0.3,
      wall,
      tile: TILE,
      soffit: DIM,
      board: DIM,
      gutter: GUTTER,
      plinth: { h: 0.55, p: plaster('#7d8183'), gaps: [[7.6, 9.1]] },
      rows,
      pipes: [0.12],
      edit: { floors: 3, storey: 2.7, win: { frame: WHITE, w: 1.3, h: 1.35, sashes: 2, transom: 0, bars: [1, 1] } },
      holes(out, f, fine) {
        const list = [
            porch(out, f, fine, {
              u0: 7.78,
              u1: 8.8,
              v1: 2.2,
              v0: 0.1,
              deep: 0.35,
              side: light,
              door: { mat: 'paint', tint: '#4d5456' },
              leaf: 1,
            }),
          ],
          big = windows(sash(1.55, 2.05, light, { sashes: [0.5, 0.5], sill: null, deep: 0.06 }), fine)
        for (const v of FLOORS) {
          const top = v + 2.42
          list.push(gap(b0, v, b1, top))
          if (!fine) {
            f.panel(out.m, b0, v, b1, top, 0.02, plaster('#6d7173'))
            continue
          }
          const g = recess(out, f, b0, v, b1, top, 1.25, light, { mat: 'concrete', tint: '#9b9993' }),
            w = big(1.35, 0.12)
          skin(out, g, rect(0, 0, b1 - b0, top - v), wall, [w], fine, 0.02, 0)
        }
        return list
      },
      more(out, f, _L, s) {
        kasten(out, f, Z, { u0: 0.4, u1: 13.2, near: 8.1, far: 10.4, low: 9.3, top: 11.85, at: [1.5, 4, 6.4, 8.8, 11.3] }, fine)
        stack(out, f, Z, 3.8, 12.8, 10.6, 1.7, [3.6, 6.5], fine)
        const m = out.m
        // pale squares between the windows
        for (const v of [3.68, 6.62, 9.28]) for (const [a, b] of [[0.2, 0.68], [2.95, 3.78], [6.08, 6.55], [7.05, 7.5], [8.7, 9.95]]) f.block(m, a, v, b, v + 0.42, 0, 0.012, light) // prettier-ignore
        // loggias: a dark slab that stands out a hand's breadth, a low pale block on its edge, one thin rail (n26c/0 and 2)
        for (const v of FLOORS) {
          f.block(m, b0 - 0.25, v - 0.24, b1 + 0.1, v, -0.1, 0.16, { mat: 'paint', tint: '#4b4d4e' })
          f.block(m, b0 - 0.25, v, b1 + 0.1, v + 0.27, 0.02, 0.24, { mat: 'concrete', tint: '#bfc0be' })
          if (fine) {
            tube(m, [f.at(b0 - 0.22, v + 0.84, 0), f.at(b0 - 0.22, v + 0.84, 0.16), f.at(b1 + 0.07, v + 0.84, 0.16), f.at(b1 + 0.07, v + 0.84, 0)], 0.016, 5, ZINC) // prettier-ignore
            for (const u of [b0 + 0.9, b1 - 0.85]) tube(m, [f.at(u, v + 0.26, 0.16), f.at(u, v + 0.84, 0.16)], 0.013, 5, ZINC)
          }
        }
        const pane = windows({ w: 0.95, h: 0.6, frame: WHITE, e: 0.05, deep: 0.05, side: DIM, sill: null }, fine)
        for (const [a, b] of [[2.6, 4.5], [5.5, 7.5], [11.2, 13.1]] as V2[]) dormerLean(out, f, s, { u0: a, u1: b, v0: s.eave + 0.45, v1: 11.5, rise: 0.2, front: { mat: 'roof-slate', tint: '#3d4043' }, cheek: { mat: 'roof-slate', tint: '#3d4043' }, tile: TAR, soffit: DIM, over: 0.3, list: [pane((a + b) / 2, 10.72)] }, fine) // prettier-ignore
        if (fine) number(out, f, 7.3, 2.25, '30')
        f.block(m, 7.55, 2.28, 9.05, 2.36, 0, 0.35, light)
      },
    },
    fine,
  )
}

/** The roof of no. 28 ends in a hip over the drive, its ridge 3.6 m before the wall (aerial picture, n26b/39 and 41). */
const LAST = [[107.8, 68.45], [122.9, 74.1], [119.1, 84.2], [104.0, 78.5]] as const satisfies readonly V2[] // prettier-ignore
function hipEnd() {
  const { f } = line(LAST[0], LAST[1], Z),
    [A, B, C, D] = LAST.map(q => local(f, q)),
    e = 9.75,
    p = ([u, d]: V2): P3 => [u, d, e],
    P: P3 = [(A[0] + D[0]) / 2, (A[1] + D[1]) / 2, 15.15],
    Q: P3 = [12.5, (B[1] + C[1]) / 2, 15.15]
  return body('batax', f, [A, B, C, D], [[p(A), p(B), Q], [p(A), Q, P], [p(C), p(D), P], [p(C), P, Q], [p(B), p(C), Q]]) // prettier-ignore
}

/** Scharnhorststraße 28: plaster like its neighbour's, a shade lighter, a shop at the right end, four black dormers, a hip over the drive. */
export function no28(fine: boolean) {
  const wall = plaster('#a1968b'),
    light = plaster('#d3cfc7'),
    rows: Row[] = [
      { o: sash(2.2, 1.35, light, { sashes: [0.5, 0.5], deep: 0.34, shutter: '#c8c8c4', seed: 19 }), at: [2.32, 5.78], v: [2.02, 4.82, 7.5], shut: (i, k) => (!i && !k ? 0.45 : 0) },
      { o: sash(1.13, 1.35, light, { deep: 0.34, light: 0.55, seed: 23 }), at: [8.76], v: [4.82, 7.5] },
      { o: sash(1.13, 1.35, light, { deep: 0.34, seed: 29 }), at: [12.1, 14.27], v: [4.82, 7.5] },
      { o: sash(1.13, 0.68, light, { deep: 0.34 }), at: [8.76], v: [2.72] },
    ], // prettier-ignore
    frame: Paint = { mat: 'paint', tint: '#dcdcd8' }
  return raised(
    {
      id: 'batax',
      c: LAST,
      plan: hipEnd(),
      z: Z,
      roof: { eave: 9.75, ridge: 15.15, at: 0.5 },
      reach: 0.28,
      wall,
      tile: TILE,
      soffit: DIM,
      board: DIM,
      gutter: GUTTER,
      plinth: {
        h: 0.14,
        p: plaster('#8d8580'),
        gaps: [
          [8.2, 9.4],
          [11, 15.75],
        ],
      },
      rows,
      pipes: [0.12],
      edit: {
        floors: 3,
        storey: 2.7,
        win: { frame: WHITE, w: 1.15, h: 1.35, sashes: 1, transom: 0, bars: [1, 1] },
        sides: { E: { rows: [] }, SE: { rows: [] } },
      },
      holes(out, f, fine) {
        const shop = gridAt({ w: 4.55, h: 2.5, cols: [[1.05, [[0, 'solid']]], [1.15, [[0, 'glass']]], [1.15, [[0, 'glass']]], [0, [[0, 'glass']]]], frame, fill: light, side: light, deep: 0.3, e: 0.07, sill: { mat: 'stone', tint: '#b5b2a8' }, room: 'shop', seed: 31 }, fine) // prettier-ignore
        return [
          shop(11.1, 0.55),
          porch(out, f, fine, {
            u0: 8.25,
            u1: 9.38,
            v1: 2.35,
            deep: 0.45,
            side: light,
            door: { mat: 'paint', tint: '#d9dad6' },
            leaf: 1.1,
          }),
        ]
      },
      more(out, f, _L, s) {
        kasten(out, f, Z, { u0: 0.5, u1: 13.4, near: 8.2, far: 10.6, low: 9.3, top: 11.85, at: [1.5, 4, 6.4, 8.8, 11.3] }, fine)
        kasten(out, f, Z, { u0: 4, u1: 11.6, near: 10.5, far: 12.7, low: -0.5, top: 9.5, at: [1.4, 3.8, 6.2], sill: 7.2 }, fine)
        const m = out.m
        borders(m, f, rows, 0.06, light, 0.014)
        border(m, f, 11.1, 0.55, 15.65, 3.05, 0.1, light, 0.05)
        const slate: Paint = { mat: 'roof-slate', tint: '#393c3f' },
          pane = windows({ w: 1.0, h: 0.72, frame: WHITE, e: 0.05, deep: 0.06, side: slate, sill: null }, fine)
        for (const [a, b] of [[0.25, 2.3], [3.7, 5.6], [6.7, 8.6], [12.8, 14.7]] as V2[]) dormerBox(out, f, { u0: a, u1: b, v0: s.eave + 0.42, v1: 11.2, eave: s.eave, tan: s.tan, skin: slate, lid: slate, over: 0.14, list: [pane((a + b) / 2, 10.3)] }, fine) // prettier-ignore
        if (!fine) return
        // the hairdresser's boards
        f.block(m, 11.72, 3.2, 14.85, 4.5, 0, 0.05, { mat: 'paint', tint: '#26282b' })
        f.block(m, 15.9, 1.3, 16.1, 4.3, 0.02, 0.05, { mat: 'paint', tint: '#26282b' })
        const bearing = ((Math.atan2(f.n[0], f.n[1]) * 180) / Math.PI + 360) % 360
        out.signs.push({ text: 'FRISEUR', at: f.at(13.3, 3.85, 0.06), bearing, w: 1.7, h: 0.42, kind: 'letters', fg: '#d8d9d6' })
        number(out, f, 9.7, 2.3, '28')
        for (const u of [2.4, 5.7, 11.6]) vent(m, f, u, 0.02, 0.5, 0.2, GUTTER)
      },
    },
    fine,
  )
}
