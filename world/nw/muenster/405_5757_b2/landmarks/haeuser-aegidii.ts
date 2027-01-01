// Aegidiistraße 17, 18, 48, 58/59, 60 and 62: ordinary houses whose fronts a free photo shows.
//
// Places along the fronts: photos a02 (2010), a04 and b01 (2019), their cameras solved from four to five known house corners each,
// which they hit within 6 pixels; good to about 0.3 m. Roofs and dormers: surface model and aerial picture.
// 18: the survey takes the lid of the long dormer for the eaves. 60 and 62: the survey cuts them at the wrong place; the aerial picture
// shows one gable over the whole of 60, and one roof over 61 and 62.
// ASSUMED: every back, both ends facing Aegidiistraße of 17 and 18, the shop names.
import type { Paint, V2 } from '../../../../../kit/mesh.ts'
import { Face, prism } from '../../../../../kit/shapes.ts'
import { keller } from './fassade.ts'
import { clad, haus } from './haus.ts'
import { letter, rail } from './teile.ts'

const A04 = 'https://commons.wikimedia.org/wiki/File:Aegidiistraße,_1,_Mitte,_Münster.jpg, GeorgDerReisende, CC BY-SA 4.0',
  B01 = 'https://commons.wikimedia.org/wiki/File:Breite_Gasse,_1,_Mitte,_Münster.jpg, GeorgDerReisende, CC BY-SA 4.0'
const MORINA = 'Mapillary pictures of Aegidiistraße, Morina, 10 August and 19 September 2025, CC BY-SA 4.0'
const P = (tint: string, mat: 'plaster' | 'paint' | 'stone' | 'metal' | 'roof-tile' | 'roof-slate' | 'wood' | 'brick' = 'plaster') =>
  ({ mat, tint }) as Paint
const SILL = P('#6d4a40', 'stone'),
  IRON = P('#4a4c4e', 'metal'),
  WOOD = P('#6a4426', 'wood'),
  RED = P('#8f4a36', 'roof-tile')
/** Pale stone round the arches of 58, sandstone round its windows. */
const PALE = P('#d8d2c2', 'stone'),
  SANDY = P('#bda98a', 'stone')
const spread = (n: number, step: number, w: number): [number, number][] =>
  Array.from({ length: n }, (_, i) => [(i - (n - 1) / 2) * step, w])

/** The narrow piece between 48 and the corner house: a stack of loggias under the neighbour's roof. The survey has a sliver of it 25 m high. */
export const h46 = haus({
  title: 'Aegidiistraße 46',
  sources: [A04],
  z: 56.3,
  a: [22.6, 71],
  b: [23.9, 73.5],
  c: [12.7, 78.5],
  d: [11.5, 76.2],
  eave: 9.9,
  ridge: 17,
  wall: { mat: 'brick', tint: '#5f423c' },
  roof: P('#94503a', 'roof-tile'),
  rows: [],
  doors: [0.05, 4.1, 7].map((z, i) => ({
    u: 1.41,
    z,
    w: 2.2,
    h: i ? 2.35 : 2.9,
    deep: 1.5,
    reveal: { mat: 'brick', tint: '#4f3833' } as Paint,
    leaf: P('#3a3d40', 'metal'),
    ...(i ? { glass: { frame: '#d9d9d4', sashes: 2 } } : {}),
  })),
  behind: [4.1, 7].map(z => ({ z, h: 1.5, w: 1.1, at: [1.35] })),
  dormers: [
    {
      u: 1.41,
      w: 2.55,
      d: 0.5,
      z0: 10,
      z1: 13.2,
      cheek: P('#565a5d', 'paint'),
      front: P('#565a5d', 'paint'),
      lid: P('#70746f', 'paint'),
      win: spread(2, 1.15, 0.8),
      h: 2,
    },
  ],
  back: [
    {
      u: 1.3,
      w: 2.4,
      d: 0.5,
      z0: 10,
      z1: 13.2,
      cheek: P('#565a5d', 'paint'),
      front: P('#565a5d', 'paint'),
      lid: P('#70746f', 'paint'),
      win: spread(2, 1.1, 0.8),
      h: 2,
    },
  ],
  pipes: [],
  more(out, f, _L, fine) {
    for (const z of [4.1, 7]) {
      f.block(out.m, 0.3, z - 0.18, 2.52, z, -1.4, 0.04, P('#a7a49b', 'stone'))
      if (fine) rail(out, f, 0.32, 2.5, z + 0.06, z + 0.98, 0, IRON, 0.1)
    }
  },
})

/** Red front with pale window frames, the arched door in the middle, five dark dormers. */
export const h48 = haus({
  title: 'Aegidiistraße 48',
  sources: [A04],
  z: 56.4,
  a: [23.9, 73.5],
  b: [29.7, 83.7],
  c: [18.9, 89.1],
  d: [12.7, 78.5],
  eave: 9.9,
  ridge: 17,
  wall: P('#5f302b'),
  roof: P('#73675c', 'roof-tile'),
  ends: { mat: 'brick', tint: '#5f423c' },
  base: { paint: P('#55524f'), h: 0.75 },
  rows: [
    { z: 1.45, h: 1.7, w: 1, at: [1.45, 3.3, 8.5, 10.3], around: P('#b9a98a', 'stone') },
    { z: 2.5, h: 0.75, w: 0.95, arch: 0.3, bars: [3, 1], at: [5.87], around: P('#b9a98a', 'stone') },
    ...[4.6, 7.6].map(z => ({
      z,
      h: 1.7,
      w: 1,
      at: [1.45, 3.25, 5.05, 6.8, 8.5, 10.3],
      around: P('#b3a386', 'stone'),
      sill: P('#8f8069', 'stone'),
      deep: 0.18,
    })),
  ],
  doors: [{ u: 5.87, w: 1, h: 2.15, deep: 0.3, reveal: P('#b9a98a', 'stone'), leaf: P('#7d6a3c', 'paint'), around: P('#b9a98a', 'stone') }],
  dormers: [1.7, 3.87, 6.05, 8.2, 10.4].map(u => ({
    u,
    w: 1.4,
    d: 0.45,
    z0: 10.2,
    z1: 11.9,
    rise: 0.3,
    cheek: P('#3f3d3b', 'roof-slate'),
    lid: P('#73675c', 'roof-tile'),
    win: spread(1, 0, 0.95),
  })),
  chimneys: [
    [0.6, 0.9, 1.2],
    [11.2, 1, 1.4],
  ],
})

/**
 * One long roof over both houses with a strip of nine dormer windows, dark brick, arches of pale stone on the ground floor.
 * Axes and heights from the straightened front of Mapillary picture n-7 (Morina, 2025), good to about 0.25 m.
 */
export const h58 = haus({
  title: 'Aegidiistraße 58 and 59',
  sources: ['https://commons.wikimedia.org/wiki/File:Münster_Aegidiistr_IMG_0712.JPG, JWBE, 2010, public domain', MORINA],
  z: 57.4,
  a: [78.43, 142.23],
  b: [88.17, 152.87],
  c: [78.21, 158.72],
  d: [69.08, 148.95],
  eave: 9.9,
  rear: 11,
  ridge: 16.3,
  wall: P('#5f4039', 'brick'),
  roof: P('#87493a', 'roof-tile'),
  rows: [
    {
      z: 0.95,
      h: 2.4,
      w: 2.3,
      at: [2.25, 12.3],
      arch: 0.28,
      sashes: 2,
      frame: '#3a302a',
      room: 'shop',
      rim: [PALE, 0.17, 0.05],
      deep: 0.3,
    },
    {
      z: 4.75,
      h: 1.5,
      w: 1.75,
      at: [2.1, 5.55, 8.85, 12.2],
      sashes: 2,
      frame: '#42372f',
      rim: [SANDY, 0.13, 0.05],
      sill: SANDY,
      deep: 0.2,
    },
    {
      z: 7.65,
      h: 1.35,
      w: 1.75,
      at: [2.1, 5.55, 8.85, 12.2],
      sashes: 2,
      frame: '#42372f',
      lintel: true,
      sill: P('#5b433a', 'stone'),
      deep: 0.2,
    },
  ],
  doors: [{ u: 7.3, w: 2.2, h: 2.95, deep: 1.1, reveal: PALE, leaf: P('#43332a', 'wood'), around: PALE }],
  behind: [1.4, 4.2, 7].map(z => ({ z, h: 1.45, w: 1.1, at: [1.6, 4.5, 7.4, 10.3, 12.4] })),
  dormers: [
    {
      u: 6.4,
      w: 9.6,
      d: 0.35,
      z0: 10,
      z1: 11.75,
      rise: 0.6,
      cheek: P('#4a3f3a', 'roof-slate'),
      front: P('#40352f', 'paint'),
      lid: P('#87493a', 'roof-tile'),
      win: spread(9, 1.02, 0.78),
      h: 1,
    },
  ],
  chimneys: [
    [0.5, 0.8, 1.3],
    [13.6, 0.7, 0.9],
  ],
  pipes: [0.12, 14.2],
  more(out, f, L, fine) {
    if (!fine) return
    // board over the door, lanterns beside it, a menu in its box
    f.block(out.m, 5.2, 3.62, 9.4, 4.1, 0, 0.12, P('#3b2f27', 'wood'))
    for (const u of [5.2, 9.4]) {
      f.block(out.m, u - 0.02, 2.72, u + 0.02, 2.76, 0, 0.3, IRON)
      const c = f.at(u, 2.5, 0.3)
      for (const [r, z0, z1] of [
        [0.09, -0.15, -0.1],
        [0.14, -0.1, 0.1],
        [0.09, 0.1, 0.16],
      ])
        prism(
          out.m,
          Array.from({ length: 8 }, (_, i): V2 => [c[0] + r * Math.cos((i * Math.PI) / 4), c[1] + r * Math.sin((i * Math.PI) / 4)]),
          c[2] + z0,
          c[2] + z1,
          P('#e6d9b4', 'paint'),
        )
    }
    f.block(out.m, 9.85, 1.5, 10.45, 2.2, 0, 0.07, P('#d8d4c6', 'paint'))
    keller(out.m, f, 4.5, 0.12, 0.8, 0.4, IRON)
    letter(out, f, 'Zur Laterne', 7.3, 3.86, 2.6, 0.34, '#e4d8b8', 0.13)
  },
})

/** One pale gable over the whole width with flat strips between its five axes, red verges, a white ground floor on a brown plinth. */
export const h60 = haus({
  title: 'Aegidiistraße 60',
  sources: ['https://commons.wikimedia.org/wiki/File:Münster_Aegidiistr_IMG_0712.JPG, JWBE, 2010, public domain', MORINA],
  z: 57.3,
  a: [88.2, 152.9],
  b: [95.9, 162],
  c: [85.7, 169],
  d: [77.7, 159.1],
  eave: 10.6,
  ridge: 16.8,
  gable: { foot: 10.9, peak: 16.8, verge: P('#a2503c', 'roof-tile') },
  wall: P('#cfc9b6'),
  roof: P('#8d4b39', 'roof-tile'),
  skin: [
    {
      outline: [
        [0, 1.35],
        [9.05, 1.35],
        [9.05, 3.15],
        [10.75, 3.15],
        [10.75, 1.35],
        [11.92, 1.35],
        [11.92, 4.1],
        [0, 4.1],
      ],
      paint: P('#e6e4dc'),
    },
  ],
  base: { paint: P('#7a655c', 'stone'), h: 1.35, proud: 0.05, front: true },
  rows: [
    { z: 1.85, h: 1.5, w: 1.1, at: [1.25, 3.25, 5.25, 7.25], deep: 0.25, sashes: 2, sill: P('#8a7468', 'stone') },
    { z: 4.75, h: 1.5, w: 1.1, at: [1.75, 3.85, 5.96, 8.1, 10.2], deep: 0.25, sashes: 2, sill: P('#7d6a5f', 'stone') },
    { z: 7.6, h: 1.5, w: 1.1, at: [1.75, 3.85, 5.96, 8.1, 10.2], deep: 0.25, sashes: 2, sill: P('#7d6a5f', 'stone') },
    { z: 10.65, h: 1.45, w: 1, at: [3.85, 5.96, 8.1], deep: 0.25, sill: P('#7d6a5f', 'stone') },
    { z: 13.5, h: 1.3, w: 0.9, at: [5.96], deep: 0.25, sill: P('#7d6a5f', 'stone') },
  ],
  doors: [{ u: 9.9, w: 1.7, h: 3.1, deep: 0.7, reveal: P('#dcdad2'), leaf: P('#4a2a22', 'wood') }],
  more(out, f, L, fine) {
    const m = out.m,
      strip = P('#e3dcc4')
    f.block(m, 0, 4.1, L, 4.3, 0, 0.14, P('#b9b3a2', 'stone'))
    // strips end under the verge
    for (const u of [0.72, 2.8, 4.9, 7.03, 9.15, 11.25])
      f.block(m, u - 0.14, 4.3, u + 0.14, 10.55 + Math.min(u, L - u) * 0.96, 0, 0.09, strip)
    if (!fine) return
    for (const u of [1.25, 3.25, 5.25, 7.25]) keller(m, f, u, 0.3, 0.75, 0.42, IRON, false)
    // panels of the old door, its fanlight behind bars
    const d = new Face(f.at(0, 0, -0.7), f.n)
    for (const s of [-1, 1])
      for (const z of [0.35, 1.15]) d.block(m, 9.9 + s * 0.42 - 0.3, z, 9.9 + s * 0.42 + 0.3, z + 0.62, 0, 0.035, P('#5a3529', 'wood'))
    d.panel(m, 9.15, 2.2, 10.65, 2.95, 0.02, P('#2f2b2a', 'metal'))
    for (let i = 0; i < 6; i++) d.block(m, 9.25 + i * 0.27, 2.2, 9.3 + i * 0.27, 2.95, 0.02, 0.05, P('#5a3529', 'wood'))
  },
})

/** Cream front with dark reveals over a ground floor of sandstone slabs: passage, shop, door, shop. Two wide dormers. Covers 61 and 62. */
export const h62 = haus({
  title: 'Aegidiistraße 62',
  sources: ['https://commons.wikimedia.org/wiki/File:Münster_Aegidiistr_IMG_0712.JPG, JWBE, 2010, public domain', MORINA],
  z: 57.7,
  a: [95.9, 162],
  b: [108.4, 177.1],
  c: [97.95, 183.2],
  d: [85.7, 169],
  eave: 10,
  ridge: 16.5,
  wall: P('#dfd9c6'),
  roof: P('#8d4f3c', 'roof-tile'),
  ends: { mat: 'brick', tint: '#6a4a42' },
  base: { paint: P('#a5967c', 'stone'), h: 3.9, proud: 0.05, front: true },
  rows: [
    ...[4.65, 7.65].map(z => ({
      z,
      h: 1.7,
      w: 1.02,
      at: [6.7, 9.1, 11.3, 13.7],
      deep: 0.24,
      frame: '#4d4741',
      rim: [P('#56504a'), 0.05, 0.02] as [Paint, number, number],
      sill: P('#5c5148', 'stone'),
    })),
    ...[4.4, 7.35].map(z => ({
      z,
      h: 2,
      w: 1.05,
      at: [2.4, 4.25, 16, 17.8],
      deep: 0.24,
      frame: '#4d4741',
      rim: [P('#56504a'), 0.05, 0.02] as [Paint, number, number],
      sill: P('#5c5148', 'stone'),
    })),
    { z: 0.8, h: 2.35, w: 3, at: [6.1], frame: '#3b3a39', room: 'shop', deep: 0.3, rim: [P('#4a4038', 'stone'), 0.1, 0.06] },
    { z: 0.55, h: 2.6, w: 5.2, at: [15.3], sashes: 2, frame: '#3b3a39', room: 'shop', deep: 0.3, rim: [P('#4a4038', 'stone'), 0.1, 0.06] },
    { z: 2.72, h: 0.45, w: 1.1, at: [10.1], frame: '#4d4741', deep: 0.3 },
  ],
  doors: [
    { u: 1.95, z: 0, w: 2.9, h: 3.1, deep: 7, reveal: P('#bdb3a0'), leaf: P('#4b4a48') },
    { u: 10.1, w: 1.1, h: 2.35, deep: 0.5, reveal: P('#8d7f68', 'stone'), leaf: P('#3a332e', 'wood') },
  ],
  dormers: [
    { u: 5.8, w: 4.3, d: 0.3, z0: 10.1, z1: 11.6, rise: 0.58, cheek: RED, lid: P('#8d4f3c', 'roof-tile'), win: spread(4, 1, 0.8) },
    { u: 14.6, w: 4.8, d: 0.3, z0: 10.1, z1: 11.6, rise: 0.58, cheek: RED, lid: P('#8d4f3c', 'roof-tile'), win: spread(4, 1.1, 0.85) },
  ],
  pipes: [0.1, 19.5],
  chimneys: [
    [9.5, 1, 0.9],
    [4, 0.9, 0.6],
  ],
  more(out, f, L, fine) {
    const m = out.m
    f.block(m, 0, 3.86, L, 4.02, 0, 0.12, P('#8a7558', 'stone'))
    if (!fine) return
    // open joints between the slabs
    const joint = P('#7f6b4b', 'stone'),
      free: [number, number][] = [
        [3.6, 4.4],
        [7.8, 9.4],
        [10.8, 12.5],
        [18.1, L - 0.05],
      ]
    for (const [u0, u1] of free) for (const z of [0.62, 1.25, 1.88, 2.51, 3.2]) f.block(m, u0, z, u1, z + 0.014, 0, 0.055, joint)
    f.block(m, 0.05, 3.2, L - 0.05, 3.214, 0, 0.055, joint)
    for (const u of [4, 8.6, 11.6, 18.8]) f.block(m, u, 0, u + 0.014, 3.2, 0, 0.055, joint)
    for (const z of [4.4, 7.35])
      for (const u of [2.4, 4.25, 16, 17.8]) rail(out, f, u - 0.55, u + 0.55, z + 0.06, z + 0.6, 0.09, IRON, 0.11)
    // stones that keep wheels off the corners of the passage
    for (const u of [0.42, 3.5]) f.block(m, u - 0.14, 0, u + 0.14, 0.55, 0, 0.22, P('#5f574d', 'stone'))
    letter(out, f, 'Stoff und Faden', 15.3, 3.55, 2.6, 0.34, '#4b4138', 0.09)
    f.block(m, 8.55, 2.55, 8.6, 3.35, 0.05, 0.75, P('#c9c6bd', 'paint'))
  },
})

/** Long white side in Breite Gasse on a pebble-dashed base, small red dormers. */
export const h17 = haus({
  title: 'Aegidiistraße 17',
  sources: [B01],
  z: 58.3,
  a: [123.8, 175.3],
  b: [141.9, 162.7],
  c: [145.85, 168.05],
  d: [128.4, 181],
  eave: 9.5,
  ridge: 13.95,
  wall: P('#e0ded8'),
  roof: P('#8f4f39', 'roof-tile'),
  base: { paint: P('#958d7e'), h: 1.1 },
  rows: [
    { z: 1.15, h: 1.65, w: 1.05, at: [2.4, 5.4, 8.2, 13.3, 16.4, 19.5], sill: SILL },
    { z: 2.5, h: 0.42, w: 1, at: [10.8], sill: SILL },
    ...[4.2, 7.1].map(z => ({ z, h: 1.7, w: 1.05, at: [2.4, 5.4, 8.2, 10.8, 13.3, 16.4, 19.5], sill: SILL })),
  ],
  doors: [{ u: 10.8, w: 1.02, h: 2.25, deep: 0.35, reveal: P('#d8d5cd'), leaf: P('#8d949a', 'paint') }],
  // gable to Aegidiistraße: three axes, two windows under the roof, a small shop window in pale tiles
  left: [
    ...[4.2, 7].map(z => ({ z, h: 1.45, w: 0.95, at: [1.2, 3.5, 5.7], sill: SILL, deep: 0.25, shut: [0, 0, 0.3] })),
    { z: 9.9, h: 1.3, w: 0.85, at: [2.7, 4.6], sill: SILL, deep: 0.25 },
    { z: 0.95, h: 1.6, w: 1.5, at: [5.3], frame: '#3f4246', room: 'shop', deep: 0.25 },
    { z: 0.25, h: 2.3, w: 1, at: [2.1], frame: '#3f4246', room: 'shop', deep: 0.3 },
  ],
  verges: { paint: P('#b5b3ab', 'stone'), left: 0.85 },
  dormers: [3.2, 8.3, 13.7, 19.1].map(u => ({
    u,
    w: 1.7,
    d: 0.6,
    z0: 10,
    z1: 11.6,
    rise: 0.25,
    cheek: RED,
    lid: P('#8f4f39', 'roof-tile'),
    win: spread(1, 0, 1.15),
  })),
  chimneys: [
    [21.6, 0.9, 1.4],
    [9, 0.8, 0.6],
  ],
  pipes: [21.9],
})

/** White front on a blue-grey base; the door and the window above it share one frame. */
export const h18 = haus({
  title: 'Aegidiistraße 18',
  sources: [B01],
  z: 58,
  a: [133.5, 160.6],
  b: [120, 169.9],
  c: [113.4, 161.8],
  d: [127.4, 152.1],
  eave: 9.9,
  ridge: 15.4,
  wall: P('#e2e1dd'),
  roof: P('#8d5039', 'roof-tile'),
  base: { paint: P('#7d8187'), h: 1.45, proud: 0.015 },
  rows: [
    ...[1.95, 4.65, 7.35].map(z => ({ z, h: 1.6, w: 0.95, at: [3.4, 6.4, 8.95, 14.4], sill: SILL })),
    { z: 2.95, h: 1.35, w: 0.95, at: [10.9], sill: SILL },
    { z: 6.1, h: 1.4, w: 0.95, at: [10.9], sill: SILL },
  ],
  doors: [{ u: 10.9, w: 1.15, h: 2.6, deep: 0.45, reveal: P('#cfcdc6'), leaf: WOOD }],
  // gable to Aegidiistraße: four axes with shutters, a travel agency in an ochre ground floor
  right: [
    { z: 4.75, h: 1.45, w: 0.95, at: [2.2, 4.3, 6.5, 8.6], sill: SILL, deep: 0.25, shut: [0.1, 0.9, 0.85, 1], blade: '#b9b5aa' },
    { z: 7.4, h: 1.45, w: 0.95, at: [2.2, 4.3, 6.5, 8.6], sill: SILL, deep: 0.25, shut: [0.9, 0.85, 0.2, 0], blade: '#b9b5aa' },
    { z: 10.3, h: 1.35, w: 0.85, at: [4.2, 6.3], sill: SILL, deep: 0.25 },
    { z: 0.85, h: 2.05, w: 3, at: [3.05], sashes: 2, room: 'shop', deep: 0.2 },
    { z: 0.85, h: 2.05, w: 2.5, at: [7.15], sashes: 2, room: 'shop', deep: 0.2 },
    { z: 0.2, h: 2.7, w: 0.95, at: [9], room: 'shop', deep: 0.2, low: 0.5 },
  ],
  verges: { paint: P('#dddbd2', 'stone'), right: 0.9 },
  more(out, _f, _L, fine) {
    const a = [120 - 133.5, 169.9 - 160.6],
      b = [113.4 - 133.5, 161.8 - 160.6],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      g = new Face([a[0], a[1], 0], [(b[1] - a[1]) / l, (a[0] - b[0]) / l, 0]),
      holes = [
        { u: 3.05, z: 0.85, w: 3, h: 2.05 },
        { u: 7.15, z: 0.85, w: 2.5, h: 2.05 },
        { u: 9, z: 0.2, w: 0.95, h: 2.7 },
      ]
    clad(out, g, 0, l, -0.9, 3.95, 0.04, P('#a98464'), holes)
    g.block(out.m, 0.05, 3.25, 9.75, 3.95, 0.04, 0.14, P('#2b3560', 'paint'))
    if (!fine) return
    g.block(out.m, 1.3, 3.05, 9.6, 3.2, 0.04, 0.28, P('#d9d6cc', 'paint'))
    letter(out, g, 'Fernweh Reisen', 3.4, 3.6, 3.4, 0.4, '#e9ebf0', 0.15)
    letter(out, g, 'Bahn · Bus · Schiff', 7.7, 3.6, 2.9, 0.26, '#e9ebf0', 0.15)
  },
  dormers: [
    {
      u: 8.2,
      w: 9.8,
      d: 0.2,
      z0: 9.9,
      z1: 12.05,
      rise: 0.55,
      cheek: P('#5a5d60', 'metal'),
      lid: P('#8d5039', 'roof-tile'),
      win: spread(7, 1.35, 1),
    },
  ],
  chimneys: [[4.6, 0.9, 0.9]],
  pipes: [0.12, 16.2],
})
