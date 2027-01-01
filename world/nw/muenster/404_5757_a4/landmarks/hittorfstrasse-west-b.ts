// Hittorfstraße 27 to 33, the tall town houses.
import { COMMONS, DRIVE, inPlace } from './fronts.ts'
import { Part } from '../../../../../kit/landmark.ts'
import { no27 } from './hittorfstrasse-27.ts'
import { no29 } from './hittorfstrasse-29.ts'
import { no31 } from './hittorfstrasse-31.ts'
import { no33 } from './hittorfstrasse-33.ts'

export default inPlace(
  'Hittorfstraße 27–33',
  [126, 76],
  [COMMONS('Hittorfstra%C3%9Fe_27-31_Wohnh%C3%A4user_A_IMG_0641.jpg'), COMMONS('Hittorfstra%C3%9Fe_31_Wohnhaus_B_IMG_0637.jpg'), DRIVE],
  fine => {
    const out = new Part()
    for (const h of [no27, no29, no31, no33]) out.put(h(fine), [0, 0, 0])
    return out
  },
)
