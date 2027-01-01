// Scharnhorststraße 28 to 38a, the north side west of the drive.
import { Part } from '../../../../../kit/landmark.ts'
import { DRIVE, inPlace } from './fronts.ts'
import { no28, no30, no32, no34, no36, no38, no38a } from './nord.ts'
import { skyline } from './nord-dach.ts'

export default inPlace(
  'Scharnhorststraße 28–38a',
  [85, 58],
  [DRIVE, 'https://www.mapillary.com/app/?sequenceKey=iU5gb2EvYa6mrPAdHkex4O (VIA_KK, CC BY-SA 4.0)'],
  fine => {
    const out = new Part()
    for (const h of [no38a, no38, no36, no34, no32, no30, no28]) out.put(h(fine), [0, 0, 0])
    skyline(out, fine)
    return out
  },
)
