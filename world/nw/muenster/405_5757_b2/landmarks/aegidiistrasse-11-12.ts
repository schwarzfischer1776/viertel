// Aegidiistraße 11 and 12: two dark brick gables with broad pale verges beside the white one of no. 13.
//
// Outlines, feet and peaks of the gables: survey (12: 10.9 and 16.7 m, 11: 10 and 17.9 m). Brick, verges, rows and the stone ground floor:
// Mapillary pictures n+6 (781663027657679) and its neighbours, Morina, 10 August 2025, which see both fronts at a sharp angle: the
// heights are good to about 0.4 m, the number of axes is counted, their places are spread evenly. ASSUMED: shops, doors, yard sides.
import type { Paint } from '../../../../../kit/mesh.ts'
import { haus, type Row } from './haus.ts'
import { letter } from './teile.ts'

const SEEN = ['Mapillary picture 781663027657679 and its neighbours, Morina, 10 August 2025, CC BY-SA 4.0']
const BRICK: Paint = { mat: 'brick', tint: '#523a35' },
  STONE: Paint = { mat: 'stone', tint: '#a99f8c' },
  FRAME: Paint = { mat: 'stone', tint: '#a8997f' },
  VERGE: Paint = { mat: 'metal', tint: '#b9bdbd' },
  TILE: Paint = { mat: 'roof-tile', tint: '#9a503a' },
  GLASS = { frame: '#3d4144', room: 'shop', deep: 0.35 } as const
const storeys = (z: number[], at: number[], w = 1.05, h = 1.6): Row[] =>
  z.map(v => ({ z: v, h, w, at, rim: [FRAME, 0.13, 0.04] as [Paint, number, number], sill: FRAME, deep: 0.2 }))

export const h12 = haus({
  title: 'Aegidiistraße 12',
  sources: SEEN,
  z: 58.95,
  a: [156.87, 215.91],
  b: [152.11, 210.13],
  c: [164.08, 200.11],
  d: [168.69, 205.72],
  eave: 10.9,
  ridge: 10.95,
  gable: { foot: 10.9, peak: 16.7, verge: VERGE, kneel: 0.3 },
  wall: BRICK,
  roof: TILE,
  base: { paint: STONE, h: 3.15, proud: 0.05, front: true },
  rows: [
    ...storeys([4, 7.1], [1.4, 3.75, 6.1]),
    ...storeys([10.2], [2.65, 4.85], 0.95, 1.45),
    ...storeys([13.2], [3.75], 0.7, 0.95),
    { z: 0.4, h: 2.35, w: 3.1, at: [2.1], sashes: 2, ...GLASS },
  ],
  doors: [{ u: 5.9, w: 1.05, h: 2.35, deep: 0.5, reveal: STONE, leaf: { mat: 'wood', tint: '#463a31' } }],
  more(out, f, L, fine) {
    f.block(out.m, 0, 3.15, L, 3.38, 0, 0.55, { mat: 'concrete', tint: '#8b8880' })
    if (fine) letter(out, f, 'Leselust', 2.1, 2.95, 1.7, 0.27, '#3c352d', 0.07)
  },
})
export const h11 = haus({
  title: 'Aegidiistraße 11',
  sources: SEEN,
  z: 58.98,
  a: [163.62, 223.19],
  b: [156.87, 215.91],
  c: [168.69, 205.72],
  d: [175.65, 214.21],
  eave: 10,
  ridge: 10.05,
  gable: { foot: 10, peak: 17.9, verge: VERGE, kneel: 0.3 },
  wall: { mat: 'brick', tint: '#4c3733' },
  roof: TILE,
  base: { paint: STONE, h: 3.15, proud: 0.05, front: true },
  rows: [
    ...storeys([4, 7.05], [1.55, 3.85, 6.1, 8.4]),
    ...storeys([10.15], [3.05, 4.95, 6.85], 0.95, 1.45),
    ...storeys([13.3], [4.95], 0.9, 1.2),
    { z: 0.4, h: 2.35, w: 3, at: [2.1], sashes: 2, ...GLASS },
    { z: 0.4, h: 2.35, w: 2.6, at: [7.9], sashes: 2, ...GLASS },
  ],
  doors: [{ u: 5, w: 1.1, h: 2.35, deep: 0.6, reveal: STONE, leaf: { mat: 'wood', tint: '#463a31' } }],
  more(out, f, L, fine) {
    f.block(out.m, 0, 3.15, L, 3.38, 0, 0.55, { mat: 'concrete', tint: '#8b8880' })
    if (fine) letter(out, f, 'Funk und Ton', 7.9, 2.95, 2, 0.27, '#3c352d', 0.07)
  },
})
