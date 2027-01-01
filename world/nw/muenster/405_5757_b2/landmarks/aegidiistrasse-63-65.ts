// Aegidiistraße 63, 64 and 65, the west side between no. 62 and the corner at the north end: the new house with its white window boxes,
// the small brick house with the niche, and the two parts of 65.
//
// Outlines and ridges: survey; it takes the long dormer of 65 for the eaves. Windows, boxes, bands: pictures of Mapillary user "Morina",
// 10 August 2025 (CC BY-SA 4.0), cameras solved from six to seven house corners each, which they hit within one pixel, and the fronts
// straightened onto a metre grid; good to about 0.2 m, the axes of 63 to 0.4 m because its boxes stand out of the wall.
// ASSUMED: the yard sides, the colour of the roof of 63 away from its front, the names on the shops.
import type { Opening } from '../../../../../kit/classical.ts'
import { type Landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2 } from '../../../../../kit/mesh.ts'
import { Face, prism } from '../../../../../kit/shapes.ts'
import { fenster, sturz } from './fassade.ts'
import { haus } from './haus.ts'
import { ccw, evenly, local, rail, rim, volume } from './teile.ts'

const SEEN = ['Mapillary pictures 781663027657679, 1273778417624434 and their neighbours, Morina, 10 August 2025, CC BY-SA 4.0']
const P = (tint: string, mat: 'plaster' | 'paint' | 'stone' | 'metal' | 'roof-tile' | 'roof-slate' | 'brick' | 'wood' = 'paint') =>
  ({ mat, tint }) as Paint
const BOX = P('#e6e5e0'),
  WHITE = P('#dedcd4'),
  SAND = P('#bfae88', 'stone'),
  IRON = P('#3c3e40', 'metal'),
  SLATE = P('#4f5257', 'roof-slate'),
  ZINC = P('#85898b', 'metal')
/** Dark, purple and red bricks with pale joints. */
const DARK: Paint = { mat: 'brick', tint: '#4f3733' }
const turn = (f: Face) => ((Math.atan2(f.n[0], f.n[1]) * 180) / Math.PI + 360) % 360

/** Six axes of white boxes in two storeys and six more on the eaves; rough brickwork on the ground floor. */
const AXES = [0, 1, 2, 3, 4, 5].map(i => 3.7 + i * 3.87)
export const h63 = haus({
  title: 'Aegidiistraße 63',
  sources: SEEN,
  z: 58.08,
  a: [108.37, 177.11],
  b: [125, 197.58],
  c: [113.41, 203.29],
  d: [97.32, 183.48],
  eave: 9.9,
  ridge: 17.55,
  wall: DARK,
  roof: P('#96503a', 'roof-tile'),
  over: 0.12,
  metal: ZINC,
  rows: [
    ...[3.58, 6.63].map(z => ({
      z,
      h: 2.4,
      w: 2.7,
      at: AXES,
      sashes: 2,
      deep: 0.22,
      frame: '#c6c7c4',
      rim: [BOX, 0.12, 0.38] as [Paint, number, number],
      sill: null,
    })),
    {
      z: 0.35,
      h: 2.75,
      w: 4.3,
      at: [9.4],
      sashes: 3,
      deep: 0.3,
      frame: '#d9dad7',
      room: 'shop',
      rim: [BOX, 0.14, 0.12],
      sill: null,
    },
  ],
  doors: [
    { u: 2.7, w: 1.9, h: 2.75, deep: 0.9, reveal: BOX, leaf: P('#c9cbc8') },
    { u: 15.4, w: 2.8, h: 2.9, deep: 1.4, reveal: P('#77746f', 'plaster'), leaf: P('#55585a', 'metal') },
    {
      u: 23.2,
      w: 1.9,
      h: 2.65,
      deep: 1.1,
      reveal: P('#a9a7a1', 'plaster'),
      leaf: P('#4a4d50', 'metal'),
      glass: { frame: '#8c8f91', sashes: 2 },
    },
  ],
  pipes: [0.14, 26.2],
  more(out, f, L, fine) {
    const m = out.m
    // white boxes on the eaves, open to the street
    const glass = fenster(fine, { w: 2.5, h: 2.55, sashes: 2, reveal: BOX, deep: 0.02, frame: '#c6c7c4' })
    for (const u of AXES) {
      const [u0, u1, z0, z1] = [u - 1.47, u + 1.47, 10.05, 13.1]
      f.block(m, u0, z0, u1, z1, -3, fine ? -0.45 : 0.2, BOX)
      if (!fine) {
        const o = glass(u, z0 + 0.22)
        out.on(new Face(f.at(0, 0, 0.2), f.n), o.part, o.u, o.v)
        continue
      }
      for (const s of [-1, 1]) f.block(m, u + s * 1.36 - 0.11, z0, u + s * 1.36 + 0.11, z1, -0.45, 0.2, BOX)
      f.block(m, u - 1.25, z0, u + 1.25, z0 + 0.22, -0.45, 0.2, BOX)
      f.block(m, u - 1.25, z1 - 0.25, u + 1.25, z1, -0.45, 0.2, BOX)
      const o = glass(u, z0 + 0.22)
      out.on(new Face(f.at(0, 0, -0.43), f.n), o.part, o.u, o.v)
    }
    if (!fine) return
    f.block(m, 0, 9.72, L, 9.92, 0, 0.16, ZINC)
    // single bricks stand out of the ground floor, two courses apart
    for (const [u0, u1] of [
      [0.15, 1.5],
      [3.9, 6.95],
      [11.9, 13.8],
      [17, 22],
      [24.4, L - 0.1],
    ])
      for (let k = 0, z = 0.22; z < 3.1; z += 0.146, k++)
        for (let u = u0 + (k % 3) * 0.16; u + 0.22 < u1; u += 0.49) f.block(m, u, z, u + 0.22, z + 0.062, 0, 0.035, P('#432b29'))
    const c = f.at(9.4, 2.85, -0.2)
    out.signs.push({ text: 'Atelier 63', at: [c[0], c[1], c[2]], bearing: turn(f), w: 1.7, h: 0.3, kind: 'letters', fg: '#55585a' })
  },
})

/** Five windows with roller shutters over a stone shop front, four more and an arched niche above, a brick gable house on the eaves. */
export const h64 = haus({
  title: 'Aegidiistraße 64',
  sources: SEEN,
  z: 58.28,
  a: [125, 197.58],
  b: [130.73, 204.38],
  c: [117.63, 211.73],
  d: [111.73, 204.47],
  eave: 10,
  ridge: 17.2,
  wall: { mat: 'brick', tint: '#5e453b' },
  roof: P('#874533', 'roof-tile'),
  base: { paint: P('#9d9586', 'stone'), h: 3.25, proud: 0.05, front: true },
  rows: [
    { z: 4.1, h: 1.7, w: 1.1, at: [1.05, 2.55, 4.05, 5.55, 7.05], shut: [1, 1, 0, 0.45, 1], proudBox: true, blade: '#9b978c', sill: WHITE },
    { z: 7.2, h: 1.6, w: 1.1, at: [1.35, 2.85, 5.85, 7.3], shut: [0.88, 0.9, 1, 1], proudBox: true, blade: '#9b978c', sill: WHITE },
    { z: 6.95, h: 1.75, w: 0.48, at: [4.4], arch: 0.24, rim: [SAND, 0.14, 0.06], sill: SAND, frame: '#4d4a44', room: 'dark', deep: 0.25 },
    { z: 0.85, h: 1.75, w: 1.9, at: [1.25], frame: '#4a4742', room: 'shop', deep: 0.3 },
    { z: 0.85, h: 1.75, w: 2, at: [6.1], frame: '#4a4742', room: 'shop', deep: 0.3, sashes: 2 },
  ],
  doors: [{ u: 3.65, w: 1.05, h: 2.5, deep: 0.9, reveal: P('#8d8576', 'stone'), leaf: P('#3b2f28', 'wood') }],
  risers: [[3.35, 8.25]],
  dormers: [{ u: 2.4, w: 1.5, d: 0.35, z0: 10.1, z1: 12.05, rise: 0.25, cheek: SLATE, lid: SLATE, win: [[0, 0.95]], h: 1.35 }],
  pipes: [0.12],
  more(out, f, L, fine) {
    const m = out.m,
      [u0, u1, z1, back] = [3.35, 8.25, 12.1, -2.8],
      brick: Paint = { mat: 'brick', tint: '#6b4338' },
      small = fenster(fine, { w: 0.78, h: 1.4, reveal: brick, sill: WHITE, lintel: true }),
      list = [small(4.65, 10.25), small(6.5, 10.25)]
    m.face([f.at(u0, 9.9), f.at(u1, 9.9), f.at(u1, z1), f.at(u0, z1)], brick, fine ? list.map(o => o.ring(f, o.u, o.v)) : [])
    for (const o of list) out.on(f, o.part, o.u, o.v)
    m.face([f.at(u0, 9.9, back), f.at(u0, 9.9), f.at(u0, z1), f.at(u0, z1, back)], SLATE)
    m.face([f.at(u1, 9.9), f.at(u1, 9.9, back), f.at(u1, z1, back), f.at(u1, z1)], SLATE)
    f.block(m, u0 - 0.15, z1, u1 + 0.15, z1 + 0.5, back, 0.3, SLATE)
    f.block(m, u0 - 0.2, z1 + 0.5, u1 + 0.2, z1 + 0.62, back - 0.2, 0.42, IRON)
    if (!fine) return
    // stone course, awning, sign
    f.block(m, 0, 3.25, L, 3.45, 0, 0.12, P('#a89f8e', 'stone'))
    m.face([f.at(2.5, 3.0, 0.55), f.at(7.9, 3.0, 0.55), f.at(7.9, 3.24, 0.06), f.at(2.5, 3.24, 0.06)], P('#96405f'))
    m.face([f.at(2.5, 3.22, 0.05), f.at(7.9, 3.22, 0.05), f.at(7.9, 2.98, 0.54), f.at(2.5, 2.98, 0.54)], P('#8a3357'))
    f.block(m, 2.5, 2.9, 7.9, 3.0, 0.5, 0.56, P('#8a3357'))
    for (const u of [1.05, 2.55, 4.05, 5.55, 7.05]) rail(out, f, u - 0.56, u + 0.56, 4.14, 4.5, 0.1, IRON, 0.09)
    const c = f.at(1.05, 2.82, 0.08)
    out.signs.push({ text: 'Goldschmiede', at: [c[0], c[1], c[2]], bearing: turn(f), w: 1.5, h: 0.24, kind: 'letters', fg: '#4a3f30' })
  },
})

/** The older half of 65: three axes, and a strip of slate with three windows on the eaves. */
export const h65 = haus({
  title: 'Aegidiistraße 65',
  sources: SEEN,
  z: 58.47,
  a: [130.73, 204.38],
  b: [136.59, 211.53],
  c: [127.13, 219.28],
  d: [119.9, 210.46],
  eave: 9.45,
  ridge: 16.45,
  wall: { mat: 'brick', tint: '#5d3c36' },
  roof: P('#66605a', 'roof-tile'),
  rows: [
    { z: 0.85, h: 1.45, w: 1.1, at: [1.7, 4.2, 6.7], shut: [0.8, 1, 0], lintel: true, sill: WHITE },
    { z: 4.15, h: 1.4, w: 1.1, at: [1.7, 4.2, 6.7], shut: [0, 0.3, 0], lintel: true, sill: WHITE },
    { z: 7, h: 1.4, w: 1.1, at: [1.7, 4.2, 6.7], shut: [0, 0, 0.5], lintel: true, sill: WHITE },
  ],
  doors: [{ u: 8.35, w: 1, h: 2.3, deep: 0.35, reveal: P('#5d3c36', 'brick'), leaf: P('#4a3a2e', 'wood'), around: P('#b9b2a4', 'stone') }],
  dormers: [
    {
      u: 4.4,
      w: 7.4,
      d: 0.3,
      z0: 9.6,
      z1: 11.5,
      rise: 0.25,
      cheek: SLATE,
      lid: SLATE,
      win: [-2.6, -0.9, 0.9, 2.6].map(u => [u, 1.1]),
      h: 1.15,
    },
  ],
  pipes: [0.14, 9.05],
  more(out, f, L, fine) {
    if (!fine) return
    for (const u of [1.7, 4.2, 6.7]) sturz(out.m, f, u - 0.6, u + 0.6, 0.35, 0.2)
  },
})

/** The sixties half: five storeys of ribbon windows between white posts, brick panels under white sills, a flat roof. */
const AT: V2 = [136.59, 211.53]
export const h65b: Landmark = {
  title: 'Aegidiistraße 65, flat part',
  sources: ['Geobasis NRW: LoD2 (outline), DOM (heights) and DOP, dl-de/zero-2-0', ...SEEN],
  at: [AT[0], AT[1]],
  bearing: 180,
  z: 58.47,
  build({ fine }) {
    const out = new Part(),
      m = out.m,
      H = 14.85,
      BRICK: Paint = { mat: 'brick', tint: '#5f3e37' },
      ring = local(
        [
          [136.59, 211.53],
          [143.43, 219.88],
          [128, 232.59],
          [120.53, 223.53],
          [125.61, 219.36],
          [126.18, 220.06],
        ],
        AT,
      ),
      win = fenster(fine, { w: 1.45, h: 1.35, reveal: WHITE, deep: 0.1 }),
      rows = [1.25, 4.05, 6.85, 9.65, 12.45],
      bays = [0.3, 3.75, 7.2, 10.65]
    volume(out, ring, -0.9, H, BRICK, P('#7f7b74', 'stone'), fine, (i, l) => {
      const list: Opening[] = []
      if (i === 0) for (const z of rows) for (const b of bays.slice(0, 3)) for (const u of [0.93, 2.5]) list.push(win(b + u, z))
      else if (i === 1) for (const z of rows) for (const u of evenly(l, 3.2, 2)) list.push(win(u, z))
      else if (i === 2) for (const z of rows) for (const u of evenly(l, 3, 1.8)) list.push(win(u, z))
      return list
    })
    rim(out, ring, H, 0.45, P('#cfcdc6'))
    for (const i of [0, 1, 2]) {
      const [a, b] = [ring[i], ring[i + 1]],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]),
        f = new Face([a[0], a[1], 0], [(b[1] - a[1]) / l, (a[0] - b[0]) / l, 0])
      f.block(m, 0, H - 0.55, l, H + 0.45, 0, 0.1, WHITE)
      if (i === 0) {
        for (const u of bays) f.block(m, u - 0.17, 0, u + 0.17, H - 0.55, 0, 0.16, WHITE)
        for (const z of rows) for (const b of bays.slice(0, 3)) f.block(m, b + 0.17, z - 0.22, b + 3.28, z, 0, 0.07, WHITE)
      } else if (fine) for (const z of rows) f.block(m, 0.9, z - 0.16, l - 0.9, z, 0, 0.06, WHITE)
    }
    prism(out.hit, ccw(ring), -0.9, H)
    return out
  },
}
