// Aegidiistraße 19 and the two houses of 20a, between Breite Gasse and the hotel.
//
// Outlines: survey, which takes 20a for one house under one roof. The surface model and the pictures show two: a narrow one with its gable
// to the street (ridge 18.1 m, its feet 14.3 m) and a longer one beside it with the eaves to the street (12.6 m, ridge 17.9 m).
// Axes: pictures of Mapillary user "Morina", 10 August and 19 September 2025 (CC BY-SA 4.0); cameras solved from house corners, fronts
// straightened onto a metre grid; good to about 0.3 m. ASSUMED: the yard sides, the arch behind the traffic light of the picture, the shop names.
import type { Paint, V2 } from '../../../../../kit/mesh.ts'
import { haus } from './haus.ts'
import { letter } from './teile.ts'

const SEEN = ['Mapillary pictures of Aegidiistraße, Morina, 10 August and 19 September 2025, CC BY-SA 4.0']
const P = (tint: string, mat: 'plaster' | 'paint' | 'stone' | 'metal' | 'roof-tile' | 'wood' | 'brick' | 'dressed' = 'plaster') =>
  ({ mat, tint }) as Paint
const SAND = P('#9c8b66', 'dressed'),
  WHITE = P('#e4e2da', 'paint'),
  TILE = P('#8f4a36', 'roof-tile'),
  SILL = P('#8b8172', 'stone'),
  ZINC = P('#7d8183', 'metal')
/** Top line of the stonework over an arch, in small steps, from right to left. */
const crest = (u: number, z: number): V2[] => {
  const out: V2[] = []
  for (const s of [1, -1])
    for (let i = 0; i < 3; i++) {
      const k = s > 0 ? i : 2 - i,
        w = 1.75 - k * 0.38,
        a: V2 = [u + s * w, z + k * 0.17],
        b: V2 = [u + s * w, z + (k + 1) * 0.17]
      out.push(...(s > 0 ? [a, b] : [b, a]))
    }
  return out
}

/** Dark brick, six windows in pairs with white shutter boxes, three hipped dormers, two shops. */
export const h19 = haus({
  title: 'Aegidiistraße 19',
  sources: SEEN,
  z: 57.89,
  a: [113.43, 161.81],
  b: [105.86, 152.5],
  c: [115.22, 144.69],
  d: [123.53, 154.82],
  eave: 9.95,
  ridge: 16.6,
  wall: P('#593b37', 'brick'),
  roof: TILE,
  rows: [
    ...[4.2, 7.3].map((z, i) => ({
      z,
      h: 1.6,
      w: 1.05,
      at: [1.55, 3.15, 5.25, 6.8, 8.75, 10.35],
      shut: i ? [1, 1, 0, 0, 0, 0] : [0, 0, 0.45, 0.3, 0, 0],
      proudBox: true,
      blade: '#c2c0b8',
      rim: [WHITE, 0.05, 0.05] as [Paint, number, number],
      sill: P('#4d3430', 'stone'),
      deep: 0.18,
    })),
    { z: 0.75, h: 1.85, w: 2.9, at: [2.25], sashes: 2, frame: '#3a3c3f', room: 'shop', deep: 0.25 },
    { z: 0.75, h: 1.85, w: 2.5, at: [9.2], sashes: 2, frame: '#c9c9c4', room: 'shop', deep: 0.25 },
  ],
  doors: [
    { u: 5.4, w: 1, h: 2.3, deep: 0.5, reveal: P('#4d3430', 'brick'), leaf: P('#5d5f61', 'metal') },
    {
      u: 7,
      w: 0.95,
      h: 2.4,
      deep: 0.6,
      reveal: P('#4d3430', 'brick'),
      leaf: P('#3c3e41', 'metal'),
      glass: { frame: '#c9c9c4', sashes: 1 },
    },
  ],
  dormers: [3.3, 7.3, 10.5].map(u => ({
    u,
    w: 1.35,
    d: 0.25,
    z0: 10,
    z1: 11.35,
    hip: true,
    cheek: P('#9a523c', 'roof-tile'),
    lid: TILE,
    win: [[0, 0.95]] as [number, number][],
    h: 1.05,
  })),
  chimneys: [[9.6, 0.8, 0.8]],
  pipes: [0.15],
  metal: ZINC,
  more(out, f, L, fine) {
    const m = out.m
    f.block(m, 0.6, 2.72, 3.9, 3.42, 0, 0.13, P('#e2e4e4', 'paint'))
    f.block(m, 7.7, 2.72, 10.9, 3.25, 0, 0.1, P('#6f6c67', 'paint'))
    // awning over the first shop
    m.face([f.at(0.6, 2.35, 0.95), f.at(3.9, 2.35, 0.95), f.at(3.9, 2.68, 0.1), f.at(0.6, 2.68, 0.1)], P('#8c8d8c', 'paint'))
    m.face([f.at(0.6, 2.66, 0.1), f.at(3.9, 2.66, 0.1), f.at(3.9, 2.33, 0.95), f.at(0.6, 2.33, 0.95)], P('#6a6b6b', 'paint'))
    f.block(m, 0.6, 2.2, 3.9, 2.35, 0.93, 0.96, P('#c4c4c0', 'paint'))
    if (!fine) return
    f.block(m, 0, -0.5, 0.75, 0.55, 0, 0.03, P('#4a3330', 'stone'))
    f.block(m, 3.75, -0.5, 4.85, 0.55, 0, 0.03, P('#4a3330', 'stone'))
    f.block(m, 10.5, -0.5, L, 0.55, 0, 0.03, P('#4a3330', 'stone'))
    letter(out, f, 'Butterbrot', 2.25, 3.08, 2.2, 0.38, '#33637c', 0.14)
    letter(out, f, 'Lesezeichen', 9.3, 2.98, 2.2, 0.3, '#e6e3da', 0.11)
  },
})

/** The longer house: pale plaster, a pair of windows at its right end, two arches in brown sandstone. */
export const h20 = haus({
  title: 'Aegidiistraße 20a',
  sources: SEEN,
  z: 57.68,
  a: [105.86, 152.5],
  b: [99.09, 144.35],
  c: [108.68, 136.87],
  d: [115.22, 144.69],
  eave: 12.6,
  ridge: 17.9,
  wall: P('#d8d4c6'),
  roof: TILE,
  skin: [
    {
      outline: [[0, -0.9], [10.58, -0.9], [10.58, 3.75], ...crest(7.95, 3.75), ...crest(4.35, 3.75), [0, 3.75]].filter(
        (q, i, a) => !i || Math.hypot(q[0] - a[i - 1][0], q[1] - a[i - 1][1]) > 0.01,
      ) as V2[],
      paint: SAND,
    },
  ],
  rows: [
    ...[4.9, 8.7].map((z, i) => ({
      z,
      h: 1.7,
      w: 0.95,
      at: [1.35, 4.55, 7.55, 8.75],
      deep: 0.24,
      sill: SILL,
      frame: '#e8e6df',
      shut: i ? [0, 0.2, 0, 0] : [0, 0.45, 0, 0],
      blade: '#cdc9bc',
    })),
    { z: 0.15, h: 3.45, w: 2.55, at: [4.35, 7.95], arch: 1.2, sashes: 2, low: 2.1, frame: '#33363a', room: 'shop', deep: 0.35 },
  ],
  doors: [{ u: 1.3, w: 1.1, h: 2.3, deep: 0.4, reveal: P('#8a744b', 'stone'), leaf: P('#5a4330', 'wood') }],
  pipes: [0.12],
  metal: ZINC,
  more(out, f, L, fine) {
    if (!fine) return
    f.block(out.m, 0, 12.15, L, 12.35, 0, 0.1, P('#c9c4b4'))
    letter(out, f, 'Polsterei', 7.95, 2.75, 1.7, 0.3, '#e6e8ea', -0.24)
  },
})

/** The narrow house: sandstone up to the first floor, plaster above, a steep gable with pale kneelers. */
export const h20a = haus({
  title: 'Aegidiistraße 20a, gable house',
  sources: SEEN,
  z: 57.68,
  a: [99.09, 144.35],
  b: [95.45, 139.97],
  c: [105.17, 132.67],
  d: [108.68, 136.87],
  eave: 14.3,
  ridge: 14.35,
  gable: { foot: 14.3, peak: 18.2, verge: P('#d3ccb8', 'stone'), kneel: 0.95 },
  wall: P('#dad6c8'),
  roof: P('#a2523a', 'roof-tile'),
  skin: [
    {
      outline: [
        [0, -0.9],
        [5.69, -0.9],
        [5.69, 7.15],
        [5.2, 7.15],
        [5.2, 7.35],
        [0.95, 7.35],
        [0.95, 7.6],
        [0.45, 7.6],
        [0.45, 7.9],
        [0, 7.9],
      ],
      paint: SAND,
    },
  ],
  rows: [
    { z: 4.85, h: 1.95, w: 0.95, at: [1.5, 3.5], deep: 0.24, shut: [0.45, 0.4], sill: SILL, blade: '#bab6a8' },
    { z: 8.7, h: 1.8, w: 0.95, at: [1.5, 3.5], deep: 0.24, sill: SILL },
    { z: 12.3, h: 1.5, w: 0.85, at: [2.1, 3.65], deep: 0.24, sill: SILL },
    { z: 0.15, h: 3.45, w: 2.9, at: [2.35], arch: 1.3, sashes: 2, low: 2.1, frame: '#33363a', room: 'shop', deep: 0.35 },
  ],
  behind: [4.9, 8.7].map(z => ({ z, h: 1.5, w: 1, at: [1.6, 3.8] })),
  more(out, f, _L, fine) {
    if (!fine) return
    // moulded line that climbs over the arch
    const m = out.m,
      q = crest(2.35, 3.85)
    for (let i = 0; i + 1 < q.length; i++) {
      const [a, b] = [q[i], q[i + 1]]
      f.block(
        m,
        Math.min(a[0], b[0]) - 0.03,
        Math.min(a[1], b[1]) - 0.03,
        Math.max(a[0], b[0]) + 0.03,
        Math.max(a[1], b[1]) + 0.03,
        0.03,
        0.08,
        P('#8f7a4f', 'stone'),
      )
    }
  },
})
