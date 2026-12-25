// The dormers of the English department: white windows under low hipped caps. They stand in
// a row over the axes on Johannisstraße; positions are taken from the aerial picture.
import { front as wallFront, stoneWindow } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V3 } from '../../../../../kit/mesh.ts'
import { box } from '../../../../../kit/shapes.ts'

const white: Paint = { mat: 'paint', tint: '#dcd9cf' },
  tile: Paint = { mat: 'roof-tile', tint: '#8e3d20' }
const rows: [number, number, number, number, number, number, number][] = [
  // first and last axis, number, direction the row looks to, height of the sill
  [122.1, 108.35, 151.8, 104.85, 10, 186.7, 67.75],
  [110.35, 130.2, 115.57, 114.2, 6, 250.2, 67.75],
  [137.6, 116.7, 153.4, 114.85, 6, 6.7, 67.75],
]
export default landmark({
  title: 'Englisches Seminar, dormers',
  sources: [
    'DOP NRW',
    'https://commons.wikimedia.org/wiki/File:Bushaltestelle_Aegidiimarkt-LWL-Museum,_2,_Mitte,_Münster.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster,_Turm_der_ehemaligen_Sternwarte_--_2020_--_8338.jpg',
  ],
  at: [0, 0],
  bearing: 180,
  z: 56,
  build({ fine }) {
    const out = new Part(),
      one = new Part(),
      m = one.m,
      f = wallFront()
    one.on(
      f,
      stoneWindow(
        {
          w: 1.3,
          h: 0.98,
          sashes: 3,
          bars: [1, 2],
          transom: 0,
          frame: '#f1efe6',
          trim: white,
          surround: 0.12,
          proud: 0.03,
          deep: 0.05,
          sill: 0,
        },
        fine,
      ),
      0,
      0.12,
      0.02,
    )
    // cheeks and a frame around the window; the window itself stays open
    box(m, [0, 1.55, -0.35], 1.7, 2.8, 1.6, 0, white)
    const w = 0.85,
      E = 1.25,
      T = 1.85,
      p = (x: number, y: number, z: number): V3 => [x, y, z]
    for (const s of [-1, 1]) box(m, [s * 0.77, 0.08, -0.35], 0.17, 0.16, 1.6, 0, white)
    box(m, [0, 0.08, -0.35], 1.4, 0.16, 0.46, 0, white)
    box(m, [0, 0.08, 1.14], 1.4, 0.16, 0.11, 0, white, true)
    // level eave all round, hip to the front
    m.face([p(-w - 0.2, -0.24, E), p(w + 0.2, -0.24, E), p(0, 0.75, T)], tile)
    m.face([p(w + 0.2, -0.24, E), p(w + 0.2, 2.9, E), p(0, 3.4, T), p(0, 0.75, T)], tile)
    m.face([p(-w - 0.2, 2.9, E), p(-w - 0.2, -0.24, E), p(0, 0.75, T), p(0, 3.4, T)], tile)
    box(m, [0, 1.3, E - 0.07], 2 * w + 0.36, 3.04, 0.07, 0, white, true)
    for (const [x, y, X, Y, n, bearing, z] of rows)
      for (let i = 0; i < n; i++) {
        const t = i / (n - 1)
        out.put(one, [x + (X - x) * t, y + (Y - y) * t, z - 56], Math.PI - (bearing * Math.PI) / 180)
      }
    return out
  },
})
