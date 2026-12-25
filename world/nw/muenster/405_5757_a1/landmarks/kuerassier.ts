// Memorial of the cuirassiers on the Kanonengraben. Only its plain stone body is built: two stacked blocks with copper edges on a
// stepped base. The bronze reliefs and the trophy are by Bernhard Graf von Plettenberg (1903–1987) and stay out (spec/RULES.md),
// so their fields are left as blank stone.
import { band } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face } from '../../../../../kit/shapes.ts'

const STONE: Paint = { mat: 'dressed', tint: '#c3c2b6' },
  FIELD: Paint = { mat: 'dressed', tint: '#a9a89d' },
  COPPER: Paint = { mat: 'copper', tint: '#5b7a6a' }
/** Block whose walls lean in a little: half sizes below and above. */
function taper(m: Mesh, w0: number, d0: number, w1: number, d1: number, z0: number, z1: number, p: Paint) {
  const a: V2[] = [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ],
    lo = a.map(q => [q[0] * w0, q[1] * d0, z0] as V3),
    hi = a.map(q => [q[0] * w1, q[1] * d1, z1] as V3)
  for (let i = 0; i < 4; i++) m.face([lo[i], lo[(i + 1) % 4], hi[(i + 1) % 4], hi[i]], p)
  m.face(hi, p)
}
export default landmark({
  title: 'Cuirassier memorial (stone body)',
  sources: [
    'https://commons.wikimedia.org/wiki/File:Münster,_Am_Kanonengraben,_Kriegerdenkmal_--_2017_--_9429.jpg (Dietmar Rabich, CC BY-SA 4.0): proportions',
    'https://commons.wikimedia.org/wiki/File:Monument_to_the_fallen_in_the_war_-_Münster_-_001.jpg (Roland Geider, public domain): stepped base',
  ],
  at: [170.06, 151.75],
  bearing: 285,
  build({ fine }) {
    const p = new Part(),
      m = p.m
    box(m, [0, 0, -1], 5.4, 2.7, 1.15, 0, STONE)
    box(m, [0, 0, 0.15], 5, 2.3, 0.2, 0, STONE)
    taper(m, 2.35, 0.98, 2.28, 0.92, 0.35, 2.95, STONE)
    taper(m, 2.34, 0.98, 2.34, 0.98, 2.95, 3, COPPER)
    taper(m, 1.5, 0.72, 1.45, 0.68, 3, 4.05, STONE)
    taper(m, 1.51, 0.74, 1.51, 0.74, 4.05, 4.1, COPPER)
    if (fine)
      for (const [y, n] of [
        [-0.965, -1],
        [0.965, 1],
      ] as const) {
        const f = new Face([0, y, 0], [0, n, 0])
        for (const [u, w, z1] of [
          [-1.55, 1.05, 2.45],
          [-0.15, 1.2, 2.75],
          [1.4, 1.35, 2.5],
        ] as const) {
          f.panel(m, u - w / 2, 0.62, u + w / 2, z1, 0.012, FIELD)
          band(m, new Face(f.at(u, 0.62), f.n), w, z1 - 0.62, 0, 0.05, 0.035, STONE)
        }
      }
    box(p.hit, [0, 0, -0.4], 5.2, 2.5, 3.4, 0)
    return p
  },
})
