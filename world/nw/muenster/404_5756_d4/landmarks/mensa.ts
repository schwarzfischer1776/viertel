// Mensa am Aasee, Bismarckallee 11: a low white wing with a roof terrace between two boxes of glass, behind it the old hall under its red
// hipped roof, and at the back halls, offices, the kitchen, the Agora and the flat house no. 11b.
//
// MEASURED: see the four parts. Everything stands on one grid (mensa-glas.ts): s along the lake front, t into the block.
import { Part } from '../../../../../kit/landmark.ts'
import { DRIVE, inPlace } from './fronts.ts'
import { foyer, P, western } from './mensa-glas.ts'
import { hall, rear } from './mensa-rear.ts'
import { roof } from './mensa-roof.ts'
import { wing } from './mensa-wing.ts'
import { seats, sunshade } from './street-things.ts'

/** What stands on the roof terrace: the places of the parasols and tables as the aerial picture has them, 63 m above sea level. */
function furniture(out: Part) {
  const shade = sunshade(5, '#75606a')
  out.put(shade, [194.8, 229.8, 63], 0.72)
  out.put(shade, [215, 246.6, 63], 0.72)
  for (const [i, [s, t, n]] of [[2.2, 1.5, 4], [5.6, 1.3, 3], [8.2, 3, 4], [10.4, 1.3, 2], [12.9, 1.5, 4], [14.8, 3.2, 4], [17, 1.3, 3], [19.6, 1.4, 4], [21.3, 3.2, 3], [23.6, 1.2, 2], [26, 1.5, 4], [28.6, 3.1, 4], [30.4, 1.3, 4], [33.2, 3, 3]].entries()) out.put(seats(n, i), [...P(s, t), 63], i * 0.7) // prettier-ignore
}

export default inPlace(
  'Mensa am Aasee',
  [214, 212],
  [DRIVE, 'https://www.mapillary.com/app/?sequenceKey=j7JZhHskGWFDOmvd0pR6Tr (VIA_KK, CC BY-SA 4.0)'],
  fine => {
    const out = new Part()
    foyer(out, fine)
    western(out, fine)
    wing(out, fine)
    roof(out, fine)
    hall(out, fine)
    rear(out, fine)
    if (fine) furniture(out)
    return out
  },
)
