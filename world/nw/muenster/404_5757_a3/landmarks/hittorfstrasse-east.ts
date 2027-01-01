// Hittorfstraße 6–10: the east side.
import { Part } from '../../../../../kit/landmark.ts'
import { COMMONS, DRIVE, inPlace } from './fronts.ts'
import { no10 } from './hittorfstrasse-10.ts'
import { no6 } from './hittorfstrasse-6.ts'
import { no8 } from './hittorfstrasse-8.ts'

export default inPlace(
  'Hittorfstraße 6–10',
  [222, 206],
  [
    COMMONS('Hittorfstra%C3%9Fe_10_Wohnhaus_B_IMG_0614.jpg'),
    COMMONS('Hittorfstra%C3%9Fe_8_Wohnhaus_C_IMG_0602.jpg'),
    COMMONS('Hittorfstra%C3%9Fe_8_Wohnhaus_B_IMG_0610.jpg'),
    DRIVE,
  ],
  fine => {
    const out = new Part()
    for (const h of [no10, no6, no8]) out.put(h(fine), [0, 0, 0])
    return out
  },
)
