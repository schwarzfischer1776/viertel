// Aegidiistraße 16. The survey has it as a flat block of 9 m; the official surface model shows an ordinary house between its
// neighbours: eaves 11.8 m above the street, ridge 16.5 m, 6.6 m behind the front.
// Axes, balconies and ground floor: Mapillary picture n+6 of 2025 (Morina), its front straightened onto a metre grid, good to about
// 0.3 m; the balconies stand out of that plane and were measured back along the camera's rays (3.3 m long, 0.9 m deep); the third from n0. Colour: also photo a14. ASSUMED: the top row behind the third balcony, the yard side.
import type { Paint } from '../../../../../kit/mesh.ts'
import { haus } from './haus.ts'
import { letter, rail } from './teile.ts'

const SILL: Paint = { mat: 'stone', tint: '#7d8296' },
  BASE: Paint = { mat: 'plaster', tint: '#55575b' },
  STEEL: Paint = { mat: 'metal', tint: '#3b3e42' },
  MESH: Paint = { mat: 'metal', tint: '#565a5e' },
  GLASS = { frame: '#f0f0ee', deep: 0.18 }
export default haus({
  title: 'Aegidiistraße 16',
  sources: [
    'https://commons.wikimedia.org/wiki/File:Aegidiistraße_14,_1,_Mitte,_Münster.jpg, GeorgDerReisende, CC BY-SA 4.0',
    'Mapillary picture 781663027657679 and its neighbours, Morina, 10 August 2025, CC BY-SA 4.0',
  ],
  z: 58.3,
  // the first two corners are those of no. 14, so that no slit stays open between the houses
  a: [135.8, 189.9],
  b: [128.4, 181],
  c: [140, 172.3],
  d: [144.6, 182.9],
  eave: 11.8,
  ridge: 16.5,
  wall: { mat: 'plaster', tint: '#868ea0' },
  roof: { mat: 'roof-tile', tint: '#8a4733' },
  ends: { mat: 'brick', tint: '#7a4a3c' },
  base: { paint: BASE, h: 3.5 },
  rows: [
    ...[3.9, 6.65, 9.4].flatMap((z, i) => [
      { z, h: i > 1 ? 2.1 : 2.25, w: 1.75, at: [2.2], sashes: 3, ...GLASS, sill: SILL },
      { z, h: i > 1 ? 2.1 : 2.25, w: 1.95, at: [5.95], sashes: 2, ...GLASS },
      { z, h: i > 1 ? 2.1 : 2.15, w: 1.4, at: [9.55], sashes: 2, ...GLASS, sill: SILL },
    ]),
    { z: 0.15, h: 2.75, w: 1.35, at: [2.2], sashes: 2, frame: '#8a8d90', room: 'shop', deep: 0.3 },
    { z: 0.15, h: 2.75, w: 0.65, at: [3.75], frame: '#8a8d90', room: 'shop', deep: 0.3 },
    { z: 1.15, h: 1.75, w: 1.85, at: [6.2], frame: '#8a8d90', room: 'shop', deep: 0.3 },
    { z: 0.15, h: 2.85, w: 2.75, at: [9.2], sashes: 5, frame: '#8a8d90', room: 'shop', deep: 0.35, fw: 0.05 },
  ],
  pipes: [11.4],
  more(out, f, L, fine) {
    const m = out.m,
      [B0, B1] = [3.9, 7.2]
    // three balconies on steel arms, mesh in their fronts
    for (const z of [3.8, 6.55, 9.3]) {
      f.block(m, B0, z - 0.14, B1, z, 0, 0.95, STEEL)
      f.block(m, B0 + 0.02, z + 0.08, B1 - 0.02, z + 0.92, 0.88, 0.91, MESH)
      for (const u of [B0 + 0.02, B1 - 0.05]) f.block(m, u, z + 0.08, u + 0.03, z + 0.92, 0.05, 0.9, MESH)
      if (!fine) continue
      rail(out, f, B0, B1, z + 0.06, z + 1, 0.95, STEEL, 1.1)
      for (const u of [B0 + 0.3, B1 - 0.36]) f.block(m, u, z - 0.26, u + 0.06, z - 0.14, 0, 0.9, STEEL)
    }
    f.block(m, 4.35, 1, 5.05, 2.85, 0.03, 0.07, STEEL)
    if (!fine) return
    // French windows without a balcony: a low steel panel
    for (const z of [3.9, 6.65, 9.4])
      for (const [u, w] of [
        [2.2, 0.36],
        [9.55, 0.6],
      ])
        f.block(m, u - w, z + 0.05, u + w, z + 0.95, 0.02, 0.05, MESH)
    f.block(m, 5.25, 0.2, 7.15, 1.1, 0.03, 0.05, { mat: 'paint', tint: '#c6c9cb' })
    f.block(m, 0, 3.05, L, 3.45, 0.03, 0.08, BASE)
    letter(out, f, 'Café Morgenrot', 9.2, 3.25, 2.1, 0.28, '#c85a50', 0.1)
    // flowers on the second balcony
    for (const [u, t] of [
      [4.7, '#b04a63'],
      [6.3, '#c27a35'],
    ] as const) {
      f.block(m, u - 0.55, 7.3, u + 0.55, 7.49, 0.95, 1.15, { mat: 'paint', tint: '#a33f55' })
      for (let i = 0; i < 9; i++) {
        const x = u - 0.5 + i * 0.12,
          k = (i * 7) % 5
        f.block(m, x, 7.47, x + 0.12, 7.61 + k * 0.035, 0.97 + (i % 3) * 0.04, 1.07 + (i % 3) * 0.04, {
          mat: 'foliage',
          tint: i % 2 ? t : '#4d6b34',
        })
      }
    }
  },
})
