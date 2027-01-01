// Hittorfstraße 12 to 28, the east side of the southern half.
import { COMMONS, DRIVE, inPlace } from './fronts.ts'
import { Part } from '../../../../../kit/landmark.ts'
import { no12, no14, no16, no24 } from './hittorfstrasse-12-24.ts'
import { no26 } from './hittorfstrasse-26.ts'
import { no28 } from './hittorfstrasse-28.ts'

export default inPlace(
  'Hittorfstraße 12–28',
  [168, 48],
  [COMMONS('Hittorfstra%C3%9Fe_26_Wohnhaus_A_IMG_0627.jpg'), COMMONS('Hittorfstra%C3%9Fe_28_Wohnhaus_A_IMG_0635.jpg'), DRIVE],
  fine => {
    const out = new Part()
    for (const h of [no12, no14, no16, no24, no26, no28]) out.put(h(fine), [0, 0, 0])
    return out
  },
)
