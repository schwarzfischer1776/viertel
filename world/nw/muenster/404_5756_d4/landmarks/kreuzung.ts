// The crossing of Scharnhorststraße and Körnerstraße: the brick house on the corner with its white bays, and the houses east and south of it.
import { Part } from '../../../../../kit/landmark.ts'
import { DRIVE, inPlace } from './fronts.ts'
import { no19 } from './kreuz-19.ts'
import { ecke } from './kreuz-ecke.ts'
import { no12, no14, no16 } from './kreuz-koerner.ts'
import { no15, no21, no23, no24 } from './kreuz-ost.ts'
import * as villen from './kreuz-villen.ts'

export default inPlace(
  'Kreuzung Scharnhorststraße und Körnerstraße',
  [200, 75],
  [
    DRIVE,
    'https://www.mapillary.com/app/?sequenceKey=MIDLQZ38L3PGScSW1H61cQ (descilla, CC BY-SA 4.0)',
    'https://www.mapillary.com/app/?sequenceKey=iU5gb2EvYa6mrPAdHkex4O (VIA_KK, CC BY-SA 4.0)',
  ],
  fine => {
    const out = new Part()
    for (const h of [ecke, no12, no14, no16, no15, no24, no23, no21, no19, villen.no14, villen.no16]) out.put(h(fine), [0, 0, 0])
    return out
  },
)
