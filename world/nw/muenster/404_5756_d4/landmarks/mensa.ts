// Mensa am Aasee, Bismarckallee 11: a low white wing with a roof terrace between two boxes of glass, behind it the old hall under its red
// hipped roof, and at the back halls, offices, the kitchen, the Agora and the flat house no. 11b.
//
// MEASURED: see the four parts. Everything stands on one grid (mensa-glas.ts): s along the lake front, t into the block.
import { Part } from '../../../../../kit/landmark.ts'
import { DRIVE, inPlace } from './fronts.ts'
import { foyer, western } from './mensa-glas.ts'
import { hall, rear } from './mensa-rear.ts'
import { roof } from './mensa-roof.ts'
import { wing } from './mensa-wing.ts'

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
    return out
  },
)
