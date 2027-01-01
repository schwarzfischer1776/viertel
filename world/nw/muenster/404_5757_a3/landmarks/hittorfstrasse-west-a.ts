// Hittorfstraße 1 to 9, the west side at the southern end.
import { Part } from '../../../../../kit/landmark.ts'
import { COMMONS, DRIVE, inPlace } from './fronts.ts'
import { no1 } from './hittorfstrasse-1.ts'
import { no3 } from './hittorfstrasse-3.ts'
import { no3a } from './hittorfstrasse-3a.ts'
import { no5 } from './hittorfstrasse-5.ts'
import { no7, no9 } from './hittorfstrasse-7-9.ts'

export default inPlace(
  'Hittorfstraße 1–9',
  [220, 172],
  [COMMONS('Hittorfstra%C3%9Fe_3_Wohnhaus_A_IMG_0606.jpg'), COMMONS('Hittorfstra%C3%9Fe_3_Wohnhaus_B_IMG_0607.jpg'), DRIVE],
  fine => {
    const out = new Part()
    for (const h of [no1, no3, no3a, no5, no7, no9]) out.put(h(fine), [0, 0, 0])
    return out
  },
)
