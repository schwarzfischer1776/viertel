// Two houses at the Aegidiitor.
// Aegidiistraße 42: a flat block of 16 m in the survey. In the aerial picture two wings have steep tiled roofs, one along the street
// and one behind it to the west. Outline from the survey; the ridge is taken as the surveyed height, the eaves follow from four
// storeys. No free photo of the front was found, so windows and colour are those of its neighbours.
// Am Stadtgraben 51: new, six storeys, not in the survey at all. Outline from OpenStreetMap, height from a street picture (about
// 21 m, give or take one and a half). Only the tower: the lower wing north of it stands in the next block.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import type { BuildingEdit } from '../../../../../kit/types.ts'
import { Face, prism } from '../../../../../kit/shapes.ts'
import { raise, settle, type Haus, type Nachbar } from './haus.ts'

const AT: [number, number] = [212, 249],
  Z = 57.3,
  E = 68.4,
  R = 73.4,
  A: V2[] = [
    [210.61, 237.59],
    [226.6, 259.2],
    [217.3, 266.1],
    [201.3, 244.5],
  ],
  B: V2[] = [
    [201.9, 247.7],
    [208.9, 257],
    [197.6, 264.9],
    [193.2, 258.6],
    [194.5, 253.1],
  ],
  C: V2[] = [
    [204.9, 236.8],
    [210.61, 237.59],
    [201.3, 244.5],
    [198.7, 242.4],
    [198.9, 241.1],
  ],
  mid = (a: V2, b: V2, z: number): V3 => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z],
  up = (r: V2[], z: number): V3[] => r.map(q => [q[0], q[1], z]),
  look: BuildingEdit = {
    style: 'town-brick',
    wall: { mat: 'brick-fine', tint: '#8d5442' },
    roof: { mat: 'roof-tile', tint: '#a9553a' },
    floors: 4,
    ground: 3.2,
    storey: 2.6,
    surround: 'sill',
    dormers: 'none',
    skylights: 0.5,
    chimneys: 1,
  },
  street = [
    {
      name: 'Aegidiistraße',
      line: [
        [203, 210],
        [214, 225],
        [241, 260],
      ] as V2[],
    },
  ]
/** The tower of Am Stadtgraben 51: four storeys over an open base of two, which stands back to the south. */
const PALE: Paint = { mat: 'brick-fine', tint: '#9a7a70' },
  CREAM: Paint = { mat: 'plaster', tint: '#ddd6c4' },
  FLAT: Paint = { mat: 'roof-flat', tint: '#8d9a84' },
  SOFFIT = 65.5,
  TOP = 78.1,
  FRONT: V2[] = [
    [174.8, 238.2],
    [185.8, 235],
  ],
  BACK: V2[] = [
    [175, 241],
    [185.9, 237.3],
  ],
  NORTH: V2[] = [
    [186.1, 245.9],
    [182.2, 247.3],
    [182.2, 251.2],
    [175.9, 251.3],
  ]
function tower(p: Part, fine: boolean) {
  const upper = up([...FRONT, ...NORTH], TOP),
    lower = up([...BACK, ...NORTH], SOFFIT),
    slim = {
      w: 1.05,
      h: 2.1,
      sill: 0.35,
      sashes: 1,
      transom: 0,
      bars: [1, 1],
      frame: '#3b3835',
      fw: 0.06,
      room: 'home',
    } satisfies BuildingEdit['win'] as BuildingEdit['win'],
    look: BuildingEdit = {
      style: 'uni-modern',
      wall: PALE,
      base: null,
      trim: PALE,
      roof: FLAT,
      surround: 'none',
      dormers: 'none',
      skylights: 0,
      chimneys: 0,
      cornice: 'none',
      course: 'none',
      lift: 0,
      bay: 2.6,
      balconies: 0,
      door: 'none',
      win: slim,
      parapet: 0.9,
      gutter: null,
      sides: { N: { rows: [] }, S: { rows: [] } },
    }
  raise(
    { id: 'stadtgraben-51-a', z: 56.8, ring: lower, roofs: [lower], edit: { ...look, floors: 2, ground: 4, storey: 3.5, parapet: 0 } },
    57.9,
    [{ ring: [...FRONT, ...NORTH], top: 57 }],
    [],
    p,
    fine,
  )
  raise(
    { id: 'stadtgraben-51-b', z: SOFFIT, ring: upper, roofs: [upper], edit: { ...look, floors: 4, ground: 3.15, storey: 3.15 } },
    SOFFIT,
    [],
    [],
    p,
    fine,
  )
  const m = p.m
  m.face(
    [
      [...BACK[0], SOFFIT],
      [...BACK[1], SOFFIT],
      [...FRONT[1], SOFFIT],
      [...FRONT[0], SOFFIT],
    ] as V3[],
    CREAM,
  )
  const l = Math.hypot(11, 3.2),
    f = new Face([174.8, 238.2, SOFFIT], [-3.2 / l, -11 / l, 0]),
    lb = Math.hypot(10.9, 3.7),
    g = new Face([175, 241, 57.9], [-3.7 / lb, -10.9 / lb, 0])
  // the glazed bay in its light frame, one pane field to each storey
  f.block(m, 0.35, -0.15, 7.35, 12.5, 0, 0.32, CREAM)
  for (let k = 0; k < 4; k++) {
    const v = 0.2 + k * 3.08
    if (fine)
      p.panes.add(
        f,
        0.65,
        v,
        7.05,
        v + 2.72,
        0.33,
        { w: 6.4, h: 2.72, sashes: 5, transom: 0, bars: [1, 1], frame: '#8f8a80', fw: 0.06, deep: 0.03, arch: 0, room: 'home', sill: 0 },
        0.17 + k * 0.2,
      )
    else f.panel(m, 0.65, v, 7.05, v + 2.72, 0.33, { mat: 'metal', tint: '#6d7a80' })
  }
  // base: dark glass set back, and piers that carry the front
  for (let k = 0; k < 4; k++) {
    const u = 0.5 + k * 2.7
    for (const [v, h] of [
      [0.15, 3.3],
      [4.1, 2.9],
    ])
      if (fine)
        p.panes.add(
          g,
          u,
          v,
          u + 2.3,
          v + h,
          0.04,
          { w: 2.3, h, sashes: 2, transom: 0, bars: [1, 1], frame: '#35322f', fw: 0.06, deep: 0.02, arch: 0, room: 'office', sill: 0 },
          0.1 + ((k * 0.37 + v) % 0.8),
        )
      else g.panel(m, u, v, u + 2.3, v + h, 0.04, { mat: 'metal', tint: '#39434a' })
    const at = (t: number, q: number): V2 => [174.8 + (11 * t) / l + (3.2 / l) * q, 238.2 - (3.2 * t) / l + (11 / l) * q],
      t = 0.3 + (k * (l - 0.6)) / 3
    prism(m, [at(t - 0.28, 0.05), at(t + 0.28, 0.05), at(t + 0.28, 0.6), at(t - 0.28, 0.6)], 57, SOFFIT, PALE, false)
    prism(p.hit, [at(t - 0.28, 0.05), at(t + 0.28, 0.05), at(t + 0.28, 0.6), at(t - 0.28, 0.6)], 57, SOFFIT, 'plain', false)
  }
}
export default landmark({
  title: 'Aegidiistraße 42 and Am Stadtgraben 51',
  sources: [
    'https://www.mapillary.com/app/?pKey=759919719853932 (descilla, 2 March 2025, CC BY-SA 4.0): front and height of Am Stadtgraben 51',
    'OpenStreetMap: outline and storeys of Am Stadtgraben 51 (ODbL)',
    'survey of Geobasis NRW (LoD2): outline and height',
    'aerial picture of Geobasis NRW (dl-de/zero-2-0): the two tiled roofs, roof windows',
    'OpenStreetMap: four storeys and two in the roof (ODbL)',
  ],
  at: AT,
  bearing: 180,
  z: Z,
  build({ fine }) {
    const p = new Part(),
      a = up(A, E),
      b = up(B, E),
      a0 = mid(A[3], A[0], R),
      a1 = mid(A[1], A[2], R),
      b0 = mid(B[0], B[1], R - 0.4),
      b1: V3 = [198, 259.3, R - 0.4],
      near = (...r: V2[][]): Nachbar[] => r.map(ring => ({ ring, top: E })),
      parts: [Haus, Nachbar[]][] = [
        [
          {
            id: 'aegidii-42-a',
            z: 56.8,
            ring: a,
            tops: { 1: [a1], 3: [a0] },
            roofs: [
              [a[0], a[1], a1, a0],
              [a[2], a[3], a0, a1],
            ],
            edit: look,
          },
          near(B, C),
        ],
        [
          {
            id: 'aegidii-42-b',
            z: 56.8,
            ring: b,
            tops: { 0: [b0] },
            roofs: [
              [b[1], b[2], b1, b0],
              [b[2], b[3], b1],
              [b[3], b[4], b1],
              [b[4], b[0], b0, b1],
            ],
            edit: { ...look, chimneys: 0, door: 'none' },
          },
          near(A),
        ],
        [
          {
            id: 'aegidii-42-c',
            z: 56.8,
            ring: up(C, E - 2.7),
            roofs: [up(C, E - 2.7)],
            edit: { ...look, floors: 3, chimneys: 0, door: 'none' },
          },
          near(A),
        ],
      ]
    for (const [h, n] of parts) raise(h, 57.5, n, street, p, fine)
    tower(p, fine)
    return settle(p, AT, Z)
  },
})
