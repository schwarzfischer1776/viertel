// Bismarckallee 23: a plastered house with a steep gabled roof, a tall stair window over the entrance and a balcony at its right end.
//
// MEASURED: the body comes from the survey, eaves and dormers from the surface model. The street front was laid flat from frames of the drive of
// 29 August 2025 (2 to 3 pixels of 1920, cameras good to 10 or 20 cm). Guessed: both gables, the windows at the back, and how far the brick
// wall in front runs.
import type { Opening } from '../../../../../kit/classical.ts'
import type { Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2 } from '../../../../../kit/mesh.ts'
import { tube } from '../../../../../kit/shapes.ts'
import { hung, there } from './allee-15.ts'
import { chimney, clinker, curb, dormerLean, gap, gridAt, IRON, line, recess, solid, windows, type Slope } from './fronts.ts'
import { border, plaster, raise } from './haus.ts'
import { ground } from './plans.ts'

const Z = 57,
  A: V2 = [89.16, 154.64],
  B: V2 = [75.88, 147.07],
  C: V2 = [82.59, 135.29],
  D: V2 = [95.86, 142.87],
  wall = plaster('#a8a294'),
  pale = plaster('#c6c1b4'),
  TILES: Paint = { mat: 'roof-tile', tint: '#5d463c' },
  WOOD: Paint = { mat: 'wood', tint: '#6a5a4c' },
  FRAME = '#dcdcd6',
  SLATE: Paint = { mat: 'paint', tint: '#4b3d39' },
  ALU: Paint = { mat: 'paint', tint: '#a9aca8' }

export function no23(fine: boolean): Part {
  const two = { frame: FRAME, e: 0.075, side: wall, sashes: [0.5, 0.5] },
    REACH = 0.68
  const out = raise(
    {
      id: 'batam',
      c: [A, B, C, D],
      z: Z,
      roof: { eave: 9.32, ridge: 14.75, at: 0.5 },
      reach: REACH,
      wall,
      tile: TILES,
      soffit: WOOD,
      gutter: null,
      rows: [
        { o: { ...two, w: 1.5, h: 2.05, deep: 0.24, sill: { mat: 'paint', tint: '#d4d3cc' }, ledge: [0.09, 0.07, 0.08], seed: 23 }, at: [1.75, 3.55, 5.35], v: [5.05] },
        { o: { ...two, w: 1.5, h: 2.2, deep: 0.2, sill: { mat: 'paint', tint: '#d4d3cc' }, ledge: [0.09, 0.07, 0.08], seed: 5 }, at: [1.75, 3.55, 5.35], v: [1.25] },
      ], // prettier-ignore
      edit: {
        floors: 2,
        storey: 3.8,
        win: { frame: FRAME, w: 1.3, h: 1.9, sashes: 2, transom: 0, bars: [1, 1] },
        sides: {
          SW: { rows: [{ z: 1.3, at: [3.2, 10.2] }, { z: 5.1, at: [3.2, 10.2] }, { z: 9.5, at: [5.2, 8.3], h: 1.5 }] },
          NE: { rows: [{ z: 1.3, at: [10.6] }, { z: 9.9, at: [11.2], h: 1.3, w: 1 }] },
        },
      }, // prettier-ignore
      streaks: 0.3,
      holes: (out, f) => openings(out, f, fine),
      more: (out, f, L, s) => roof(out, f, L, s, REACH, fine),
    },
    fine,
  )
  front(out, fine)
  return out
}

type F = ReturnType<typeof line>['f']
/** Stair window, entrance, the three lights below the balcony and the glazed front behind it. */
function openings(out: Part, f: F, fine: boolean): Opening[] {
  const stair = gridAt(
      {
        w: 2.3,
        h: 5.05,
        cols: [0, 1, 2].map(() => [2.3 / 3, [[1.66, 'glass'], [1.75, 'glass'], [0, 'glass']]]),
        frame: { mat: 'paint', tint: FRAME },
        side: pale,
        deep: 0.1,
        e: 0.085,
        room: 'hall',
      },
      fine,
    ), // prettier-ignore
    three = windows({ w: 2.66, h: 2.3, frame: FRAME, sashes: [1 / 3, 1 / 3, 1 / 3], e: 0.075, deep: 0.16, side: pale, sill: { mat: 'paint', tint: '#d4d3cc' }, ledge: [0.08, 0.06, 0.1], seed: 9 }, fine),
    high = gridAt(
      {
        w: 3.55,
        h: 2.95,
        cols: [
          [0.95, [[0, 'leaf']]],
          [1.3, [[0, 'glass']]],
          [1.3, [[0, 'glass']]],
        ],
        frame: { mat: 'paint', tint: FRAME },
        side: wall,
        deep: 0.18,
        e: 0.08,
      },
      fine,
    ) // prettier-ignore
  // the entrance: glazed double door in a frame of pale render under a slab
  const [u0, u1, v0, v1] = [7.5, 9.35, 0.18, 2.3]
  const list = [stair(7.22, 2.86), three(12.85, 1.18), high(11.35, 4.38)]
  if (fine) {
    const b = recess(out, f, u0, v0, u1, v1, 0.32, pale, { mat: 'stone', tint: '#8d8a83' })
    const door = gridAt(
      { w: u1 - u0, h: v1 - v0, cols: [[(u1 - u0) / 2, [[0, 'leaf']]], [(u1 - u0) / 2, [[0, 'leaf']]]], frame: { mat: 'paint', tint: '#d3d2cb' }, door: { mat: 'paint', tint: '#d3d2cb' }, side: pale, deep: -0.02, e: 0.09, room: 'hall' },
      fine,
    ) // prettier-ignore
    out.on(b, door(0, 0).part, 0, 0, 0)
    for (let i = 0; i < 8; i++) {
      const u = (u1 - u0) * (i < 4 ? 0.1 + i * 0.1 : 0.6 + (i - 4) * 0.1)
      b.block(out.m, u - 0.011, 0.35, u + 0.011, v1 - v0 - 0.16, 0.02, 0.04, { mat: 'paint', tint: '#d3d2cb' })
    }
    list.push(gap(u0, v0, u1, v1))
  } else f.panel(out.m, u0, v0, u1, v1, 0.04, { mat: 'plain', tint: '#77766f' })
  return list
}

function roof(out: Part, f: F, L: number, s: Slope, reach: number, fine: boolean) {
  const m = out.m,
    low = s.eave - s.tan * reach
  // rafters show under the eaves, a gutter of bright zinc hangs before them
  hung(out, [A, B], reach, Z + low + 0.02, ALU, fine)
  if (fine)
    for (let i = 0, n = 20; i <= n; i++) {
      const u = 0.12 + ((L - 0.24) * i) / n
      m.face([f.at(u - 0.04, s.eave - 0.3, 0), f.at(u + 0.04, s.eave - 0.3, 0), f.at(u + 0.04, low - 0.17, reach - 0.02), f.at(u - 0.04, low - 0.17, reach - 0.02)], WOOD) // prettier-ignore
      for (const [k, a, b] of [
        [-0.04, 0, 1],
        [0.04, 1, 0],
      ] as const) {
        const q = [f.at(u + k, s.eave - 0.3, 0), f.at(u + k, low - 0.17, reach - 0.02), f.at(u + k, low - 0.03, reach - 0.02), f.at(u + k, s.eave - 0.1, 0)]
        m.face(a < b ? [...q].reverse() : q, WOOD)
      } // prettier-ignore
      m.face([f.at(u - 0.04, low - 0.17, reach - 0.02), f.at(u + 0.04, low - 0.17, reach - 0.02), f.at(u + 0.04, low - 0.03, reach - 0.02), f.at(u - 0.04, low - 0.03, reach - 0.02)], WOOD) // prettier-ignore
    }
  // two wide dormers stand almost on the wall, five lights each
  const light = windows({ w: 0.84, h: 1.1, frame: FRAME, e: 0.06, deep: 0.05, side: { mat: 'paint', tint: FRAME }, sill: null }, fine)
  for (const [u0, u1, from] of [
    [1.85, 7.5, 2.95],
    [9.6, 14.75, 10.25],
  ]) {
    dormerLean(
      out,
      f,
      s,
      {
        u0,
        u1,
        v0: s.eave + 0.1,
        v1: 10.78,
        rise: 0.47,
        front: SLATE,
        cheek: SLATE,
        tile: TILES,
        soffit: WOOD,
        over: 0.3,
        list: [0, 1, 2, 3, 4].map(i => light(from + 0.45 + i * 0.9, s.eave + 0.16)),
        gutter: ALU,
      },
      fine,
    )
  }
  // one dormer takes up nearly the whole slope towards the garden
  const b = line(C, D, Z)
  dormerLean(
    out,
    b.f,
    s,
    {
      u0: 0.8,
      u1: 13.9,
      v0: s.eave + 0.35,
      v1: 10.85,
      rise: 0.5,
      front: SLATE,
      cheek: SLATE,
      tile: TILES,
      soffit: WOOD,
      over: 0.3,
      list: [2.2, 4.6, 7.3, 10, 12.4].map(u => light(u, s.eave + 0.5)),
      gutter: { mat: 'paint', tint: '#7d807d' },
    },
    fine,
  )
  if (!fine) return
  const P: Paint = { mat: 'paint', tint: '#c3c4bf' }
  // downpipes swing from the gutter back to the corners of the house, and one lies on the tiles between the dormers
  for (const [u, to] of [
    [1.0, 0.1],
    [L - 0.9, L - 0.1],
  ]) {
    tube(m, [f.at(u, low - 0.04, reach + 0.08), f.at(u, low - 0.22, reach + 0.08), f.at(to, 7.65, 0.1), f.at(to, 7.3, 0.1)], 0.045, 7, P)
    tube(m, [f.at(to, 7.3, 0.1), f.at(to, 0, 0.1)], 0.05, 8, P)
  }
  tube(m, [f.at(7.62, 10.72, -0.05), f.at(7.66, 9.62, -0.1), f.at(8.7, 9.18, 0.38), f.at(8.9, low + 0.14, reach)], 0.04, 6, P)
  chimney(out, 85.8, 145.5, 70.6, 74.2, 0.75, 0.55, Math.atan2(0.4953, 0.8687), clinker('#6b4137'), 1)
  chimney(out, 87.5, 142.9, 68.5, 72.2, 0.7, 0.55, Math.atan2(0.4953, 0.8687), clinker('#6b4137'), 1)
}

/** What hangs on the front, and the wall of dark brick before it. */
function front(out: Part, fine: boolean) {
  const { f } = line(A, B, Z),
    m = out.m,
    CONCRETE: Paint = { mat: 'concrete', tint: '#a5a299' },
    PANEL: Paint = { mat: 'paint', tint: '#c9c3b2' },
    POST: Paint = { mat: 'paint', tint: '#55524c' }
  if (fine) {
    for (const u of [1.75, 3.55, 5.35]) border(m, f, u - 0.75, 1.25, u + 0.75, 3.45, 0.13, pale, 0.02, 0)
    border(m, f, 7.22, 2.86, 9.52, 7.91, 0.12, pale, 0.03, 0)
    border(m, f, 11.52, 1.18, 14.18, 3.48, 0.13, pale, 0.02, 0)
    border(m, f, 7.5, 0.18, 9.35, 2.3, 0.3, pale, 0.03, 0)
    for (const u of [6.9, 9.68]) f.block(m, u, -0.3, u + 0.27, 2.55, 0, 0.05, { mat: 'paint', tint: '#4a4641' })
    // soot of years over two of the windows, as no one has painted here for long
    for (const [u0, u1, v] of [
      [0.8, 2.6, 3.6],
      [2.7, 4.4, 3.6],
    ])
      out.stain('oil', f, u0, v, u1, v + 0.95, 0.4)
    f.block(m, 11.06, 7.42, 11.3, 7.62, 0, 0.16, IRON)
  }
  f.block(m, 6.75, 2.56, 10.4, 2.72, 0, 0.95, CONCRETE)
  f.block(m, 6.73, 2.7, 10.42, 2.76, 0, 0.98, { mat: 'metal', tint: '#4d4f50' })
  // the balcony: a slab, panels between dark posts, two rails
  f.block(m, 10.5, 4.1, 15.02, 4.36, 0, 1.35, CONCRETE)
  f.block(out.hit, 10.5, 4.1, 15.02, 5.4, 0, 1.35, 'plain')
  for (let i = 0; i <= 4; i++) {
    const u = 10.53 + i * 1.115
    f.block(m, u - 0.03, 4.36, u + 0.03, 5.5, 1.26, 1.32, POST)
    if (i < 4) f.block(m, u + 0.07, 4.47, u + 1.045, 5.28, 1.275, 1.3, PANEL)
  }
  for (const u of [10.53, 14.98]) {
    f.block(m, u - 0.0125, 4.47, u + 0.0125, 5.28, 0.1, 0.62, PANEL)
    f.block(m, u - 0.0125, 4.47, u + 0.0125, 5.28, 0.72, 1.24, PANEL)
    f.block(m, u - 0.03, 4.36, u + 0.03, 5.5, 0.64, 0.7, POST)
    f.block(m, u - 0.03, 5.33, u + 0.03, 5.39, 0, 1.32, CONCRETE)
    f.block(m, u - 0.02, 5.48, u + 0.02, 5.52, 0, 1.32, POST)
  }
  f.block(m, 10.5, 5.33, 15.02, 5.39, 1.25, 1.33, CONCRETE)
  f.block(m, 10.5, 5.48, 15.02, 5.52, 1.27, 1.31, POST)

  const BRICK = clinker('#5b3b34'),
    CAP = clinker('#4c322d', true),
    path = [there(f, 10.35, 0.1), there(f, 10.5, 4.1), there(f, 15.6, 4.3)],
    bed = [there(f, 4.1, 2.2), there(f, 5.9, 2.2)]
  for (const p of [path, bed]) {
    curb(out, p, 0.25, p === bed ? 0.55 : 0.95, BRICK, CAP, fine, 0.01)
    solid(out, p, 1)
  }
  // flags lead to the door
  for (let i = 0; i < 4; i++) {
    const [x, y] = there(f, 8.4, 0.6 + i * 1.02),
      z = ground(x, y) + 0.012,
      c = (a: number, b: number): [number, number, number] => [...there(f, 8.4 + a, 0.6 + i * 1.02 + b), z]
    m.face([c(-0.8, 0.5), c(0.8, 0.5), c(0.8, -0.5), c(-0.8, -0.5)], { mat: 'concrete', tint: '#8f8c84' })
  }
}
