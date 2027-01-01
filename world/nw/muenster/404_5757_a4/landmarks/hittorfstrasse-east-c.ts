// Hittorfstraße 46, 46a and 52, the houses in their gardens inside the bend.
import { Part } from '../../../../../kit/landmark.ts'
import { COMMONS, DRIVE, inPlace } from './fronts.ts'
import { no46, no46a, no52 } from './hittorfstrasse-46.ts'

export default inPlace(
  'Hittorfstraße 46–52',
  [113, 205],
  [
    COMMONS('Hittorfstra%C3%9Fe_46_Wohnhaus_A_IMG_0644.jpg'),
    COMMONS('Hittorfstra%C3%9Fe_46_Wohnhaus_C_IMG_0649.jpg'),
    COMMONS('Hittorfstra%C3%9Fe_46a_Wohnhaus_A_IMG_0650.jpg'),
    DRIVE,
  ],
  fine => {
    const out = new Part()
    for (const h of [no46, no46a, no52]) out.put(h(fine), [0, 0, 0])
    return out
  },
)
