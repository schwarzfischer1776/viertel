// Scharnhorststraße 27 to 47 and the corner to Hoppendamm, the south side west of the crossing.
import { Part } from '../../../../../kit/landmark.ts'
import { DRIVE, inPlace } from './fronts.ts'
import { hoppendamm, no47 } from './sued-ecke.ts'
import { no33, no35, no39 } from './sued-mitte.ts'
import { no27, no29, no31 } from './sued-ost.ts'
import { no41, no43, no45 } from './sued-west.ts'

export default inPlace(
  'Scharnhorststraße 27–47',
  [108, 45],
  [DRIVE, 'https://www.mapillary.com/app/?sequenceKey=iU5gb2EvYa6mrPAdHkex4O (VIA_KK, CC BY-SA 4.0)'],
  fine => {
    const out = new Part()
    for (const h of [no27, no29, no31, no33, no35, no39, no41, no43, no45, no47, hoppendamm]) out.put(h(fine), [0, 0, 0])
    return out
  },
)
