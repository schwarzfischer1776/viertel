// The street between the houses and the station: its surface (fahrbahn.ts) and what stands on it that the kit has no piece for (stadt.ts, bus.ts).
// Places come from the aerial picture, where every thing throws a long shadow from its foot, and from photos taken out of cars and bicycles.
import { landmark, Part, type Context } from '../../../../../kit/landmark.ts'
import { facing } from '../../../../../kit/shapes.ts'
import { bus } from './bus.ts'
import { age, E, kerbs, lay, marks, run, skin, W, walk } from './fahrbahn.ts'
import { hedge } from './hecke.ts'
import * as stadt from './stadt.ts'

const Z = 59.1,
  AT: [number, number] = [140, 125]
/** Parked by recipe.json, where the same centimetres decide on their colour: place, bearing, height of the roof. */
export const TAXIS: readonly (readonly [number, number, number, number])[] = [
  [158.09, 42.11, 11, 1.48],
  [159.09, 48.09, 11, 1.43],
  [160.43, 53.91, 11, 1.48],
  [161.51, 60.02, 12, 1.43],
  [163.01, 66.48, 12, 1.48],
  [152.44, 40.37, 191, 1.48],
  [153.72, 46.27, 191, 1.48],
  [156.5, 60.53, 191, 1.43],
  [158.88, 67.91, 195, 1.43],
  [162.42, 72.64, 205, 1.43],
  [167.01, 83.19, 190, 1.48],
]
type Line = typeof W
/** The hedges on the strips, after the survey and, where it has none, after the aerial picture. recipe.json takes the kit's own away and
 *  lays bare earth under these. */
export const HEDGES: readonly (readonly (readonly [number, number])[])[] = [
  run(W, 4.5, 81, 106.5, 6),
  run(W, 4.5, 111.5, 135.5, 6),
  run(W, 3.6, 17, 56, 6),
  [
    [139.32, 97.08],
    [134.52, 90.79],
    [129.71, 84.5],
    [125.15, 78.72],
    [118.68, 70.81],
  ],
  [
    [148.95, 143.45],
    [145.94, 136.44],
    [141.43, 125.92],
  ],
  [
    [157.26, 171.63],
    [161.2, 190.89],
    [171.44, 240.95],
  ],
  [
    [154.01, 159.23],
    [152.88, 155.55],
  ],
]
/** Compass bearing of a line at `t`. */
const along = (L: Line, t: number) => {
  const [a, b] = [L(t - 1, 0), L(t + 1, 0)]
  return (Math.atan2(b[0] - a[0], b[1] - a[1]) * 180) / Math.PI
}

function build({ fine }: Context): Part {
  const out = new Part(),
    m = out.m
  if (fine) {
    skin(m)
    marks(m)
    age(m)
    kerbs(m)
  }
  /** Stands a piece on the pavement, or on the asphalt, its front turned `turn` degrees from the direction of the line. */
  const stand = (p: Part, L: Line, t: number, d: number, turn = 180, floor = walk) => {
      const [x, y] = L(t, d)
      out.put(p, [x, y, floor(x, y)], facing(along(L, t) + turn))
    },
    at = (p: Part, x: number, y: number, bearing: number, floor = walk) => out.put(p, [x, y, floor(x, y)], facing(bearing))
  // ---- buses at their stops
  stand(bus({ long: true, to: '9 Hiltrup' }, fine), E, 233, 8.55, 0, lay)
  stand(bus({ to: '22 Gievenbeck' }, fine), E, 106, 9.55, 0, lay)
  stand(bus({ to: '11 Gievenbeck' }, fine), W, 212, -1.72, 180, lay)
  stand(bus({ long: true, to: '5 Nienberge' }, fine), W, 95, -2, 180, lay)
  // ---- light
  for (const t of [84, 105.5, 127, 176, 197.5, 219, 240.4, 261.9, 282]) stand(stadt.light(fine), W, t, 4.7)
  for (const [L, t, d] of [
    [W, 92, 4.6],
    [W, 38, 4],
    [W, 178, -3.9],
    [W, 231, -3.9],
    [W, 273, -3.9],
    [E, 165.5, 12.2],
    [E, 221, 10.8],
    [E, 262, 10.5],
    [E, 84, 11.9],
  ] as const)
    stand(stadt.mast(11.8, fine), L, t, d)
  // Achtermannstraße: where the survey has its lamps
  for (const [x, y] of [
    [94.5, 223],
    [87.9, 190.8],
    [27.5, 87.5],
    [45.9, 118.3],
    [18.1, 71.7],
    [9.5, 57.3],
  ])
    at(stadt.hat(fine), x, y, 0)
  // ---- green
  HEDGES.forEach((l, i) => hedge(out, l as [number, number][], fine, `strip ${i}`))
  const done = () => new Part().put(out, [-AT[0], -AT[1], -Z])
  // from afar nobody sees what is lower than a bus
  if (!fine) return done()
  // ---- shelters and the columns beside them
  const go = (a: string, b: string, c: string) =>
    [
      [a, 'Zentrum', '2'],
      [b, 'Coerde', '5'],
      [c, 'Aaseestadt', '7'],
      ['15', 'Roxel', '11'],
      ['33', 'Hiltrup', '14'],
    ] as const
  stand(stadt.shelter(12.3, 'C2', fine), W, 75.7, -5.5, 90)
  stand(stadt.shelter(14, 'C1', fine), W, 106, -6.7, 90)
  stand(stadt.stele('C2', go('1', '5', '9'), fine), W, 67.2, -4.9)
  stand(stadt.stele('C1', go('2', '10', '14'), fine), W, 96.6, -4.8)
  stand(stadt.shelter(10.5, 'B1', fine), E, 180.8, 13.3, -90)
  stand(stadt.shelter(14, 'B2', fine), E, 208.7, 12.7, -90)
  stand(stadt.shelter(10.5, 'B3', fine), E, 232.2, 13.5, -90)
  stand(stadt.stele('B1', go('6', '8', '12'), fine), E, 188, 11.6, 0)
  stand(stadt.stele('B2', go('4', '17', '22'), fine), E, 217.8, 11.5, 0)
  stand(stadt.stele('B3', go('9', '11', '16'), fine), E, 239.6, 11.4, 0)
  stand(stadt.shelter(10.5, 'A1', fine), E, 95.5, 15.4, -90)
  stand(stadt.shelter(8.7, 'A2', fine), E, 120.5, 14.8, -90)
  stand(stadt.stele('A1', go('3', '7', '13'), fine), E, 103, 12.3, 0)
  // ---- signals: whoever comes from the south
  at(stadt.bow(3.9, 'red', 'walk', fine), 145.4, 107.6, 203)
  // for those who walk to the trains
  at(stadt.signal({ a: 'stop', low: true }, fine), 148.85, 115.5, 292)
  at(stadt.signal({ a: 'stop', b: 'red', sign: 'walk', low: true }, fine), 154.7, 104.2, 292)
  at(stadt.signal({ a: 'stop', sign: 'walk', low: true }, fine), 157.8, 111.6, 292)
  at(stadt.signal({ a: 'stop', low: true }, fine), 135.6, 111.6, 112)
  at(stadt.signal({ a: 'stop', low: true }, fine), 139.2, 121.3, 112)
  stand(stadt.bow(6.2, 'green', 'child', fine), E, 53, 5.7)
  stand(stadt.signal({ a: 'green' }, fine), E, 53, -6.3)
  // from the north, on the side of the houses
  stand(stadt.signal({ a: 'green', b: 'stop' }, fine), W, 158.2, 2.7, 0)
  stand(stadt.signal({ a: 'green' }, fine), W, 158.2, -3.3, 0)
  stand(stadt.signal({ a: 'green', b: 'stop' }, fine), W, 73, 3.7, 0)
  stand(stadt.signal({ a: 'green' }, fine), W, 73, -4.2, 0)
  // from the east
  at(stadt.signal({ a: 'red' }, fine), 119.6, 43.3, 128)
  at(stadt.signal({ a: 'red' }, fine), 112.9, 34.4, 128)
  // ---- signs
  stand(stadt.nose(fine), E, 94.6, 3.25)
  stand(stadt.noStop('Busse frei', fine), E, 86.5, -6.3)
  stand(stadt.noStop('Mo–Sa', fine), W, 193.6, 4.4, 0)
  stand(
    stadt.boards(
      [
        ['↑', 'P Engelenschanze'],
        ['↑', 'P Bremer Platz'],
        ['←', 'Altstadt'],
      ],
      fine,
    ),
    W,
    201,
    4.8,
  )
  stand(
    stadt.boards(
      [
        ['↑', 'P Theater'],
        ['↑', 'P Altstadt'],
        ['↑', 'P Aegidii'],
        ['←', 'P Stubengasse'],
        ['↑', 'Hafen'],
        ['→', 'Mauritz'],
      ],
      fine,
    ),
    W,
    226.5,
    4.7,
  )
  // ---- railings on the red islands
  for (const [L, t, d, l, turn] of [
    [E, 81.5, -5.75, 3.6, 90],
    [E, 77, -5.75, 3.6, 90],
    [W, 78.6, 3.6, 3, 90],
    [W, 66.8, 3.5, 2.4, 90],
  ] as const)
    stand(stadt.rail(l, fine), L, t, d, turn)
  // ---- in front of the station: cones and drums keep cars away from the people
  for (const [x, y] of [
    [163.3, 120.5],
    [162, 118.8],
    [160.8, 115.3],
    [160.1, 113],
    [159.3, 110.5],
    [158.6, 108.7],
    [157.9, 106.4],
    [157.2, 104.3],
    [156.5, 102],
    [156, 100],
    [158, 99.7],
    [160.4, 99.3],
  ])
    at(stadt.cone(fine), x, y, 180 + x * 40)
  for (const [x, y] of [
    [164.2, 123],
    [165, 124.7],
    [166, 126.5],
    [155.5, 96.4],
    [157.3, 95.6],
  ])
    at(stadt.drum(fine), x, y, x * 77)
  // ---- bins and plans
  for (const [L, t, d, turn] of [
    [W, 69, -4.5, 90],
    [W, 91, -4.5, 90],
    [W, 250, -4.3, 90],
    [E, 190.4, 11.8, -90],
    [E, 220.6, 11.6, -90],
    [E, 105.2, 12.6, -90],
  ] as const)
    stand(stadt.bin(fine), L, t, d, turn)
  for (const [L, t, d] of [
    [W, 161.5, -4],
    [W, 224, -4.6],
    [W, 117, -4.8],
  ] as const)
    stand(stadt.press(fine), L, t, d, 90)
  stand(stadt.townPlan(fine), W, 176, -5.2, 90)
  at(stadt.townPlan(fine), 167.4, 130.2, 282)
  at(stadt.townPlan(fine), 168.2, 133, 282)
  stand(stadt.townPlan(fine), W, 244, -5.3, 90)
  for (const [x, y, b, h] of TAXIS) at(stadt.taxi(h), x, y, b, (a, c) => lay(a, c) - 0.024)
  return done()
}

export default landmark({
  title: 'Bahnhofstraße and Berliner Platz',
  sources: [
    'Aerial picture 2025 and terrain, Geobasis NRW (dl-de/zero-2-0)',
    'Street photos by Morina (March 2026), descilla (January 2025) and changchun1 (September 2022), Mapillary, CC BY-SA 4.0',
  ],
  at: AT,
  bearing: 180,
  z: Z,
  build,
})
