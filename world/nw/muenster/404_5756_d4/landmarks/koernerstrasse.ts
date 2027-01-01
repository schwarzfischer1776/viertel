// Körnerstraße on both sides of Scharnhorststraße, and the long beige house on that street: fourteen houses, modelled from street photos.
import { Part } from '../../../../../kit/landmark.ts'
import { DRIVE, inPlace } from './fronts.ts'
import { no21, no25 } from './koerner-blumen.ts'
import { no18, no3, no7 } from './koerner-ost.ts'
import { no8, reihe } from './koerner-reihe.ts'
import { no2 } from './koerner-villa.ts'
import { no23, no25sued } from './koerner-sued.ts'
import { no4, no6 } from './koerner-west.ts'

export default inPlace(
  'Körnerstraße, Scharnhorststraße 18 bis 22a und Blumenstraße 25',
  [160, 130],
  [
    DRIVE,
    'https://www.mapillary.com/app/?sequenceKey=iU5gb2EvYa6mrPAdHkex4O (VIA_KK, CC BY-SA 4.0)',
    'https://www.mapillary.com/app/?sequenceKey=MIDLQZ38L3PGScSW1H61cQ (descilla, CC BY-SA 4.0)',
  ],
  fine => {
    const out = new Part()
    for (const h of [reihe, no8, no6, no4, no2, no3, no7, no18, no21, no25, no23, no25sued]) out.put(h(fine), [0, 0, 0])
    return out
  },
)
