// The houses on Bismarckallee that look at the lake: nos. 15/17, 19 and 23, and the new building between no. 23 and Körnerstraße.
import { Part } from '../../../../../kit/landmark.ts'
import { no15 } from './allee-15.ts'
import { no19 } from './allee-19.ts'
import { no23 } from './allee-23.ts'
import { neu } from './allee-neu.ts'
import { COMMONS, DRIVE, inPlace } from './fronts.ts'

export default inPlace(
  'Bismarckallee 15–23',
  [140, 180],
  [
    DRIVE,
    'https://www.mapillary.com/app/?sequenceKey=Os3bGIS75hVdupYxDUN8WK (Morina, CC BY-SA 4.0)',
    COMMONS('Bismarckallee_19_Wohnhaus_A_IMG_3198.jpg'),
    COMMONS('Bismarckallee_19_Wohnhaus_B_IMG_3197.jpg'),
    COMMONS('Bismarckallee_19_Wohnhaus_C_IMG_3200.jpg'),
  ],
  fine => {
    const out = new Part()
    for (const h of [no15, no19, no23, neu]) out.put(h(fine), [0, 0, 0])
    return out
  },
)
